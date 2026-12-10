import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

type MovementType = 'customer_delivery' | 'branch_transfer';
type Status = 'Preparando' | 'En tránsito' | 'En reparto' | 'Entregado' | 'Recibido' | 'Incidencia';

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
  status: Status;
  eta: string;
  updated: string;
  events: EventItem[];
}

interface TrackingShipment extends Omit<Shipment, 'receiptCode'> {}

function apiUrl(path: string): string {
  const base = window.sendaopsApiUrl ?? '';
  return `${base}${path}`;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly onPopState = (): void => this.syncTrackingFromUrl();

  shipments: Shipment[] = [];
  activeStatusFilter = 'Todos los estados';
  activeMovementFilter = 'Todos';
  search = '';
  selectedId = 'CC-1048';
  trackingId = '';
  trackedShipment: TrackingShipment | null = null;
  trackingLoading = false;
  trackingNotFound = false;
  receiptCodeInput = '';
  receiptError = '';
  showCreate = false;
  copiedId = '';
  toast = '';
  customer = '';
  reference = '';
  destination = 'San Salvador';
  movementType: MovementType = 'customer_delivery';
  apiConnected = false;

  readonly movementFilters = ['Todos', 'Entregas a clientes', 'Traslados entre sucursales'];
  readonly statusFilters = ['Todos los estados', 'En tránsito', 'En reparto', 'Incidencia'];
  readonly destinations = ['San Salvador', 'Santa Tecla', 'Antiguo Cuscatlán', 'Soyapango', 'Santa Ana', 'San Miguel'];

  get isTrackingPage(): boolean {
    return Boolean(this.trackingId);
  }

  get canConfirmReceipt(): boolean {
    const shipment = this.trackedShipment;
    return Boolean(shipment && (
      (shipment.movementType === 'customer_delivery' && shipment.status === 'En reparto')
      || (shipment.movementType === 'branch_transfer' && shipment.status === 'En tránsito')
    ));
  }

  get filteredShipments(): Shipment[] {
    const term = this.search.trim().toLowerCase();
    return this.shipments.filter((shipment) => {
      const matchesStatus = this.activeStatusFilter === 'Todos los estados' || shipment.status === this.activeStatusFilter;
      const matchesMovement = this.activeMovementFilter === 'Todos'
        || (this.activeMovementFilter === 'Entregas a clientes' && shipment.movementType === 'customer_delivery')
        || (this.activeMovementFilter === 'Traslados entre sucursales' && shipment.movementType === 'branch_transfer');
      const matchesSearch = !term || `${shipment.recipient} ${shipment.reference} ${shipment.id} ${shipment.destination}`.toLowerCase().includes(term);
      return matchesStatus && matchesMovement && matchesSearch;
    });
  }

  get selected(): Shipment | undefined {
    return this.filteredShipments.find((shipment) => shipment.id === this.selectedId) ?? this.filteredShipments[0];
  }

  get inMotion(): number {
    return this.shipments.filter((shipment) => ['En tránsito', 'En reparto'].includes(shipment.status)).length;
  }

  get incidents(): number {
    return this.shipments.filter((shipment) => shipment.status === 'Incidencia').length;
  }

  get trackedSteps(): string[] {
    return this.trackedShipment?.movementType === 'branch_transfer'
      ? ['Preparado', 'En tránsito', 'Recibido']
      : ['Preparado', 'En camino', 'En reparto', 'Entregado'];
  }

  get trackedProgressIndex(): number {
    const shipment = this.trackedShipment;
    if (!shipment) return 0;
    if (shipment.movementType === 'branch_transfer') {
      return shipment.status === 'Preparando' ? 0 : shipment.status === 'Recibido' ? 2 : 1;
    }
    return shipment.status === 'Preparando' ? 0
      : shipment.status === 'En tránsito' || shipment.status === 'Incidencia' ? 1
      : shipment.status === 'En reparto' ? 2 : 3;
  }

  ngOnInit(): void {
    this.syncTrackingFromUrl();
    this.reloadShipments();
    window.addEventListener('popstate', this.onPopState);
  }

  ngOnDestroy(): void {
    window.removeEventListener('popstate', this.onPopState);
  }

  reloadShipments(): void {
    this.http.get<Shipment[]>(apiUrl('/api/shipments')).subscribe({
      next: (shipments) => {
        this.shipments = shipments;
        this.apiConnected = true;
        if (!this.shipments.some((shipment) => shipment.id === this.selectedId)) {
          this.selectedId = this.shipments[0]?.id ?? '';
        }
      },
      error: () => {
        this.apiConnected = false;
        this.showToast('No se pudo conectar con FastAPI. Inicia el backend para cargar los despachos.');
      }
    });
  }

  private syncTrackingFromUrl(): void {
    this.trackingId = new URLSearchParams(window.location.search).get('tracking') ?? '';
    this.receiptCodeInput = '';
    this.receiptError = '';
    if (this.trackingId) this.loadTrackedShipment();
    else this.trackedShipment = null;
  }

  private loadTrackedShipment(): void {
    if (!this.trackingId) return;
    this.trackingLoading = true;
    this.trackingNotFound = false;
    this.http.get<TrackingShipment>(apiUrl(`/api/tracking/${encodeURIComponent(this.trackingId)}`)).subscribe({
      next: (shipment) => {
        this.trackedShipment = shipment;
        this.trackingLoading = false;
        this.trackingNotFound = false;
      },
      error: () => {
        this.trackedShipment = null;
        this.trackingLoading = false;
        this.trackingNotFound = true;
      }
    });
  }

  receiptCodeFor(id: string): string {
    return id.replace(/\D/g, '').slice(-4).padStart(4, '0');
  }

  showToast(message: string): void {
    this.toast = message;
    window.setTimeout(() => {
      this.toast = '';
    }, 3200);
  }

  isDone(item: EventItem): boolean {
    return item.done;
  }

  documentShipments(): void {
    document.getElementById('shipments')?.scrollIntoView({ behavior: 'smooth' });
  }

  resetFilters(): void {
    this.activeStatusFilter = 'Todos los estados';
    this.activeMovementFilter = 'Todos';
    this.search = '';
  }

  trackingUrl(id: string): string {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('tracking', id);
    return url.toString();
  }

  openTracking(id: string): void {
    this.selectedId = id;
    window.history.pushState({}, '', this.trackingUrl(id));
    this.trackingId = id;
    this.receiptCodeInput = '';
    this.receiptError = '';
    this.loadTrackedShipment();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToDashboard(): void {
    window.history.pushState({}, '', window.location.pathname);
    this.trackingId = '';
    this.trackedShipment = null;
    this.receiptCodeInput = '';
    this.receiptError = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async copyLink(id: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.trackingUrl(id));
      this.copiedId = id;
      this.showToast('Enlace de demostración copiado');
      window.setTimeout(() => this.copiedId = '', 1800);
    } catch {
      this.showToast('Abre “Ver seguimiento” para copiar el enlace desde el navegador');
    }
  }

  createShipment(): void {
    if (!this.customer.trim() || !this.reference.trim()) return;
    const payload = {
      movementType: this.movementType,
      recipient: this.customer.trim(),
      reference: this.reference.trim(),
      origin: 'Santa Tecla',
      destination: this.destination
    };
    this.http.post<Shipment>(apiUrl('/api/shipments'), payload).subscribe({
      next: (shipment) => {
        this.selectedId = shipment.id;
        this.customer = '';
        this.reference = '';
        this.destination = 'San Salvador';
        this.movementType = 'customer_delivery';
        this.showCreate = false;
        this.reloadShipments();
        this.showToast('Despacho de demostración creado en FastAPI');
      },
      error: () => this.showToast('No se pudo crear el despacho. Revisa el backend y vuelve a intentar.')
    });
  }

  advanceStatus(): void {
    if (!this.selected || this.isTerminal(this.selected)) return;
    this.http.post<Shipment>(apiUrl(`/api/shipments/${encodeURIComponent(this.selected.id)}/advance`), {}).subscribe({
      next: (shipment) => {
        this.reloadShipments();
        this.showToast(shipment.status === 'Entregado' || shipment.status === 'Recibido'
          ? 'Recepción de demostración registrada'
          : `Estado actualizado: ${shipment.status}`);
      },
      error: () => this.showToast('No se pudo actualizar el despacho en FastAPI.')
    });
  }

  reportIncident(): void {
    if (!this.selected || this.isTerminal(this.selected)) return;
    this.http.post<Shipment>(apiUrl(`/api/shipments/${encodeURIComponent(this.selected.id)}/incident`), {}).subscribe({
      next: () => {
        this.reloadShipments();
        this.showToast('Incidencia de demostración registrada');
      },
      error: () => this.showToast('No se pudo registrar la incidencia en FastAPI.')
    });
  }

  confirmTrackedReceipt(): void {
    if (!this.trackedShipment || !this.canConfirmReceipt) return;
    this.receiptError = '';
    this.http.post<TrackingShipment>(apiUrl(`/api/tracking/${encodeURIComponent(this.trackedShipment.id)}/confirm`), {
      receiptCode: this.receiptCodeInput.trim()
    }).subscribe({
      next: (shipment) => {
        this.trackedShipment = shipment;
        this.receiptCodeInput = '';
        this.receiptError = '';
        this.reloadShipments();
        this.showToast('Recepción de demostración confirmada');
      },
      error: (error: { status?: number }) => {
        this.receiptError = error.status === 400
          ? 'Ese código no coincide. Revisa el código de demostración con despacho.'
          : 'No se pudo confirmar la recepción. Inténtalo de nuevo.';
      }
    });
  }

  isTerminal(shipment: Shipment): boolean {
    return shipment.movementType === 'branch_transfer' ? shipment.status === 'Recibido' : shipment.status === 'Entregado';
  }

  advanceActionLabel(shipment: Shipment): string {
    if (shipment.movementType === 'branch_transfer') {
      if (shipment.status === 'Preparando') return 'Marcar en camino';
      if (shipment.status === 'Incidencia') return 'Reanudar traslado';
      return 'Confirmar recepción';
    }
    if (shipment.status === 'Preparando') return 'Marcar en camino';
    if (shipment.status === 'En tránsito') return 'Marcar en reparto';
    if (shipment.status === 'Incidencia') return 'Reanudar entrega';
    return 'Confirmar entrega';
  }

  trackingHeadline(shipment: TrackingShipment): string {
    if (shipment.movementType === 'branch_transfer') {
      if (shipment.status === 'Preparando') return 'El traslado se está preparando.';
      if (shipment.status === 'Recibido') return 'El traslado llegó a la sucursal.';
      if (shipment.status === 'Incidencia') return 'El traslado tiene una actualización pendiente.';
      return 'El traslado va en camino.';
    }
    if (shipment.status === 'Preparando') return 'Tu entrega se está preparando.';
    if (shipment.status === 'En tránsito') return 'Tu entrega va en camino.';
    if (shipment.status === 'En reparto') return 'Tu entrega está cerca.';
    if (shipment.status === 'Entregado') return 'Tu entrega fue entregada.';
    return 'Tu entrega tiene una actualización pendiente.';
  }

  statusClass(status: Status): string {
    return status.toLowerCase().replaceAll(' ', '-');
  }
}
