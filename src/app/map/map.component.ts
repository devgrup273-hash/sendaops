import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';

interface CityCoords {
  lat: number;
  lng: number;
  name: string;
}

interface RouteData {
  distance_km: number;
  duration_min: number;
  polyline: [number, number][];
  bounds: [[number, number], [number, number]];
  geometry_points: number;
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
  route?: RouteData;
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
  imports: [CommonModule, FormsModule],
  template: `
    <div class="map-container">
      <div class="map-header">
        <h3>{{ lang === 'es' ? 'Mapa de Envíos en Tiempo Real' : 'Live Route & Dispatch Map' }}</h3>
        <div class="header-controls">
          <!-- Filters (INLINE en header) -->
          <div class="filters-inline">
            <label class="filter-chip" [class.active]="filters.inTransit">
              <input type="checkbox" [(ngModel)]="filters.inTransit" (change)="applyFilters()">
              <i class="fas fa-truck"></i>
              <span>{{ lang === 'es' ? 'Tránsito' : 'In Transit' }} ({{ getFilterCount('In Transit') }})</span>
            </label>
            
            <label class="filter-chip" [class.active]="filters.outForDelivery">
              <input type="checkbox" [(ngModel)]="filters.outForDelivery" (change)="applyFilters()">
              <i class="fas fa-shipping-fast"></i>
              <span>{{ lang === 'es' ? 'Reparto' : 'Out for Delivery' }} ({{ getFilterCount('Out for Delivery') }})</span>
            </label>
            
            <label class="filter-chip" [class.active]="filters.incidents">
              <input type="checkbox" [(ngModel)]="filters.incidents" (change)="applyFilters()">
              <i class="fas fa-exclamation-triangle"></i>
              <span>{{ lang === 'es' ? 'Incidentes' : 'Incidents' }} ({{ getFilterCount('Incident') }})</span>
            </label>
            
            <button 
              type="button" 
              class="filter-chip heatmap-btn" 
              [class.active]="showHeatmap"
              (click)="toggleHeatmap()">
              <i class="fas fa-fire"></i>
              <span>Heat</span>
            </button>
          </div>
          
          <!-- Map Style Toggle -->
          <div class="map-style-toggle">
            <button 
              type="button" 
              class="style-btn" 
              [class.active]="mapStyle === 'streets'"
              (click)="changeMapStyle('streets')"
              data-testid="map-style-streets"
              [title]="lang === 'es' ? 'Vista de calles' : 'Street view'">
              <i class="fas fa-map"></i>
            </button>
            <button 
              type="button" 
              class="style-btn" 
              [class.active]="mapStyle === 'satellite'"
              (click)="changeMapStyle('satellite')"
              data-testid="map-style-satellite"
              [title]="lang === 'es' ? 'Vista satelital' : 'Satellite view'">
              <i class="fas fa-satellite"></i>
            </button>
          </div>
          
          <button type="button" class="refresh-btn" (click)="refreshMap()" [disabled]="loading">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
            {{ loading ? (lang === 'es' ? 'Cargando...' : 'Loading...') : (lang === 'es' ? 'Actualizar' : 'Refresh') }}
          </button>
        </div>
      </div>
      
      <div class="map-wrapper">
        <div id="shipment-map" class="map-view"></div>
        
        <!-- Metrics Bar (ABAJO del mapa, compacto) -->
        <div class="map-metrics-bar">
          <div class="metric-compact">
            <i class="fas fa-truck"></i>
            <span class="metric-value">{{ metrics.activeVehicles }}</span>
            <span class="metric-label">{{ lang === 'es' ? 'activos' : 'active' }}</span>
          </div>
          
          <div class="metric-compact">
            <i class="fas fa-route"></i>
            <span class="metric-value">{{ metrics.totalDistance }} km</span>
            <span class="metric-label">{{ lang === 'es' ? 'total' : 'routed' }}</span>
          </div>
          
          <div class="metric-compact">
            <i class="fas fa-box-open"></i>
            <span class="metric-value">{{ metrics.deliveredToday }}</span>
            <span class="metric-label">{{ lang === 'es' ? 'entregadas' : 'delivered' }}</span>
          </div>
          
          <div class="metric-compact">
            <i class="fas fa-clock"></i>
            <span class="metric-value">{{ metrics.avgDeliveryTime }} min</span>
            <span class="metric-label">{{ lang === 'es' ? 'promedio' : 'avg eta' }}</span>
          </div>
        </div>
      </div>
      
      @if (activeShipments === 0 && !loading) {
        <div class="map-empty">
          <p>{{ lang === 'es' ? 'No hay envíos en tránsito en este momento' : 'No active dispatches in transit right now' }}</p>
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

    .header-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .map-style-toggle {
      display: flex;
      gap: 4px;
      background: #f3f4f6;
      border-radius: 8px;
      padding: 4px;
    }

    .style-btn {
      padding: 6px 12px;
      background: transparent;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
      color: #6b7280;
      font-size: 14px;
    }

    .style-btn:hover {
      background: #e5e7eb;
      color: #374151;
    }

    .style-btn.active {
      background: white;
      color: #1f3425;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }

    .map-metrics-overlay {
      position: absolute;
      top: 20px;
      left: 20px;
      z-index: 1000;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      max-width: 600px;
      pointer-events: none;
    }

    .metric-card {
      pointer-events: auto;
      background: white;
      border-radius: 10px;
      padding: 12px 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 140px;
      transition: transform 0.2s;
    }

    .metric-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .metric-card i {
      font-size: 24px;
      color: #3b82f6;
    }

    .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #1f3425;
      line-height: 1;
    }

    .metric-label {
      font-size: 11px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 2px;
    }

    .map-filters {
      position: absolute;
      top: 20px;
      right: 20px;
      z-index: 1000;
      background: white;
      border-radius: 10px;
      padding: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 200px;
    }

    .filter-label {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.2s;
      font-size: 14px;
      color: #374151;
    }

    .filter-label:hover {
      background: #f9fafb;
    }

    .filter-label input[type="checkbox"] {
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .filter-label i {
      font-size: 16px;
    }

    .filter-label span {
      flex: 1;
    }

    .filter-count {
      font-size: 12px;
      color: #9ca3af;
      font-weight: 500;
    }

    .heatmap-toggle {
      margin-top: 8px;
      padding: 10px;
      background: #f3f4f6;
      border: 2px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      justify-content: center;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
      transition: all 0.2s;
    }

    .heatmap-toggle:hover {
      background: #e5e7eb;
    }

    .heatmap-toggle.active {
      background: #fee2e2;
      border-color: #ef4444;
      color: #991b1b;
    }

    .heatmap-toggle i {
      font-size: 16px;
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

    .map-wrapper {
      position: relative;
      height: 450px;
    }

    .map-view {
      height: 100%;
      position: relative;
      z-index: 1;
    }

    .map-metrics-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(8px);
      border-top: 1px solid #e5e7eb;
      padding: 12px 20px;
      display: flex;
      justify-content: space-around;
      align-items: center;
      z-index: 1000;
    }

    .metric-compact {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }

    .metric-compact i {
      color: #3b82f6;
      font-size: 18px;
    }

    .metric-compact .metric-value {
      font-weight: 700;
      color: #1f3425;
    }

    .metric-compact .metric-label {
      color: #6b7280;
      font-size: 12px;
    }

    .filters-inline {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }

    .filter-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: #f3f4f6;
      border: 2px solid transparent;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 500;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .filter-chip input[type="checkbox"] {
      display: none;
    }

    .filter-chip i {
      font-size: 14px;
    }

    .filter-chip:hover {
      background: #e5e7eb;
    }

    .filter-chip.active {
      background: #dbeafe;
      border-color: #3b82f6;
      color: #1e40af;
    }

    .filter-chip.active i {
      color: #3b82f6;
    }

    .filter-chip.heatmap-btn {
      border: none;
      padding: 6px 10px;
    }

    .filter-chip.heatmap-btn.active {
      background: #fee2e2;
      color: #991b1b;
    }

    .filter-chip.heatmap-btn.active i {
      color: #ef4444;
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
export class MapComponent implements OnInit, OnChanges, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  private map: L.Map | null = null;
  private markers: L.Layer[] = [];

  @Input() lang: 'en' | 'es' = 'en';
  @Input() workspaceId = 'default-demo';
  @Input() refreshToken = 0;

  loading = false;
  activeShipments = 0;

  ngOnInit(): void {
    if (!this.workspaceId) {
      this.workspaceId = window.localStorage.getItem('sendaops_workspace_id') || 'default-demo';
    }
    
    // Fix Leaflet icon paths
    L.Icon.Default.prototype.options.iconUrl = 'assets/leaflet/marker-icon.png';
    L.Icon.Default.prototype.options.iconRetinaUrl = 'assets/leaflet/marker-icon-2x.png';
    L.Icon.Default.prototype.options.shadowUrl = 'assets/leaflet/marker-shadow.png';
    
    this.initializeMap();
    this.loadMapData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshToken'] && !changes['refreshToken'].firstChange && this.map) {
      this.loadMapData();
    } else if (changes['lang'] && !changes['lang'].firstChange && this.map && this.allShipments.length > 0) {
      this.applyFilters();
    }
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
    this.tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    });
    
    this.tileLayer.addTo(this.map);
  }

  private loadMapData(): void {
    if (!this.map) return;

    this.loading = true;
    this.cdr.detectChanges();
    const headers = new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });

    this.http.get<MapData>(apiUrl('/api/map/data'), { headers }).subscribe({
      next: (data) => {
        this.renderMapData(data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private renderMapData(data: MapData): void {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(marker => marker.remove());
    this.markers = [];

    this.activeShipments = data.shipments.length;

    // Initial metrics before routes hydrate
    this.calculateMetrics(data.shipments);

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

    // Load ALL routes first, THEN store in allShipments and update metrics
    Promise.all(
      data.shipments.map(shipment => this.loadShipmentRoute(shipment))
    ).then(shipmentsWithRoutes => {
      if (!this.map) return;
      this.allShipments = shipmentsWithRoutes;
      this.calculateMetrics(shipmentsWithRoutes);

      shipmentsWithRoutes.forEach(shipment => {
        this.renderShipment(shipment, originIcon, destinationIcon);
      });
      this.cdr.detectChanges();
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

  private async loadShipmentRoute(shipment: ShipmentMarker): Promise<ShipmentMarker> {
    const headers = new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });
    
    try {
      const routeData = await this.http
        .get<any>(apiUrl(`/api/shipments/${shipment.id}/route`), { headers })
        .toPromise();
      
      return {
        ...shipment,
        route: routeData.route,
      };
    } catch (error) {
      console.error(`Failed to load route for ${shipment.id}:`, error);
      // Return shipment without route (will fall back to straight line)
      return shipment;
    }
  }

  private renderShipment(
    shipment: ShipmentMarker,
    originIcon: L.DivIcon,
    destinationIcon: L.DivIcon
  ): void {
    if (!this.map) return;

    // Origin marker
    const originLabel = this.lang === 'es' ? 'Origen' : 'Origin';
    const originMarker = L.marker([shipment.origin.lat, shipment.origin.lng], { icon: originIcon })
      .bindPopup(`<div class="shipment-popup"><strong>${originLabel}:</strong> ${shipment.origin.name}</div>`)
      .addTo(this.map!);
    this.markers.push(originMarker);

    // Destination marker
    const destMarker = L.marker([shipment.destination.lat, shipment.destination.lng], { icon: destinationIcon })
      .bindPopup(this.createPopupContent(shipment))
      .addTo(this.map!);
    this.markers.push(destMarker);

    // Route line - use real polyline if available AND valid, otherwise straight line
    const routeColor = shipment.status === 'Incident' 
      ? '#ef4444' 
      : shipment.status === 'Out for Delivery'
      ? '#f59e0b'
      : '#3b82f6';
    
    // Validate polyline has enough points and is not corrupted
    const hasValidRoute = shipment.route?.polyline && 
                         Array.isArray(shipment.route.polyline) && 
                         shipment.route.polyline.length >= 2;
    
    const straightLine: L.LatLngExpression[] = [
      [shipment.origin.lat, shipment.origin.lng],
      [shipment.destination.lat, shipment.destination.lng],
    ];
    
    let routeCoordinates: L.LatLngExpression[] = straightLine;
    
    if (hasValidRoute) {
      // Check if route goes outside reasonable bounds (data corruption check)
      const isRouteCorrupted = this.isRouteOutOfBounds(
        shipment.route!.polyline,
        shipment.origin,
        shipment.destination
      );
      
      // If route is NOT corrupted, use it
      if (!isRouteCorrupted) {
        routeCoordinates = shipment.route!.polyline as L.LatLngExpression[];
      }
    }
    
    const routeLine = L.polyline(routeCoordinates, {
      color: routeColor,
      weight: 3,
      opacity: 0.7,
      dashArray: routeCoordinates === straightLine ? '5, 15' : '10, 10', // Shorter dash if fallback
      className: 'custom-route-line',
    }).addTo(this.map!);

    this.markers.push(routeLine as any);

    // Add waypoint markers every 20% of the route if using real polyline
    const useRealRoute = hasValidRoute && routeCoordinates !== straightLine;
    if (useRealRoute && shipment.route && shipment.route.polyline.length > 10) {
      const polyline = shipment.route.polyline;
      const waypointIndices = [
        Math.floor(polyline.length * 0.2),
        Math.floor(polyline.length * 0.4),
        Math.floor(polyline.length * 0.6),
        Math.floor(polyline.length * 0.8),
      ];

      waypointIndices.forEach(index => {
        if (index < polyline.length) {
          const waypointMarker = L.circleMarker(polyline[index], {
            radius: 4,
            fillColor: '#3b82f6',
            fillOpacity: 0.6,
            color: '#fff',
            weight: 2,
          }).addTo(this.map!);
          this.markers.push(waypointMarker as any);
        }
      });
    }

    // Add truck marker at current position (animated along route)
    if (shipment.status === 'In Transit' || shipment.status === 'Out for Delivery') {
      const { progress } = this.calculateProgress(shipment.eta, shipment.status);
      
      // Calculate truck position along the route based on progress
      let truckLat: number;
      let truckLng: number;

      // Only use polyline if valid and not corrupted
      if (useRealRoute && shipment.route && shipment.route.polyline) {
        // Use real polyline for truck position
        const polyline = shipment.route.polyline;
        const targetIndex = Math.floor((polyline.length - 1) * (progress / 100));
        const position = polyline[targetIndex];
        truckLat = position[0];
        truckLng = position[1];
      } else {
        // Fall back to linear interpolation for straight line
        const progressDecimal = progress / 100;
        truckLat = shipment.origin.lat + (shipment.destination.lat - shipment.origin.lat) * progressDecimal;
        truckLng = shipment.origin.lng + (shipment.destination.lng - shipment.origin.lng) * progressDecimal;
      }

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

      const truckHeading = this.lang === 'es' ? 'En camino' : 'On route';
      const truckDone = this.lang === 'es' ? 'completado' : 'complete';
      const truckMarker = L.marker([truckLat, truckLng], { icon: truckIcon })
        .bindPopup(`
          <div style="text-align:center;min-width:150px;">
            <strong style="color:#3b82f6;"><i class="fas fa-truck"></i> ${truckHeading}</strong><br/>
            <span style="font-size:11px;color:#6b7280;">${shipment.id}</span><br/>
            <span style="font-size:12px;margin-top:4px;display:block;">${progress}% ${truckDone}</span>
            ${shipment.route ? `<span style="font-size:11px;color:#10b981;display:block;margin-top:2px;">
              <i class="fas fa-route"></i> ${shipment.route.distance_km} km
            </span>` : ''}
          </div>
        `)
        .addTo(this.map!);
      
      this.markers.push(truckMarker);
    }
  }

  private createPopupContent(shipment: ShipmentMarker): string {
    const es = this.lang === 'es';
    const statusClass = shipment.status === 'In Transit'
      ? 'status-in-transit'
      : shipment.status === 'Out for Delivery'
        ? 'status-out-delivery'
        : shipment.status === 'Preparing'
        ? 'status-preparing'
        : 'status-incident';

    const statusLabel = es
      ? shipment.status === 'In Transit'
        ? 'En tránsito'
        : shipment.status === 'Out for Delivery'
          ? 'En reparto'
          : shipment.status === 'Preparing'
            ? 'Preparando'
            : 'Incidencia'
      : shipment.status;

    // Calculate time remaining and progress
    const { remaining, progress } = this.calculateProgress(shipment.eta, shipment.status);

    // Route info section with real data from AWS Location Service
    const routeInfoSection = shipment.route ? `
      <div style="
        margin-top:10px;
        padding:8px 12px;
        background:#f0f9ff;
        border:1px solid #bfdbfe;
        border-radius:6px;
        display:flex;
        gap:16px;
        justify-content:space-around;
      ">
        <div style="text-align:center;">
          <div style="font-size:11px;color:#1e40af;margin-bottom:2px;">
            <i class="fas fa-route"></i> ${es ? 'Distancia' : 'Distance'}
          </div>
          <div style="font-size:14px;font-weight:700;color:#1e3a8a;">
            ${shipment.route.distance_km} km
          </div>
        </div>
        <div style="text-align:center;">
          <div style="font-size:11px;color:#1e40af;margin-bottom:2px;">
            <i class="far fa-clock"></i> ${es ? 'Duración' : 'Duration'}
          </div>
          <div style="font-size:14px;font-weight:700;color:#1e3a8a;">
            ${Math.round(shipment.route.duration_min)} min
          </div>
        </div>
      </div>
      <div style="
        margin-top:6px;
        font-size:10px;
        color:#6b7280;
        text-align:center;
      ">
        <i class="fas fa-map-marked-alt"></i> ${es ? 'Ruta real calculada con AWS Location Service' : 'Road route calculated via AWS Location Service'}
      </div>
    ` : '';

    const progressSection = (shipment.status === 'In Transit' || shipment.status === 'Out for Delivery') ? `
      <div class="progress-section">
        <div class="progress-label">
          <span>${es ? 'Progreso del viaje' : 'Trip progress'}</span>
          <span><strong>${progress}%</strong></span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="time-remaining">
          <i class="far fa-clock"></i>
          <span><strong>${remaining}</strong> ${es ? 'restante' : 'window'}${shipment.route ? ` • ${Math.round(shipment.route.duration_min)} min ${es ? 'total' : 'drive'}` : ''}</span>
        </div>
      </div>
    ` : '';

    return `
      <div class="shipment-popup">
        <h4><i class="fas fa-truck"></i> ${shipment.recipient}</h4>
        <span class="popup-id">ID: ${shipment.id}</span>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-box"></i> ${es ? 'Referencia' : 'Reference'}:</span>
          <span class="popup-value">${shipment.reference}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-map-marker-alt"></i> ${es ? 'Origen' : 'Origin'}:</span>
          <span class="popup-value">${shipment.origin.name}</span>
        </div>
        <div class="popup-row">
          <span class="popup-label"><i class="fas fa-location-dot"></i> ${es ? 'Destino' : 'Destination'}:</span>
          <span class="popup-value">${shipment.destination.name}</span>
        </div>
        ${routeInfoSection}
        <div class="popup-row" style="margin-top:10px;">
          <span class="popup-label"><i class="far fa-clock"></i> ${es ? 'Llegada estimada' : 'Estimated ETA'}:</span>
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
    if (Number.isNaN(etaDate.getTime())) {
      const progress = status === 'Delivered' || status === 'Received'
        ? 100
        : status === 'Out for Delivery'
          ? 75
          : status === 'In Transit'
            ? 45
            : 15;
      return { remaining: eta, progress, totalMinutes: 90 };
    }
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
      remaining = this.lang === 'es' ? 'Llegando ahora' : 'Arriving now';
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
    if (Number.isNaN(date.getTime())) {
      return isoString;
    }
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes} ${ampm}`;
  }

  refreshMap(): void {
    this.loadMapData();
  }

  // ========== NEW FEATURES ==========

  // Map style toggle
  mapStyle: 'streets' | 'satellite' = 'streets';
  private tileLayer!: L.TileLayer;

  changeMapStyle(style: 'streets' | 'satellite'): void {
    if (!this.map || this.mapStyle === style) return;
    
    this.mapStyle = style;
    
    const tileUrls = {
      streets: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    };
    
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    
    this.tileLayer = L.tileLayer(tileUrls[style], {
      attribution: style === 'satellite' 
        ? '© Esri' 
        : '© OpenStreetMap contributors',
      maxZoom: 18,
    });
    
    this.tileLayer.addTo(this.map);
  }

  // Metrics
  metrics = {
    activeVehicles: 0,
    totalDistance: 0,
    deliveredToday: 0,
    avgDeliveryTime: 0
  };

  private calculateMetrics(shipments: ShipmentMarker[]): void {
    this.metrics.activeVehicles = shipments.filter(
      s => s.status === 'In Transit' || s.status === 'Out for Delivery'
    ).length;
    
    this.metrics.totalDistance = Math.round(
      shipments.reduce((sum, s) => sum + (s.route?.distance_km || 0), 0)
    );
    
    this.metrics.deliveredToday = shipments.filter(s => s.status === 'Delivered').length;
    
    const totalDuration = shipments.reduce((sum, s) => sum + (s.route?.duration_min || 0), 0);
    this.metrics.avgDeliveryTime = shipments.length > 0 
      ? Math.round(totalDuration / shipments.length) 
      : 0;
  }

  // Filters
  filters = {
    inTransit: true,
    outForDelivery: true,
    incidents: true
  };

  private allShipments: ShipmentMarker[] = [];

  getFilterCount(status: string): number {
    return this.allShipments.filter(s => s.status === status).length;
  }

  applyFilters(): void {
    if (!this.map) return;
    
    console.log('🔍 Applying filters. All shipments:', this.allShipments.length);
    
    // Clear and redraw with filters
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
    
    const filteredShipments = this.allShipments.filter(shipment => {
      if (shipment.status === 'In Transit' && !this.filters.inTransit) return false;
      if (shipment.status === 'Out for Delivery' && !this.filters.outForDelivery) return false;
      if (shipment.status === 'Incident' && !this.filters.incidents) return false;
      return true;
    });
    
    console.log('✅ Filtered shipments:', filteredShipments.length);
    filteredShipments.forEach(s => {
      console.log(`  - ${s.id}: Has route? ${!!s.route}, Polyline points: ${s.route?.polyline?.length || 0}`);
    });
    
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
    
    // Re-render filtered shipments (mantiene las rutas porque ya están en allShipments)
    filteredShipments.forEach(shipment => {
      this.renderShipment(shipment, originIcon, destinationIcon);
    });
    
    // Re-add city labels
    if (this.allShipments.length > 0) {
      const cities = new Map<string, { lat: number; lng: number; name: string }>();
      this.allShipments.forEach(s => {
        cities.set(s.origin.name, s.origin);
        cities.set(s.destination.name, s.destination);
      });
      
      cities.forEach(city => {
        const cityLabel = L.marker([city.lat, city.lng], {
          icon: L.divIcon({
            className: 'city-label',
            html: `<div style="background:rgba(255,255,255,0.9);padding:4px 8px;border-radius:4px;font-size:11px;font-weight:600;color:#374151;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,0.1)">${city.name}</div>`,
            iconAnchor: [0, -20],
          }),
        }).addTo(this.map!);
        this.markers.push(cityLabel);
      });
    }
  }

  // Heatmap
  showHeatmap = false;
  private heatmapLayer?: L.Layer;

  toggleHeatmap(): void {
    this.showHeatmap = !this.showHeatmap;
    
    if (this.showHeatmap) {
      this.createHeatmap();
    } else if (this.heatmapLayer && this.map) {
      this.map.removeLayer(this.heatmapLayer);
      this.heatmapLayer = undefined;
    }
  }

  private createHeatmap(): void {
    if (!this.map || this.allShipments.length === 0) return;
    
    // Remove old heatmap if it exists
    if (this.heatmapLayer && this.map) {
      this.map.removeLayer(this.heatmapLayer);
      this.heatmapLayer = undefined;
    }
    
    // Simple heatmap using circle markers with opacity
    const heatmapMarkers: L.Circle[] = [];
    
    this.allShipments.forEach(shipment => {
      const circle = L.circle([shipment.destination.lat, shipment.destination.lng], {
        radius: 5000, // 5km radius
        fillColor: '#ef4444',
        fillOpacity: 0.15,
        color: '#ef4444',
        weight: 1,
        opacity: 0.3
      });
      
      heatmapMarkers.push(circle);
      // DON'T add directly to map - add to layerGroup instead
    });
    
    // Create layerGroup and add it to map
    this.heatmapLayer = L.layerGroup(heatmapMarkers);
    this.heatmapLayer.addTo(this.map!);
  }

  private isRouteOutOfBounds(
    polyline: [number, number][],
    origin: CityCoords,
    destination: CityCoords
  ): boolean {
    const minLat = Math.min(origin.lat, destination.lat);
    const maxLat = Math.max(origin.lat, destination.lat);
    const minLng = Math.min(origin.lng, destination.lng);
    const maxLng = Math.max(origin.lng, destination.lng);

    const latMargin = Math.max((maxLat - minLat) * 0.5, 0.15);
    const lngMargin = Math.max((maxLng - minLng) * 0.5, 0.15);

    const bounds = {
      minLat: minLat - latMargin,
      maxLat: maxLat + latMargin,
      minLng: minLng - lngMargin,
      maxLng: maxLng + lngMargin,
    };

    for (const [lat, lng] of polyline) {
      if (lat < bounds.minLat || lat > bounds.maxLat ||
          lng < bounds.minLng || lng > bounds.maxLng) {
        return true;
      }
    }

    return false;
  }
}
