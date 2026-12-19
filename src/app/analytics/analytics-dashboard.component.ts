import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

interface Shipment {
  id: string;
  status: string;
  movementType: string;
  updated: string;
  destination: string;
}

interface StatusDistribution {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

interface MovementTypeStats {
  deliveries: number;
  transfers: number;
  total: number;
}

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="analytics-container">
      <div class="analytics-header">
        <h3>{{ lang === 'es' ? 'Panel de Análisis' : 'Operations Analytics' }}</h3>
        <span class="analytics-badge">{{ lang === 'es' ? 'En vivo' : 'Live' }}</span>
      </div>

      <div class="analytics-grid">
        <!-- Status Distribution Chart -->
        <div class="chart-card">
          <div class="chart-title">
            <span>{{ lang === 'es' ? 'Distribución por Estado' : 'Status Distribution' }}</span>
            <span class="chart-count">{{ shipments.length }} total</span>
          </div>
          <div class="status-bars">
            @for (status of statusDistribution; track status.label) {
              <div class="status-bar-row">
                <div class="status-bar-label">
                  <span class="status-dot" [style.background]="status.color"></span>
                  <span>{{ status.label }}</span>
                </div>
                <div class="status-bar-graph">
                  <div class="status-bar-fill" 
                       [style.width.%]="status.percentage" 
                       [style.background]="status.color">
                  </div>
                </div>
                <div class="status-bar-value">{{ status.count }}</div>
              </div>
            }
          </div>
        </div>

