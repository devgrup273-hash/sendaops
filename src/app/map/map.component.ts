import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import * as L from 'leaflet';

interface CityCoords {
  lat: number;
  lng: number;
  name: string;
}

interface ShipmentMarker {
  id: string;
  recipient: string;
  reference: string;
  status: string;
  origin: CityCoords;
  destination: CityCoords;
  movementType: string;
  eta: string;
}

interface MapData {
  shipments: ShipmentMarker[];
  cities: CityCoords[];
  center: { lat: number; lng: number };
  zoom: number;
}

function apiUrl(path: string): string {
  const base = window.sendaopsApiUrl ?? '';
  return `${base}${path}`;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="map-container">
      <div class="map-header">
        <h3>{{ title }}</h3>
        <button type="button" class="refresh-btn" (click)="refreshMap()" [disabled]="loading">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          {{ loading ? 'Cargando...' : 'Actualizar' }}
        </button>
      </div>
      <div id="shipment-map" class="map-view"></div>
      @if (activeShipments === 0) {
        <div class="map-empty">
          <p>No hay envíos en tránsito en este momento</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .map-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
    }

    .map-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
    }

    .map-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #1f3425;
    }

    .refresh-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #f3f4f6;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      color: #374151;
      cursor: pointer;
      transition: background 0.2s;
    }

    .refresh-btn:hover:not(:disabled) {
      background: #e5e7eb;
    }

    .refresh-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .map-view {
      height: 450px;
      position: relative;
      z-index: 1;
    }

    .map-empty {
      padding: 40px 20px;
      text-align: center;
      color: #6b7280;
      background: #f9fafb;
    }

    :host ::ng-deep .leaflet-popup-content-wrapper {
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    :host ::ng-deep .leaflet-popup-content {
      margin: 12px 14px;
      font-family: system-ui, -apple-system, sans-serif;
    }

    :host ::ng-deep .shipment-popup {
      min-width: 220px;
    }

    :host ::ng-deep .shipment-popup h4 {
      margin: 0 0 8px 0;
      font-size: 15px;
      font-weight: 600;
      color: #1f3425;
    }

    :host ::ng-deep .shipment-popup .popup-row {
      display: flex;
      justify-content: space-between;
      margin: 4px 0;
      font-size: 13px;
    }

    :host ::ng-deep .shipment-popup .popup-label {
      color: #6b7280;
    }

    :host ::ng-deep .shipment-popup .popup-value {
      font-weight: 500;
      color: #111827;
    }

    :host ::ng-deep .shipment-popup .status-badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      margin-top: 8px;
    }

    :host ::ng-deep .shipment-popup .status-in-transit {
      background: #dbeafe;
      color: #1e40af;
    }

    :host ::ng-deep .shipment-popup .status-out-delivery {
      background: #fef3c7;
      color: #92400e;
    }

    :host ::ng-deep .shipment-popup .status-incident {
      background: #fee2e2;
      color: #991b1b;
    }
  `]
})
export class MapComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private map: L.Map | null = null;
  private markers: L.Marker[] = [];

  title = 'Mapa de Envíos en Tiempo Real';
  loading = false;
  activeShipments = 0;
  workspaceId = '';

  ngOnInit(): void {
    this.workspaceId = window.localStorage.getItem('sendaops_workspace_id') || 'default-demo';
    
    // Fix Leaflet icon paths
    L.Icon.Default.prototype.options.iconUrl = 'assets/leaflet/marker-icon.png';
    L.Icon.Default.prototype.options.iconRetinaUrl = 'assets/leaflet/marker-icon-2x.png';
    L.Icon.Default.prototype.options.shadowUrl = 'assets/leaflet/marker-shadow.png';
    
    this.initializeMap();
    this.loadMapData();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initializeMap(): void {
    // Initialize map centered on El Salvador
    this.map = L.map('shipment-map', {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView([13.6929, -89.2182], 10);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(this.map);
  }

  private loadMapData(): void {
    if (!this.map) return;

    this.loading = true;
    const headers = new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });

    this.http.get<MapData>(apiUrl('/api/map/data'), { headers }).subscribe({
      next: (data) => {
        this.renderMapData(data);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        console.error('Failed to load map data');
      },
    });
  }

  private renderMapData(data: MapData): void {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    this.activeShipments = data.shipments.length;

    // Create custom icons
    const originIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background:#10b981;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.2)"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const destinationIcon = L.divIcon({
      className: 'custom-marker',
      html: '<div style="background:#ef4444;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.2)"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    // Add shipment markers and routes
    data.shipments.forEach(shipment => {
      // Origin marker
      const originMarker = L.marker([shipment.origin.lat, shipment.origin.lng], { icon: originIcon })
        .bindPopup(`<div class="shipment-popup"><strong>Origen:</strong> ${shipment.origin.name}</div>`)
        .addTo(this.map!);
      this.markers.push(originMarker);

      // Destination marker
      const destMarker = L.marker([shipment.destination.lat, shipment.destination.lng], { icon: destinationIcon })
        .bindPopup(this.createPopupContent(shipment))
        .addTo(this.map!);
      this.markers.push(destMarker);

      // Route line
      const routeLine = L.polyline(
        [
          [shipment.origin.lat, shipment.origin.lng],
          [shipment.destination.lat, shipment.destination.lng],
        ],
        {
          color: shipment.status === 'Incident' ? '#ef4444' : '#3b82f6',
          weight: 2,
          opacity: 0.6,
          dashArray: shipment.status === 'Out for Delivery' ? '10, 5' : undefined,
        }
      ).addTo(this.map!);

      this.markers.push(routeLine as any);
    });

    // Add city labels
    data.cities.forEach(city => {
      const cityLabel = L.marker([city.lat, city.lng], {
        icon: L.divIcon({
          className: 'city-label',
          html: `<div style="background:rgba(255,255,255,0.9);padding:4px 8px;border-radius:4px;font-size:11px;font-weight:600;color:#374151;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.1)">${city.name}</div>`,
          iconAnchor: [0, -20],
        }),
      }).addTo(this.map!);
      this.markers.push(cityLabel);
    });

    // Fit bounds if there are shipments
    if (data.shipments.length > 0) {
      const bounds = L.latLngBounds(
        data.shipments.flatMap(s => [
          [s.origin.lat, s.origin.lng],
          [s.destination.lat, s.destination.lng],
        ])
      );
      this.map!.fitBounds(bounds, { padding: [50, 50] });
    }
  }

  private createPopupContent(shipment: ShipmentMarker): string {
    const statusClass = shipment.status === 'In Transit'
      ? 'status-in-transit'
      : shipment.status === 'Out for Delivery'
        ? 'status-out-delivery'
        : 'status-incident';

    const statusLabel = shipment.status === 'In Transit'
      ? 'En tránsito'
      : shipment.status === 'Out for Delivery'
        ? 'En reparto'
        : 'Incidencia';

    return `
      <div class="shipment-popup">
        <h4>${shipment.id}</h4>
        <div class="popup-row">
          <span class="popup-label">Cliente:</span>
          <span class="popup-value">${shipment.recipient}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label">Referencia:</span>
          <span class="popup-value">${shipment.reference}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label">Destino:</span>
          <span class="popup-value">${shipment.destination.name}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label">ETA:</span>
          <span class="popup-value">${shipment.eta}</span>
        </div>
        <span class="status-badge ${statusClass}">${statusLabel}</span>
      </div>
    `;
  }

  refreshMap(): void {
    this.loadMapData();
  }
}
