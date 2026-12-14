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
      min-width: 260px;
    }

    :host ::ng-deep .shipment-popup h4 {
      margin: 0 0 4px 0;
      font-size: 15px;
      font-weight: 600;
      color: #1f3425;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    :host ::ng-deep .shipment-popup .popup-id {
      font-size: 11px;
      color: #6b7280;
      font-weight: 500;
      display: block;
      margin-bottom: 10px;
    }

    :host ::ng-deep .shipment-popup .popup-row {
      display: flex;
      justify-content: space-between;
      margin: 6px 0;
      font-size: 13px;
      align-items: center;
    }

    :host ::ng-deep .shipment-popup .popup-label {
      color: #6b7280;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    :host ::ng-deep .shipment-popup .popup-label i {
      width: 14px;
      text-align: center;
      color: #9ca3af;
    }

    :host ::ng-deep .shipment-popup h4 i {
      color: #10b981;
    }

    :host ::ng-deep .shipment-popup .popup-value {
      font-weight: 600;
      color: #111827;
      font-size: 13px;
    }

    :host ::ng-deep .shipment-popup .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      margin-top: 10px;
    }

    :host ::ng-deep .shipment-popup .status-badge::before {
      content: '';
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      display: inline-block;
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

    :host ::ng-deep .shipment-popup .status-preparing {
      background: #f3e8ff;
      color: #6b21a8;
    }

    :host ::ng-deep .shipment-popup .progress-section {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #e5e7eb;
    }

    :host ::ng-deep .shipment-popup .progress-label {
      font-size: 11px;
      color: #6b7280;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
    }

    :host ::ng-deep .shipment-popup .progress-bar {
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      overflow: hidden;
    }

    :host ::ng-deep .shipment-popup .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #10b981, #059669);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    :host ::ng-deep .shipment-popup .time-remaining {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
      padding: 8px 12px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 8px;
      font-size: 12px;
      color: #15803d;
      font-weight: 600;
    }

    :host ::ng-deep .shipment-popup .time-remaining i {
      font-size: 16px;
      color: #10b981;
    }

    :host ::ng-deep .custom-route-line {
      animation: dashAnimation 20s linear infinite;
    }

    @keyframes dashAnimation {
      to {
        stroke-dashoffset: -100;
      }
    }

    :host ::ng-deep .truck-marker {
      z-index: 1000 !important;
    }

    @keyframes pulse {
      0% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0.3;
      }
      50% {
        transform: translate(-50%, -50%) scale(1.2);
        opacity: 0.1;
      }
      100% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0.3;
      }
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

      // Route line with animated progress
      const routeColor = shipment.status === 'Incident' 
        ? '#ef4444' 
        : shipment.status === 'Out for Delivery'
        ? '#f59e0b'
        : '#3b82f6';
      
      const routeLine = L.polyline(
        [
          [shipment.origin.lat, shipment.origin.lng],
          [shipment.destination.lat, shipment.destination.lng],
        ],
        {
          color: routeColor,
          weight: 3,
          opacity: 0.7,
          dashArray: '10, 10',
          className: 'custom-route-line',
        }
      ).addTo(this.map!);

      this.markers.push(routeLine as any);

      // Add truck marker at current position (animated)
      if (shipment.status === 'In Transit' || shipment.status === 'Out for Delivery') {
        const { progress } = this.calculateProgress(shipment.eta, shipment.status);
        
        // Calculate truck position along the route based on progress
        const progressDecimal = progress / 100;
        const truckLat = shipment.origin.lat + (shipment.destination.lat - shipment.origin.lat) * progressDecimal;
        const truckLng = shipment.origin.lng + (shipment.destination.lng - shipment.origin.lng) * progressDecimal;

        const truckIcon = L.divIcon({
          className: 'truck-marker',
          html: `
            <div style="position:relative;width:32px;height:32px;">
              <div style="
                position:absolute;
                top:50%;
                left:50%;
                transform:translate(-50%,-50%);
                width:28px;
                height:28px;
                background:white;
                border-radius:50%;
                box-shadow:0 2px 8px rgba(0,0,0,0.25);
                display:flex;
                align-items:center;
                justify-content:center;
              ">
                <i class="fas fa-truck" style="color:#3b82f6;font-size:14px;"></i>
              </div>
              <div style="
                position:absolute;
                top:50%;
                left:50%;
                transform:translate(-50%,-50%);
                width:40px;
                height:40px;
                border:2px solid #3b82f6;
                border-radius:50%;
                opacity:0.3;
                animation:pulse 2s infinite;
              "></div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const truckMarker = L.marker([truckLat, truckLng], { icon: truckIcon })
          .bindPopup(`
            <div style="text-align:center;min-width:150px;">
              <strong style="color:#3b82f6;"><i class="fas fa-truck"></i> En camino</strong><br/>
              <span style="font-size:11px;color:#6b7280;">${shipment.id}</span><br/>
              <span style="font-size:12px;margin-top:4px;display:block;">${progress}% completado</span>
            </div>
          `)
          .addTo(this.map!);
        
        this.markers.push(truckMarker);
      }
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
        : shipment.status === 'Preparing'
        ? 'status-preparing'
        : 'status-incident';

    const statusLabel = shipment.status === 'In Transit'
      ? 'En tránsito'
      : shipment.status === 'Out for Delivery'
        ? 'En reparto'
        : shipment.status === 'Preparing'
        ? 'Preparando'
        : 'Incidencia';

    // Calculate time remaining and progress
    const { remaining, progress, totalMinutes } = this.calculateProgress(shipment.eta, shipment.status);

    const progressSection = (shipment.status === 'In Transit' || shipment.status === 'Out for Delivery') ? `
      <div class="progress-section">
        <div class="progress-label">
          <span>Progreso del viaje</span>
          <span><strong>${progress}%</strong></span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="time-remaining">
          <i class="far fa-clock"></i>
          <span><strong>${remaining}</strong> restante • ${totalMinutes} min total</span>
        </div>
      </div>
    ` : '';

    return `
      <div class="shipment-popup">
        <h4><i class="fas fa-truck"></i> ${shipment.recipient}</h4>
        <span class="popup-id">ID: ${shipment.id}</span>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-box"></i> Referencia:</span>
          <span class="popup-value">${shipment.reference}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-map-marker-alt"></i> Origen:</span>
          <span class="popup-value">${shipment.origin.name}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-location-dot"></i> Destino:</span>
          <span class="popup-value">${shipment.destination.name}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label"><i class="far fa-clock"></i> Llegada estimada:</span>
          <span class="popup-value">${this.formatTime(shipment.eta)}</span>
        </div>
        <div class="status-badge ${statusClass}">${statusLabel}</div>
        ${progressSection}
      </div>
    `;
  }

  private calculateProgress(eta: string, status: string): { remaining: string; progress: number; totalMinutes: number } {
    const now = new Date();
    const etaDate = new Date(eta);
    const diffMs = etaDate.getTime() - now.getTime();
    const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));

    // Estimate total trip duration based on status
    let estimatedTotalMinutes = 90;
    if (status === 'In Transit') {
      estimatedTotalMinutes = diffMinutes + 60; // Assume 1 hour already traveled
    } else if (status === 'Out for Delivery') {
      estimatedTotalMinutes = diffMinutes + 30; // Assume 30 min already traveled
    }

    const elapsedMinutes = estimatedTotalMinutes - diffMinutes;
    const progress = Math.min(100, Math.max(0, Math.round((elapsedMinutes / estimatedTotalMinutes) * 100)));

    // Format remaining time
    let remaining = '';
    if (diffMinutes < 1) {
      remaining = 'Llegando ahora';
    } else if (diffMinutes < 60) {
      remaining = `${diffMinutes} min`;
    } else {
      const hours = Math.floor(diffMinutes / 60);
      const mins = diffMinutes % 60;
      remaining = mins > 0 ? `${hours}h ${mins}min` : `${hours}h`;
    }

    return { remaining, progress, totalMinutes: estimatedTotalMinutes };
  }

  private formatTime(isoString: string): string {
    const date = new Date(isoString);
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
  }

  refreshMap(): void {
    this.loadMapData();
  }
}