        <!-- Movement Type Pie Chart -->
        <div class="chart-card">
          <div class="chart-title">
            <span>{{ lang === 'es' ? 'Tipo de Movimiento' : 'Movement Breakdown' }}</span>
            <span class="chart-count">{{ movementStats.total }} {{ lang === 'es' ? 'activos' : 'total' }}</span>
          </div>
          <div class="pie-chart-container">
            <svg viewBox="0 0 200 200" class="pie-chart">
              <circle cx="100" cy="100" r="80" fill="none" 
                      stroke="#3b82f6" 
                      [attr.stroke-dasharray]="deliveryCircumference + ' ' + transferCircumference"
                      stroke-width="40"
                      transform="rotate(-90 100 100)">
              </circle>
              <circle cx="100" cy="100" r="80" fill="none" 
                      stroke="#10b981" 
                      [attr.stroke-dasharray]="transferCircumference + ' ' + deliveryCircumference"
                      [attr.stroke-dashoffset]="-deliveryCircumference"
                      stroke-width="40"
                      transform="rotate(-90 100 100)">
              </circle>
            </svg>
            <div class="pie-legend">
              <div class="legend-item">
                <span class="legend-dot delivery-dot"></span>
                <span>{{ lang === 'es' ? 'Entregas' : 'Deliveries' }}: {{ movementStats.deliveries }}</span>
              </div>
              <div class="legend-item">
                <span class="legend-dot transfer-dot"></span>
                <span>{{ lang === 'es' ? 'Traslados' : 'Transfers' }}: {{ movementStats.transfers }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="chart-card activity-card">
          <div class="chart-title">
            <span>{{ lang === 'es' ? 'Actividad Reciente' : 'Recent Activity' }}</span>
            <span class="chart-count">{{ lang === 'es' ? 'Últimas 5' : 'Latest 5' }}</span>
          </div>
          <div class="activity-list">
            @for (activity of recentActivity; track activity.id) {
              <div class="activity-item">
                <div class="activity-icon" [class]="'icon-' + activity.status">
                  {{ activity.icon }}
                </div>
                <div class="activity-content">
                  <div class="activity-title">{{ activity.id }} · {{ activity.destination }}</div>
                  <div class="activity-meta">{{ activity.status }} · {{ activity.updated }}</div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="chart-card metrics-card">
          <div class="chart-title">
            <span>{{ lang === 'es' ? 'Métricas de Rendimiento' : 'Performance Metrics' }}</span>
          </div>
          <div class="metrics-grid">
            <div class="metric-box">
              <div class="metric-box-value">{{ onTimePercentage }}%</div>
              <div class="metric-box-label">{{ lang === 'es' ? 'Entregas a tiempo' : 'On-time rate' }}</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-value">{{ incidentRate }}%</div>
              <div class="metric-box-label">{{ lang === 'es' ? 'Tasa de incidentes' : 'Incident rate' }}</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-value">{{ activeRate }}%</div>
              <div class="metric-box-label">{{ lang === 'es' ? 'En movimiento' : 'In motion' }}</div>
            </div>
            <div class="metric-box">
              <div class="metric-box-value">{{ completionRate }}%</div>
              <div class="metric-box-label">{{ lang === 'es' ? 'Tasa de finalización' : 'Completion rate' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-container {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
    }

    .analytics-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .analytics-header h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #1f3425;
    }

    .analytics-badge {
      display: inline-block;
      padding: 4px 12px;
      background: #dcfce7;
      color: #15803d;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }

    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }

    .chart-card {
      background: #f9fafb;
      border-radius: 8px;
      padding: 20px;
    }

    .chart-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      font-size: 14px;
      font-weight: 600;
      color: #374151;
    }

    .chart-count {
      font-size: 12px;
      color: #6b7280;
      font-weight: 500;
    }

    .status-bars {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .status-bar-row {
      display: grid;
      grid-template-columns: 120px 1fr 40px;
      gap: 12px;
      align-items: center;
    }

    .status-bar-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #374151;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .status-bar-graph {
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }

    .status-bar-fill {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .status-bar-value {
      text-align: right;
      font-size: 13px;
      font-weight: 600;
      color: #1f2937;
    }

    .pie-chart-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .pie-chart {
      width: 180px;
      height: 180px;
    }

    .pie-legend {
      display: flex;
      gap: 20px;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #374151;
    }

    .legend-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }

    .delivery-dot {
      background: #3b82f6;
    }

    .transfer-dot {
      background: #10b981;
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .activity-item {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .activity-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      flex-shrink: 0;
    }

    .icon-In.Transit {
      background: #dbeafe;
    }

    .icon-Out.for.Delivery {
      background: #fef3c7;
    }

    .icon-Delivered, .icon-Received {
      background: #dcfce7;
    }

    .icon-Incident {
      background: #fee2e2;
    }

    .activity-content {
      flex: 1;
    }

    .activity-title {
      font-size: 13px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 2px;
    }

    .activity-meta {
      font-size: 12px;
      color: #6b7280;
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .metric-box {
      background: white;
      border-radius: 8px;
      padding: 16px;
      text-align: center;
    }

    .metric-box-value {
      font-size: 28px;
      font-weight: 700;
      color: #1f3425;
      margin-bottom: 4px;
    }

    .metric-box-label {
      font-size: 12px;
      color: #6b7280;
    }
  `]
})
export class AnalyticsDashboardComponent implements OnChanges {
  @Input() shipments: Shipment[] = [];
  @Input() lang: 'en' | 'es' = 'en';

  statusDistribution: StatusDistribution[] = [];
  movementStats: MovementTypeStats = { deliveries: 0, transfers: 0, total: 0 };
  recentActivity: any[] = [];
  deliveryCircumference = 0;
  transferCircumference = 0;
  onTimePercentage = 0;
  incidentRate = 0;
  activeRate = 0;
  completionRate = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['shipments'] || changes['lang']) && this.shipments) {
      this.calculateAnalytics();
    }
  }

  private calculateAnalytics(): void {
    // Status distribution
    const statusCounts = new Map<string, number>();
    const statusColors: { [key: string]: string } = {
      'Preparing': '#6b7280',
      'In Transit': '#3b82f6',
      'Out for Delivery': '#f59e0b',
      'Incident': '#ef4444',
      'Delivered': '#10b981',
      'Received': '#10b981',
    };

    this.shipments.forEach(s => {
      statusCounts.set(s.status, (statusCounts.get(s.status) || 0) + 1);
    });

    this.statusDistribution = Array.from(statusCounts.entries())
      .map(([label, count]) => ({
        label,
        count,
        percentage: (count / this.shipments.length) * 100,
        color: statusColors[label] || '#6b7280',
      }))
      .sort((a, b) => b.count - a.count);

    // Movement type stats
    this.movementStats = {
      deliveries: this.shipments.filter(s => s.movementType === 'customer_delivery').length,
      transfers: this.shipments.filter(s => s.movementType === 'branch_transfer').length,
      total: this.shipments.length,
    };

    // Calculate pie chart segments safely (avoid 0 / 0 = NaN)
    const circumference = 2 * Math.PI * 80;
    if (this.movementStats.total > 0) {
      this.deliveryCircumference = (this.movementStats.deliveries / this.movementStats.total) * circumference;
      this.transferCircumference = circumference - this.deliveryCircumference;
    } else {
      this.deliveryCircumference = 0;
      this.transferCircumference = circumference;
    }

    // Recent activity (last 5 shipments)
    this.recentActivity = this.shipments
      .slice(0, 5)
      .map(s => ({
        id: s.id,
        destination: s.destination,
        status: s.status,
        updated: s.updated,
        icon: s.status === 'Delivered' || s.status === 'Received' ? '✓' : 
              s.status === 'Incident' ? '!' : '→',
      }));

    // Performance metrics
    const completed = this.shipments.filter(s => s.status === 'Delivered' || s.status === 'Received').length;
    const incidents = this.shipments.filter(s => s.status === 'Incident').length;
    const active = this.shipments.filter(s => s.status === 'In Transit' || s.status === 'Out for Delivery').length;

    this.onTimePercentage = this.shipments.length > 0 
      ? Math.round(((this.shipments.length - incidents) / this.shipments.length) * 100)
      : 100;
    this.incidentRate = this.shipments.length > 0
      ? Math.round((incidents / this.shipments.length) * 100)
      : 0;
    this.activeRate = this.shipments.length > 0
      ? Math.round((active / this.shipments.length) * 100)
      : 0;
    this.completionRate = this.shipments.length > 0
      ? Math.round((completed / this.shipments.length) * 100)
      : 0;
  }
}
