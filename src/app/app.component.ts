import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { COPY, CanonicalStatus, CopyDict, Lang, STATUS_CSS, STATUS_LABELS, STATUS_VALUES } from './i18n';
import { MapComponent } from './map/map.component';
import { AnalyticsDashboardComponent } from './analytics/analytics-dashboard.component';
import { PredictivePanelComponent } from './predictive/predictive-panel.component';

// DEPLOY NOW - Dec 19 2026 07:01 UTC

type MovementType = 'customer_delivery' | 'branch_transfer';
type MovementFilter = 'all' | 'customer_delivery' | 'branch_transfer';
type StatusFilter = 'all' | CanonicalStatus;

interface EventItem {
  title: string;
  detail: string;
  time: string;
  done: boolean;
}

interface Shipment {
  id: string;
  movementType: MovementType;
  recipient: string;
  reference: string;
  receiptCode: string;
  origin: string;
  destination: string;
  status: CanonicalStatus;
  eta: string;
  updated: string;
  events: EventItem[];
}

interface TrackingShipment extends Omit<Shipment, 'receiptCode'> {}

interface AgentTelemetry {
  engine: string;
  model: string;
  latency_ms: number;
  input_tokens: number;
  output_tokens: number;
  estimated_cost_usd: number;
  tools_called: string[];
}

interface AgentDispatchResult {
  created: Shipment | null;
  summary: string;
  guardrail_intervened: boolean;
  telemetry: AgentTelemetry;
}

interface AgentTriageResult {
  shipment_id: string;
  risk_level: string;
  route_insight: string;
  recommended_action: string;
  customer_update_draft: string;
  telemetry: AgentTelemetry;
}

interface TrackingAskResult {
  shipment_id: string;
  answer: string;
  guardrail_intervened: boolean;
  privacy_guaranteed: boolean;
  telemetry: AgentTelemetry;
}

interface CorridorInfo {
  origin: string;
  destination: string;
  distance_km: number;
  typical_eta: string;
  hub_note: string;
  total_count: number;
  active_count: number;
  incident_count: number;
}

function apiUrl(path: string): string {
  const base = window.sendaopsApiUrl ?? '';
  return `${base}${path}`;
}

