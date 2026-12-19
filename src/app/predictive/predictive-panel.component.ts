import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Input, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

interface Shipment {
  id: string;
  status: string;
  origin: string;
  destination: string;
}

interface DelayPrediction {
  risk_level: string;
  delay_estimate_minutes: number;
  confidence: string;
  factors: string[];
  recommendations: string[];
  explanation: string;
}

interface DelayPredictionResult {
  shipment_id: string;
  prediction: DelayPrediction;
  telemetry: {
    latency_ms: number;
    estimated_cost_usd: number;
  };
}

function apiUrl(path: string): string {
  const base = window.sendaopsApiUrl ?? '';
  return `${base}${path}`;
}

@Component({
  selector: 'app-predictive-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="predictive-container">
      <div class="predictive-header">
        <div>
          <span class="ai-badge">{{ lang === 'es' ? '🤖 IA PREDICTIVA' : 'PREDICTIVE AI' }}</span>
          <h3>{{ lang === 'es' ? 'Análisis Inteligente de Entregas' : 'Predictive Dispatch Intelligence' }}</h3>
          <p>{{ lang === 'es' ? 'Predicción de retrasos y optimización de rutas con AWS Bedrock' : 'Delay risk forecasting & route consolidation powered by Amazon Bedrock' }}</p>
        </div>
      </div>

      @if (selectedShipment) {
        <div class="prediction-controls">
          <button 
            type="button" 
            class="predict-button" 
            (click)="predictDelay()"
            [disabled]="predicting">
            <span class="button-icon">⚡</span>
            {{ predicting ? (lang === 'es' ? 'Analizando...' : 'Analyzing...') : (lang === 'es' ? 'Predecir Retrasos' : 'Predict Delay Risk') }}
          </button>
          
          <button 
            type="button" 
            class="predict-button secondary" 
            (click)="suggestConsolidation()"
            [disabled]="consolidating">
            <span class="button-icon">📦</span>
            {{ consolidating ? (lang === 'es' ? 'Analizando...' : 'Analyzing...') : (lang === 'es' ? 'Sugerir Consolidación' : 'Suggest Consolidation') }}
          </button>
        </div>

        @if (delayResult) {
          <div class="prediction-card" [class]="'risk-' + delayResult.prediction.risk_level">
            <div class="prediction-header">
              <div class="risk-badge" [class]="'risk-' + delayResult.prediction.risk_level">
                {{ getRiskLabel(delayResult.prediction.risk_level) }}
              </div>
              <div class="confidence-badge">
                {{ lang === 'es' ? 'Confianza:' : 'Confidence:' }} {{ delayResult.prediction.confidence }}
              </div>
            </div>

            <div class="prediction-body">
              <div class="delay-estimate">
                @if (delayResult.prediction.delay_estimate_minutes > 0) {
                  <div class="estimate-value">
                    +{{ delayResult.prediction.delay_estimate_minutes }} min
                  </div>
                  <div class="estimate-label">{{ lang === 'es' ? 'Retraso estimado' : 'Estimated delay' }}</div>
                } @else {
                  <div class="estimate-value on-time">✓</div>
                  <div class="estimate-label">{{ lang === 'es' ? 'A tiempo' : 'On schedule' }}</div>
                }
              </div>

              <div class="prediction-details">
                <div class="detail-section">
                  <strong>{{ lang === 'es' ? 'Factores de riesgo:' : 'Risk factors:' }}</strong>
                  <ul>
                    @for (factor of delayResult.prediction.factors; track factor) {
                      <li>{{ factor }}</li>
                    }
                  </ul>
                </div>

                <div class="detail-section">
                  <strong>{{ lang === 'es' ? 'Recomendaciones:' : 'Recommendations:' }}</strong>
                  <ul>
                    @for (rec of delayResult.prediction.recommendations; track rec) {
                      <li>{{ rec }}</li>
                    }
                  </ul>
                </div>

                @if (delayResult.prediction.explanation) {
                  <div class="explanation">
                    <strong>{{ lang === 'es' ? 'Análisis:' : 'Analysis:' }}</strong>
                    <p>{{ delayResult.prediction.explanation }}</p>
                  </div>
                }
              </div>
            </div>

            <div class="prediction-footer">
              <span class="telemetry">
                {{ lang === 'es' ? 'Latencia:' : 'Latency:' }} {{ delayResult.telemetry.latency_ms }}ms · 
                {{ lang === 'es' ? 'Costo:' : 'Cost:' }} \${{ delayResult.telemetry.estimated_cost_usd.toFixed(6) }}
              </span>
            </div>
          </div>
        }

        @if (consolidationResult) {
          <div class="consolidation-card">
            <div class="consolidation-header">
              <h4>{{ lang === 'es' ? '💡 Oportunidades de Consolidación' : 'Consolidation Opportunities' }}</h4>
            </div>

            @if (consolidationResult.analysis?.consolidations?.length > 0) {
              <div class="consolidation-list">
                @for (cons of consolidationResult.analysis.consolidations; track $index) {
                  <div class="consolidation-item">
                    <div class="consolidation-route">{{ cons.route }}</div>
                    <div class="consolidation-shipments">
                      {{ lang === 'es' ? 'Envíos:' : 'Dispatches:' }} {{ cons.shipments.join(', ') }}
                    </div>
                    <div class="consolidation-strategy">
                      <strong>{{ lang === 'es' ? 'Estrategia:' : 'Strategy:' }}</strong> {{ cons.strategy }}
                    </div>
                    <div class="consolidation-benefit">
                      <strong>{{ lang === 'es' ? 'Beneficio:' : 'Benefit:' }}</strong> {{ cons.benefit }}
                    </div>
                  </div>
                }
              </div>
              
              @if (consolidationResult.analysis.estimated_savings) {
                <div class="savings-badge">
                  {{ lang === 'es' ? 'Ahorro estimado:' : 'Estimated savings:' }} {{ consolidationResult.analysis.estimated_savings }}
                </div>
              }
            } @else {
              <div class="no-consolidation">
                {{ lang === 'es' ? 'No hay oportunidades de consolidación disponibles en este momento.' : 'No consolidation batches needed right now.' }}
              </div>
            }
          </div>
        }

        @if (error) {
          <div class="error-card">
            <strong>Error:</strong> {{ error }}
          </div>
        }
      } @else {
        <div class="no-selection">
          <span class="empty-icon">📊</span>
          <p>{{ lang === 'es' ? 'Selecciona un envío para ver predicciones y análisis inteligente' : 'Select a dispatch to run AI delay & consolidation forecasting' }}</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .predictive-container {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      margin-bottom: 24px;
    }

    .predictive-header {
      margin-bottom: 20px;
    }

    .ai-badge {
      display: inline-block;
      padding: 4px 10px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .predictive-header h3 {
      margin: 8px 0 4px 0;
      font-size: 20px;
      font-weight: 600;
      color: #1f3425;
    }

    .predictive-header p {
      margin: 0;
      font-size: 13px;
      color: #6b7280;
    }

    .prediction-controls {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
    }

    .predict-button {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .predict-button:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .predict-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .predict-button.secondary {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    .predict-button.secondary:hover:not(:disabled) {
      box-shadow: 0 4px 12px rgba(245, 87, 108, 0.4);
    }

    .button-icon {
      font-size: 18px;
    }

    .prediction-card {
      background: #f9fafb;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid #e5e7eb;
      margin-bottom: 16px;
    }

    .prediction-card.risk-high {
      border-color: #ef4444;
      background: #fef2f2;
    }

    .prediction-card.risk-medium {
      border-color: #f59e0b;
      background: #fffbeb;
    }

    .prediction-card.risk-low {
      border-color: #10b981;
      background: #f0fdf4;
    }

    .prediction-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
    }

    .risk-badge {
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .risk-badge.risk-low {
      background: #d1fae5;
      color: #065f46;
    }

    .risk-badge.risk-medium {
      background: #fef3c7;
      color: #92400e;
    }

    .risk-badge.risk-high {
      background: #fee2e2;
      color: #991b1b;
    }

    .confidence-badge {
      font-size: 12px;
      color: #6b7280;
      font-weight: 500;
    }

    .prediction-body {
      padding: 20px;
    }

    .delay-estimate {
      text-align: center;
      padding: 20px;
      margin-bottom: 20px;
      background: white;
      border-radius: 8px;
    }

    .estimate-value {
      font-size: 36px;
      font-weight: 800;
      color: #ef4444;
      margin-bottom: 4px;
    }

    .estimate-value.on-time {
      color: #10b981;
      font-size: 48px;
    }

    .estimate-label {
      font-size: 13px;
      color: #6b7280;
      font-weight: 500;
    }

    .prediction-details {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .detail-section {
      background: white;
      padding: 16px;
      border-radius: 8px;
    }

    .detail-section strong {
      display: block;
      margin-bottom: 8px;
      color: #374151;
      font-size: 13px;
    }

    .detail-section ul {
      margin: 0;
      padding-left: 20px;
    }

    .detail-section li {
      margin: 6px 0;
      font-size: 13px;
      color: #6b7280;
      line-height: 1.5;
    }

    .explanation {
      background: white;
      padding: 16px;
      border-radius: 8px;
    }

    .explanation strong {
      display: block;
      margin-bottom: 8px;
      color: #374151;
      font-size: 13px;
    }

    .explanation p {
      margin: 0;
      font-size: 13px;
      color: #6b7280;
      line-height: 1.6;
    }

    .prediction-footer {
      padding: 12px 20px;
      background: rgba(0, 0, 0, 0.02);
      border-top: 1px solid #e5e7eb;
    }

    .telemetry {
      font-size: 11px;
      color: #9ca3af;
    }

    .consolidation-card {
      background: linear-gradient(135deg, #667eea11 0%, #764ba222 100%);
      border: 2px solid #667eea;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 16px;
    }

    .consolidation-header h4 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: #1f3425;
    }

    .consolidation-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .consolidation-item {
      background: white;
      padding: 16px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .consolidation-route {
      font-size: 14px;
      font-weight: 700;
      color: #667eea;
      margin-bottom: 8px;
    }

    .consolidation-shipments {
      font-size: 12px;
      color: #6b7280;
      margin-bottom: 8px;
    }

    .consolidation-strategy,
    .consolidation-benefit {
      font-size: 13px;
      margin: 6px 0;
    }

    .consolidation-strategy strong,
    .consolidation-benefit strong {
      color: #374151;
    }

    .savings-badge {
      margin-top: 16px;
      padding: 12px;
      background: white;
      border-radius: 8px;
      text-align: center;
      font-weight: 600;
      color: #10b981;
    }

    .no-consolidation {
      padding: 20px;
      text-align: center;
      color: #6b7280;
      font-size: 13px;
    }

    .no-selection {
      padding: 60px 20px;
      text-align: center;
    }

    .empty-icon {
      font-size: 48px;
      display: block;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    .no-selection p {
      margin: 0;
      color: #9ca3af;
      font-size: 14px;
    }

    .error-card {
      padding: 16px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      color: #991b1b;
      font-size: 13px;
    }
  `]
})
export class PredictivePanelComponent {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);

  @Input() selectedShipment: Shipment | null = null;
  @Input() workspaceId = '';
  @Input() lang: 'en' | 'es' = 'en';

  predicting = false;
  consolidating = false;
  delayResult: DelayPredictionResult | null = null;
  consolidationResult: any = null;
  error = '';

  getRiskLabel(risk: string): string {
    if (this.lang === 'es') {
      const labels: { [key: string]: string } = {
        'low': 'Riesgo Bajo',
        'medium': 'Riesgo Medio',
        'high': 'Riesgo Alto',
        'unknown': 'Desconocido'
      };
      return labels[risk] || risk;
    }
    const labels: { [key: string]: string } = {
      'low': 'Low Risk',
      'medium': 'Medium Risk',
      'high': 'High Risk',
      'unknown': 'Unknown'
    };
    return labels[risk] || risk;
  }

  predictDelay(): void {
    if (!this.selectedShipment || this.predicting) return;

    this.predicting = true;
    this.error = '';
    this.delayResult = null;
    this.cdr.detectChanges();

    const headers = new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });
    const payload = {
      shipmentId: this.selectedShipment.id,
      lang: this.lang
    };

    this.http.post<DelayPredictionResult>(apiUrl('/api/predict/delay'), payload, { headers })
      .subscribe({
        next: (result) => {
          this.delayResult = result;
          this.predicting = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.error = (this.lang === 'es' ? 'Error al predecir retrasos: ' : 'Delay forecast error: ') + (err.error?.detail || err.message);
          this.predicting = false;
          this.cdr.detectChanges();
        }
      });
  }

  suggestConsolidation(): void {
    if (this.consolidating) return;

    this.consolidating = true;
    this.error = '';
    this.consolidationResult = null;
    this.cdr.detectChanges();

    const headers = new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });
    const payload = { lang: this.lang };

    this.http.post<any>(apiUrl('/api/predict/consolidate'), payload, { headers })
      .subscribe({
        next: (result) => {
          this.consolidationResult = result;
          this.consolidating = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.error = (this.lang === 'es' ? 'Error al sugerir consolidación: ' : 'Consolidation error: ') + (err.error?.detail || err.message);
          this.consolidating = false;
          this.cdr.detectChanges();
        }
      });
  }
}