function getOrCreateWorkspaceId(): string {
  const key = 'sendaops_workspace_id';
  const existing = window.localStorage.getItem(key);
  if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) {
    return existing;
  }
  const generated = `ws-${crypto.randomUUID().slice(0, 12)}`;
  window.localStorage.setItem(key, generated);
  return generated;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, MapComponent, AnalyticsDashboardComponent, PredictivePanelComponent],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly onPopState = (): void => this.syncTrackingFromUrl();

  readonly workspaceId = getOrCreateWorkspaceId();
  trackingWorkspaceId = '';
  mapRefreshToken = 0;
  lang: Lang = (window.localStorage.getItem('sendaops_lang') as Lang) === 'es' ? 'es' : 'en';

  shipments: Shipment[] = [];
  activeStatusFilter: StatusFilter = 'all';
  activeMovementFilter: MovementFilter = 'all';
  search = '';
  selectedId = 'CC-1048';
  trackingId = '';
  trackedShipment: TrackingShipment | null = null;
  trackingLoading = false;
  trackingNotFound = false;
  receiptCodeInput = '';
  receiptError = '';
  showCreate = false;
  createLoading = false;
  showCorridors = false;
  corridorsLoading = false;
  corridors: CorridorInfo[] = [];
  showArchitecture = false;
  copiedId = '';
  draftCopied = false;
  toast = '';
  customer = '';
  reference = '';
  destination = 'San Salvador';
  movementType: MovementType = 'customer_delivery';
  apiConnected = false;

  aiDispatchPrompt = '';
  aiDispatchLoading = false;
  aiDispatchResult: AgentDispatchResult | null = null;

  aiTriageLoading = false;
  aiTriageResult: AgentTriageResult | null = null;

  trackingQuestion = '';
  trackingAskLoading = false;
  trackingAskResult: TrackingAskResult | null = null;

  readonly destinations = [
    'San Salvador',
    'Santa Tecla',
    'Antiguo Cuscatlán',
    'Soyapango',
    'Santa Ana',
    'San Miguel',
  ];
  readonly statusOptions = STATUS_VALUES;

  get copy(): CopyDict {
    return COPY[this.lang];
  }

  private get headers(): HttpHeaders {
    return new HttpHeaders({ 'X-Workspace-Id': this.workspaceId });
  }

  get activeTrackingWorkspace(): string {
    return this.trackingWorkspaceId || this.workspaceId;
  }

  private get trackingHeaders(): HttpHeaders {
    return new HttpHeaders({ 'X-Workspace-Id': this.activeTrackingWorkspace });
  }

  get isTrackingPage(): boolean {
    return Boolean(this.trackingId);
  }

  get canConfirmReceipt(): boolean {
    const shipment = this.trackedShipment;
    return Boolean(
      shipment &&
        ((shipment.movementType === 'customer_delivery' && shipment.status === 'Out for Delivery') ||
          (shipment.movementType === 'branch_transfer' && shipment.status === 'In Transit')),
    );
  }

  get filteredShipments(): Shipment[] {
    const term = this.search.trim().toLowerCase();
    return this.shipments.filter((shipment) => {
      const matchesStatus = this.activeStatusFilter === 'all' || shipment.status === this.activeStatusFilter;
      const matchesMovement =
        this.activeMovementFilter === 'all' || shipment.movementType === this.activeMovementFilter;
      const matchesSearch =
        !term ||
        `${shipment.recipient} ${shipment.reference} ${shipment.id} ${shipment.destination}`
          .toLowerCase()
          .includes(term);
      return matchesStatus && matchesMovement && matchesSearch;
    });
  }

  get selected(): Shipment | undefined {
    return this.filteredShipments.find((shipment) => shipment.id === this.selectedId) ?? this.filteredShipments[0];
  }

  get inMotion(): number {
    return this.shipments.filter((shipment) =>
      ['In Transit', 'Out for Delivery'].includes(shipment.status),
    ).length;
  }

  get incidents(): number {
    return this.shipments.filter((shipment) => shipment.status === 'Incident').length;
  }

  get trackedSteps(): string[] {
    if (this.lang === 'es') {
      return this.trackedShipment?.movementType === 'branch_transfer'
        ? ['Preparado', 'En tránsito', 'Recibido']
        : ['Preparado', 'En camino', 'En reparto', 'Entregado'];
    }
    return this.trackedShipment?.movementType === 'branch_transfer'
      ? ['Prepared', 'In Transit', 'Received']
      : ['Prepared', 'In Transit', 'Out for Delivery', 'Delivered'];
  }

  get trackedProgressIndex(): number {
    const shipment = this.trackedShipment;
    if (!shipment) return 0;
    if (shipment.movementType === 'branch_transfer') {
      return shipment.status === 'Preparing' ? 0 : shipment.status === 'Received' ? 2 : 1;
    }
    return shipment.status === 'Preparing'
      ? 0
      : shipment.status === 'In Transit' || shipment.status === 'Incident'
        ? 1
        : shipment.status === 'Out for Delivery'
          ? 2
          : 3;
  }

  ngOnInit(): void {
    document.documentElement.lang = this.lang;
    this.syncTrackingFromUrl();
    if (!this.isTrackingPage) {
      this.reloadShipments();
    }
    window.addEventListener('popstate', this.onPopState);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.showCreate = false;
    this.showCorridors = false;
    this.showArchitecture = false;
  }

  openCreateModal(): void {
    this.showCreate = true;
    window.setTimeout(() => {
      document.getElementById('create-type')?.focus();
    }, 0);
  }

  openCorridorsModal(): void {
    this.showCorridors = true;
    this.corridorsLoading = true;
    this.cdr.detectChanges();
    this.http.get<CorridorInfo[]>(apiUrl('/api/corridors'), { headers: this.headers }).subscribe({
      next: (items) => {
        this.corridors = items;
        this.corridorsLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.corridorsLoading = false;
        this.cdr.detectChanges();
        this.showToast(this.copy.apiDisconnectedHint);
      },
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('popstate', this.onPopState);
  }

  toggleLanguage(): void {
    this.lang = this.lang === 'en' ? 'es' : 'en';
    window.localStorage.setItem('sendaops_lang', this.lang);
    document.documentElement.lang = this.lang;
  }

  statusLabel(status: CanonicalStatus): string {
    return STATUS_LABELS[this.lang][status] ?? status;
  }

  statusClass(status: CanonicalStatus): string {
    return STATUS_CSS[status] ?? 'preparing';
  }

  selectShipment(id: string): void {
    if (this.selectedId !== id) {
      this.selectedId = id;
      this.aiTriageResult = null;
      this.draftCopied = false;
    }
  }

  reloadShipments(): void {
    this.http.get<Shipment[]>(apiUrl('/api/shipments'), { headers: this.headers }).subscribe({
      next: (shipments) => {
        this.shipments = shipments;
        this.apiConnected = true;
        if (!this.shipments.some((shipment) => shipment.id === this.selectedId)) {
          this.selectedId = this.shipments[0]?.id ?? '';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.apiConnected = false;
        this.cdr.detectChanges();
        this.showToast(this.copy.apiDisconnectedHint);
      },
    });
  }

  resetDemo(): void {
    this.http.post<Shipment[]>(apiUrl('/api/demo/reset'), {}, { headers: this.headers }).subscribe({
      next: (shipments) => {
        this.shipments = shipments;
        this.selectedId = shipments[0]?.id ?? '';
        this.aiDispatchResult = null;
        this.aiTriageResult = null;
        this.mapRefreshToken += 1;
        this.cdr.detectChanges();
        this.showToast(this.copy.resetDoneToast);
      },
      error: () => this.showToast(this.copy.apiDisconnectedHint),
    });
  }

  private syncTrackingFromUrl(): void {
    const params = new URLSearchParams(window.location.search);
    this.trackingId = params.get('tracking') ?? '';
    const ws = params.get('ws') ?? '';
    this.trackingWorkspaceId = /^[A-Za-z0-9_-]{4,64}$/.test(ws) ? ws : '';
    this.receiptCodeInput = '';
    this.receiptError = '';
    this.trackingAskResult = null;
    if (this.trackingId) this.loadTrackedShipment();
    else {
      this.trackedShipment = null;
      this.cdr.detectChanges();
    }
  }

  private loadTrackedShipment(): void {
    if (!this.trackingId) return;
    this.trackingLoading = true;
    this.trackingNotFound = false;
    this.cdr.detectChanges();
    const wsParam = encodeURIComponent(this.activeTrackingWorkspace);
    this.http
      .get<TrackingShipment>(apiUrl(`/api/tracking/${encodeURIComponent(this.trackingId)}?ws=${wsParam}`), {
        headers: this.trackingHeaders,
      })
      .subscribe({
        next: (shipment) => {
          this.trackedShipment = shipment;
          this.trackingLoading = false;
          this.trackingNotFound = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.trackedShipment = null;
          this.trackingLoading = false;
          this.trackingNotFound = true;
          this.cdr.detectChanges();
        },
      });
  }

  qrImageUrl(id: string): string {
    const ws = encodeURIComponent(this.workspaceId);
    const target = encodeURIComponent(this.trackingUrl(id));
    return apiUrl(`/api/tracking/${encodeURIComponent(id)}/qr.svg?ws=${ws}&target_url=${target}`);
  }

  isDone(item: EventItem): boolean {
    return item.done;
  }

  showToast(message: string): void {
    this.toast = message;
    this.cdr.detectChanges(); // Force UI update
    window.setTimeout(() => {
      this.toast = '';
      this.cdr.detectChanges(); // Force UI update when clearing
    }, 3200);
  }

  documentShipments(): void {
    document.getElementById('shipments')?.scrollIntoView({ behavior: 'smooth' });
  }

  resetFilters(): void {
    this.activeStatusFilter = 'all';
    this.activeMovementFilter = 'all';
    this.search = '';
  }

  trackingUrl(id: string): string {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('tracking', id);
    url.searchParams.set('ws', this.activeTrackingWorkspace);
    return url.toString();
  }

  openTracking(id: string): void {
    this.selectedId = id;
    this.trackingWorkspaceId = this.workspaceId;
    window.history.pushState({}, '', this.trackingUrl(id));
    this.trackingId = id;
    this.receiptCodeInput = '';
    this.receiptError = '';
    this.trackingAskResult = null;
    this.loadTrackedShipment();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToDashboard(): void {
    window.history.pushState({}, '', window.location.pathname);
    this.trackingId = '';
    this.trackingWorkspaceId = '';
    this.trackedShipment = null;
    this.receiptCodeInput = '';
    this.receiptError = '';
    this.trackingAskResult = null;
    this.reloadShipments();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async copyLink(id: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.trackingUrl(id));
      this.copiedId = id;
      this.cdr.detectChanges();
      this.showToast(this.copy.linkCopied);
      window.setTimeout(() => {
        this.copiedId = '';
        this.cdr.detectChanges();
      }, 1800);
    } catch {
      this.showToast(this.copy.viewTracking);
    }
  }

  createShipment(): void {
    if (this.createLoading) return; // Prevenir doble click
    this.createLoading = true;
    
    console.log('📤 Creating shipment with values:', {
      customer: this.customer,
      reference: this.reference,
      destination: this.destination,
    });

    // Validación mejorada con feedback
    if (!this.customer || !this.customer.trim() || !this.reference || !this.reference.trim()) {
      console.warn('⚠️ Create shipment validation failed:', {
        customer: this.customer,
        reference: this.reference,
        customerEmpty: !this.customer || !this.customer.trim(),
        referenceEmpty: !this.reference || !this.reference.trim(),
      });
      
      this.createLoading = false;
      
      // Mostrar mensaje de error al usuario
      if (!this.customer || !this.customer.trim()) {
        this.showToast(this.copy.createRecipientCustomer + ' is required');
        return;
      }
      if (!this.reference || !this.reference.trim()) {
        this.showToast(this.copy.createRefCustomer + ' is required');
        return;
      }
      return;
    }

    const payload = {
      movementType: this.movementType,
      recipient: this.customer.trim(),
      reference: this.reference.trim(),
      origin: 'Santa Tecla',
      destination: this.destination,
    };

    console.log('📤 Sending POST request:', payload);

    this.http.post<Shipment>(apiUrl('/api/shipments'), payload, { headers: this.headers }).subscribe({
      next: (shipment) => {
        this.selectedId = shipment.id;
        this.aiTriageResult = null;
        this.customer = '';
        this.reference = '';
        this.destination = 'San Salvador';
        this.movementType = 'customer_delivery';
        this.showCreate = false;
        this.createLoading = false;
        this.mapRefreshToken += 1;
        this.cdr.detectChanges();
        this.reloadShipments();
        this.showToast(`${shipment.id} · ${this.copy.shipmentCreatedToast}`);
      },
      error: () => {
        this.createLoading = false;
        this.cdr.detectChanges();
        this.showToast(this.copy.apiDisconnectedHint);
      },
    });
  }

  runAiDispatch(preset?: string): void {
    const instruction = (preset ?? this.aiDispatchPrompt).trim();
    if (instruction.length < 5 || this.aiDispatchLoading) return;
    if (preset) this.aiDispatchPrompt = preset;
    this.aiDispatchLoading = true;
    this.cdr.detectChanges();
    this.http
      .post<AgentDispatchResult>(
        apiUrl('/api/agent/dispatch'),
        { instruction, lang: this.lang },
        { headers: this.headers },
      )
      .subscribe({
        next: (result) => {
          this.aiDispatchResult = result;
          this.aiDispatchLoading = false;
          if (result.created) {
            this.selectedId = result.created.id;
            this.aiTriageResult = null;
            this.aiDispatchPrompt = '';
            this.mapRefreshToken += 1;
            this.reloadShipments();
          }
          this.cdr.detectChanges();
          this.showToast(result.summary);
        },
        error: () => {
          this.aiDispatchLoading = false;
          this.cdr.detectChanges();
          this.showToast(this.copy.apiDisconnectedHint);
        },
      });
  }

  runAiTriage(shipmentId: string): void {
    if (this.aiTriageLoading) return;
    this.aiTriageLoading = true;
    this.draftCopied = false;
    this.cdr.detectChanges();
    this.http
      .post<AgentTriageResult>(
        apiUrl('/api/agent/triage'),
        { shipmentId, lang: this.lang },
        { headers: this.headers },
      )
      .subscribe({
        next: (result) => {
          this.aiTriageResult = result;
          this.aiTriageLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.aiTriageLoading = false;
          this.cdr.detectChanges();
          this.showToast(this.copy.apiDisconnectedHint);
        },
      });
  }

  async copyTriageDraft(): Promise<void> {
    if (!this.aiTriageResult?.customer_update_draft) return;
    try {
      await navigator.clipboard.writeText(this.aiTriageResult.customer_update_draft);
      this.draftCopied = true;
      this.cdr.detectChanges();
      this.showToast(this.copy.draftCopied);
      window.setTimeout(() => {
        this.draftCopied = false;
        this.cdr.detectChanges();
      }, 1800);
    } catch {
      this.showToast(this.copy.draftCopied);
    }
  }

  askTrackingAssistant(quickQuestion?: string): void {
    if (!this.trackedShipment || this.trackingAskLoading) return;
    const question = (quickQuestion ?? this.trackingQuestion).trim();
    if (question.length < 3) return;
    if (quickQuestion) this.trackingQuestion = quickQuestion;
    this.trackingAskLoading = true;
    this.cdr.detectChanges();
    const wsParam = encodeURIComponent(this.activeTrackingWorkspace);
    this.http
      .post<TrackingAskResult>(
        apiUrl(`/api/tracking/${encodeURIComponent(this.trackedShipment.id)}/ask?ws=${wsParam}`),
        { question, lang: this.lang },
        { headers: this.trackingHeaders },
      )
      .subscribe({
        next: (result) => {
          this.trackingAskResult = result;
          this.trackingAskLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.trackingAskLoading = false;
          this.cdr.detectChanges();
          this.showToast(this.copy.apiDisconnectedHint);
        },
      });
  }

  advanceStatus(): void {
    if (!this.selected || this.isTerminal(this.selected)) return;
    this.http
      .post<Shipment>(
        apiUrl(`/api/shipments/${encodeURIComponent(this.selected.id)}/advance`),
        {},
        { headers: this.headers },
      )
      .subscribe({
        next: (shipment) => {
          this.aiTriageResult = null;
          this.mapRefreshToken += 1;
          this.cdr.detectChanges();
          this.reloadShipments();
          this.showToast(this.statusLabel(shipment.status));
        },
        error: () => this.showToast(this.copy.apiDisconnectedHint),
      });
  }

  reportIncident(): void {
    if (!this.selected || this.isTerminal(this.selected)) return;
    this.http
      .post<Shipment>(
        apiUrl(`/api/shipments/${encodeURIComponent(this.selected.id)}/incident`),
        {},
        { headers: this.headers },
      )
      .subscribe({
        next: () => {
          this.aiTriageResult = null;
          this.mapRefreshToken += 1;
          this.cdr.detectChanges();
          this.reloadShipments();
          this.showToast(this.statusLabel('Incident'));
        },
        error: () => this.showToast(this.copy.apiDisconnectedHint),
      });
  }

  confirmTrackedReceipt(): void {
    if (!this.trackedShipment || !this.canConfirmReceipt) return;
    this.receiptError = '';
    const wsParam = encodeURIComponent(this.activeTrackingWorkspace);
    this.http
      .post<TrackingShipment>(
        apiUrl(`/api/tracking/${encodeURIComponent(this.trackedShipment.id)}/confirm?ws=${wsParam}`),
        { receiptCode: this.receiptCodeInput.trim() },
        { headers: this.trackingHeaders },
      )
      .subscribe({
        next: (shipment) => {
          this.trackedShipment = shipment;
          this.receiptCodeInput = '';
          this.receiptError = '';
          if (this.activeTrackingWorkspace === this.workspaceId) {
            this.mapRefreshToken += 1;
            this.reloadShipments();
          }
          this.cdr.detectChanges();
          this.showToast(this.copy.confirmSuccess);
        },
        error: (error: { status?: number }) => {
          this.receiptError =
            error.status === 400
              ? this.lang === 'es'
                ? 'Ese código no coincide. Revisa el código con despacho.'
                : 'Confirmation PIN does not match. Check with dispatch.'
              : this.copy.apiDisconnectedHint;
          this.cdr.detectChanges();
        },
      });
  }

  downloadProofOfDelivery(shipment: TrackingShipment): void {
    const receipt = {
      documentType: 'sendaops-proof-of-delivery',
      shipmentId: shipment.id,
      movementType: shipment.movementType,
      reference: shipment.reference,
      recipient: shipment.recipient,
      origin: shipment.origin,
      destination: shipment.destination,
      status: shipment.status,
      eta: shipment.eta,
      milestones: shipment.events.filter((ev) => ev.done),
      exportedAt: new Date().toISOString(),
      privacyNote: 'Public receipt excludes private confirmation PINs and simulated GPS.',
    };
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sendaops-receipt-${shipment.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.showToast(this.copy.receiptDownloadedToast);
  }

  isTerminal(shipment: Shipment): boolean {
    return shipment.movementType === 'branch_transfer'
      ? shipment.status === 'Received'
      : shipment.status === 'Delivered';
  }

  advanceActionLabel(shipment: Shipment): string {
    if (this.lang === 'es') {
      if (shipment.movementType === 'branch_transfer') {
        if (shipment.status === 'Preparing') return 'Marcar en camino';
        if (shipment.status === 'Incident') return 'Reanudar traslado';
        return 'Confirmar recepción';
      }
      if (shipment.status === 'Preparing') return 'Marcar en camino';
      if (shipment.status === 'In Transit') return 'Marcar en reparto';
      if (shipment.status === 'Incident') return 'Reanudar entrega';
      return 'Confirmar entrega';
    }
    if (shipment.movementType === 'branch_transfer') {
      if (shipment.status === 'Preparing') return 'Mark in transit';
      if (shipment.status === 'Incident') return 'Resume transfer';
      return 'Confirm receipt';
    }
    if (shipment.status === 'Preparing') return 'Mark in transit';
    if (shipment.status === 'In Transit') return 'Mark out for delivery';
    if (shipment.status === 'Incident') return 'Resume delivery';
    return 'Confirm delivery';
  }

  trackingHeadline(shipment: TrackingShipment): string {
    if (this.lang === 'es') {
      if (shipment.movementType === 'branch_transfer') {
        if (shipment.status === 'Preparing') return 'El traslado se está preparando.';
        if (shipment.status === 'Received') return 'El traslado llegó a la sucursal.';
        if (shipment.status === 'Incident') return 'El traslado tiene una actualización pendiente.';
        return 'El traslado va en camino.';
      }
      if (shipment.status === 'Preparing') return 'Tu entrega se está preparando.';
      if (shipment.status === 'In Transit') return 'Tu entrega va en camino.';
      if (shipment.status === 'Out for Delivery') return 'Tu entrega está cerca.';
      if (shipment.status === 'Delivered') return 'Tu entrega fue entregada.';
      return 'Tu entrega tiene una actualización pendiente.';
    }
    if (shipment.movementType === 'branch_transfer') {
      if (shipment.status === 'Preparing') return 'Branch transfer is being prepared.';
      if (shipment.status === 'Received') return 'Branch transfer arrived.';
      if (shipment.status === 'Incident') return 'Branch transfer update pending.';
      return 'Branch transfer is in transit.';
    }
    if (shipment.status === 'Preparing') return 'Your order is being prepared.';
    if (shipment.status === 'In Transit') return 'Your delivery is on the way.';
    if (shipment.status === 'Out for Delivery') return 'Your delivery is nearby.';
    if (shipment.status === 'Delivered') return 'Your delivery was completed.';
    return 'Delivery update pending.';
  }
}
