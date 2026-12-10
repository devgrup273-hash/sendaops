<script lang="ts">
  import { onMount } from 'svelte';

  type MovementType = 'customer_delivery' | 'branch_transfer';
  type Status = 'Preparando' | 'En tránsito' | 'En reparto' | 'Entregado' | 'Recibido' | 'Incidencia';
  type EventItem = { title: string; detail: string; time: string; done: boolean };
  type Shipment = {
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
  };

  const STORAGE_KEY = 'sendaops-demo-v1';
  const LEGACY_STORAGE_KEY = 'carga-clara-demo-v1';
  const demoShipments: Shipment[] = [
    {
      id: 'CC-1048', movementType: 'customer_delivery', recipient: 'Mercado Verde', reference: 'Pedido MV-208', receiptCode: '4821',
      origin: 'Santa Tecla', destination: 'San Salvador', status: 'En reparto',
      eta: 'Hoy · 2:30–4:00 p. m.', updated: 'hace 8 min',
      events: [
        { title: 'Pedido preparado', detail: 'Centro de despacho · Santa Tecla', time: '8:10 a. m.', done: true },
        { title: 'En camino', detail: 'Salida confirmada por el conductor', time: '9:02 a. m.', done: true },
        { title: 'En reparto', detail: 'Entrega próxima en San Salvador', time: '11:42 a. m.', done: true },
        { title: 'Entrega completada', detail: 'Confirmación de recepción', time: 'Pendiente', done: false }
      ]
    },
    {
      id: 'CC-1042', movementType: 'customer_delivery', recipient: 'Café Monte Alto', reference: 'Pedido CMA-517', receiptCode: '5170',
      origin: 'San Salvador', destination: 'Antiguo Cuscatlán', status: 'En tránsito',
      eta: 'Hoy · 3:00–5:00 p. m.', updated: 'hace 22 min',
      events: [
        { title: 'Pedido preparado', detail: 'Centro de despacho · San Salvador', time: '9:05 a. m.', done: true },
        { title: 'En camino', detail: 'Salida confirmada por el conductor', time: '10:16 a. m.', done: true },
        { title: 'En reparto', detail: 'Próxima parada: Antiguo Cuscatlán', time: 'Pendiente', done: false },
        { title: 'Entrega completada', detail: 'Confirmación de recepción', time: 'Pendiente', done: false }
      ]
    },
    {
      id: 'CC-1036', movementType: 'customer_delivery', recipient: 'Farmacias Vida', reference: 'Pedido FV-092', receiptCode: '4092',
      origin: 'Soyapango', destination: 'San Salvador', status: 'Incidencia',
      eta: 'Actualización pendiente', updated: 'hace 36 min',
      events: [
        { title: 'Pedido preparado', detail: 'Centro de despacho · Soyapango', time: '8:30 a. m.', done: true },
        { title: 'En camino', detail: 'Salida confirmada por el conductor', time: '9:12 a. m.', done: true },
        { title: 'Incidencia reportada', detail: 'Retraso en ruta · nueva hora por confirmar', time: '10:54 a. m.', done: true },
        { title: 'Entrega completada', detail: 'Confirmación de recepción', time: 'Pendiente', done: false }
      ]
    },
    {
      id: 'CC-1029', movementType: 'customer_delivery', recipient: 'Ferretería La 25', reference: 'Pedido FL-341', receiptCode: '0341',
      origin: 'Santa Tecla', destination: 'Antiguo Cuscatlán', status: 'Entregado',
      eta: 'Entregado hoy · 10:18 a. m.', updated: 'hace 1 h',
      events: [
        { title: 'Pedido preparado', detail: 'Centro de despacho · Santa Tecla', time: '7:40 a. m.', done: true },
        { title: 'En camino', detail: 'Salida confirmada por el conductor', time: '8:20 a. m.', done: true },
        { title: 'En reparto', detail: 'Entrega próxima en Antiguo Cuscatlán', time: '9:46 a. m.', done: true },
        { title: 'Entrega completada', detail: 'Recepción confirmada', time: '10:18 a. m.', done: true }
      ]
    },
    {
      id: 'TR-2071', movementType: 'branch_transfer', recipient: 'Sucursal San Miguel', reference: 'Traslado TR-2071', receiptCode: '2071',
      origin: 'Santa Tecla', destination: 'San Miguel', status: 'En tránsito',
      eta: 'Hoy · 3:30–5:00 p. m.', updated: 'hace 12 min',
      events: [
        { title: 'Traslado preparado', detail: 'Mercancía lista en sucursal Santa Tecla', time: '9:15 a. m.', done: true },
        { title: 'En camino a la sucursal', detail: 'Salida registrada en la demostración', time: '10:05 a. m.', done: true },
        { title: 'Recepción en sucursal', detail: 'La sucursal receptora confirmará la llegada', time: 'Pendiente', done: false }
      ]
    }
  ];

  let shipments: Shipment[] = [];
  let activeStatusFilter = 'Todos los estados';
  let activeMovementFilter = 'Todos';
  let search = '';
  let selectedId = 'CC-1048';
  let trackingId = '';
  let receiptCodeInput = '';
  let receiptError = '';
  let showCreate = false;
  let copiedId = '';
  let toast = '';
  let customer = '';
  let reference = '';
  let destination = 'San Salvador';
  let movementType: MovementType = 'customer_delivery';

  $: isTrackingPage = Boolean(trackingId);
  $: trackedShipment = shipments.find((shipment) => shipment.id.toLowerCase() === trackingId.toLowerCase());
  $: canConfirmReceipt = trackedShipment && (
    (trackedShipment.movementType === 'customer_delivery' && trackedShipment.status === 'En reparto')
    || (trackedShipment.movementType === 'branch_transfer' && trackedShipment.status === 'En tránsito')
  );
  $: filteredShipments = shipments.filter((shipment) => {
    const matchesStatus = activeStatusFilter === 'Todos los estados' || shipment.status === activeStatusFilter;
    const matchesMovement = activeMovementFilter === 'Todos'
      || (activeMovementFilter === 'Entregas a clientes' && shipment.movementType === 'customer_delivery')
      || (activeMovementFilter === 'Traslados entre sucursales' && shipment.movementType === 'branch_transfer');
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || `${shipment.recipient} ${shipment.reference} ${shipment.id} ${shipment.destination}`.toLowerCase().includes(term);
    return matchesStatus && matchesMovement && matchesSearch;
  });
  $: selected = filteredShipments.find((shipment) => shipment.id === selectedId) ?? filteredShipments[0];
  $: inMotion = shipments.filter((shipment) => ['En tránsito', 'En reparto'].includes(shipment.status)).length;
  $: incidents = shipments.filter((shipment) => shipment.status === 'Incidencia').length;
  $: trackedSteps = trackedShipment?.movementType === 'branch_transfer'
    ? ['Preparado', 'En tránsito', 'Recibido']
    : ['Preparado', 'En camino', 'En reparto', 'Entregado'];
  $: trackedProgressIndex = !trackedShipment ? 0 : trackedShipment.movementType === 'branch_transfer'
    ? (trackedShipment.status === 'Preparando' ? 0 : trackedShipment.status === 'Recibido' ? 2 : 1)
    : (trackedShipment.status === 'Preparando' ? 0 : trackedShipment.status === 'En tránsito' || trackedShipment.status === 'Incidencia' ? 1 : trackedShipment.status === 'En reparto' ? 2 : 3);

  onMount(() => {
    const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved) {
      try {
        const previousShipments = JSON.parse(saved) as Array<Partial<Shipment> & { customer?: string }>;
        const migratedShipments = previousShipments.map((shipment) => ({
          ...shipment,
          movementType: shipment.movementType ?? 'customer_delivery',
          recipient: shipment.recipient ?? shipment.customer ?? 'Destinatario de ejemplo',
          receiptCode: shipment.receiptCode ?? receiptCodeFor(shipment.id ?? '0000'),
          events: Array.isArray(shipment.events) ? shipment.events : []
        })) as Shipment[];
        const existingIds = new Set(migratedShipments.map((shipment) => shipment.id));
        shipments = [...migratedShipments, ...demoShipments.filter((shipment) => !existingIds.has(shipment.id))];
      } catch {
        shipments = demoShipments;
      }
    } else {
      shipments = demoShipments;
    }
    saveShipments();
    syncTrackingFromUrl();
    window.addEventListener('popstate', syncTrackingFromUrl);
  });

  function syncTrackingFromUrl() {
    trackingId = new URLSearchParams(window.location.search).get('tracking') ?? '';
    receiptCodeInput = '';
    receiptError = '';
  }

  function receiptCodeFor(id: string) {
    return id.replace(/\D/g, '').slice(-4).padStart(4, '0');
  }

  function saveShipments() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shipments));
  }

  function showToast(message: string) {
    toast = message;
    window.setTimeout(() => (toast = ''), 2600);
  }

  function trackingUrl(id: string) {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('tracking', id);
    return url.toString();
  }

  function openTracking(id: string) {
    selectedId = id;
    window.history.pushState({}, '', trackingUrl(id));
    trackingId = id;
    receiptCodeInput = '';
    receiptError = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToDashboard() {
    window.history.pushState({}, '', window.location.pathname);
    trackingId = '';
    receiptCodeInput = '';
    receiptError = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function copyLink(id: string) {
    try {
      await navigator.clipboard.writeText(trackingUrl(id));
      copiedId = id;
      showToast('Enlace de demostración copiado');
      window.setTimeout(() => (copiedId = ''), 1800);
    } catch {
      showToast('Abre “Ver seguimiento” para copiar el enlace desde el navegador');
    }
  }

  function createShipment(event: SubmitEvent) {
    event.preventDefault();
    if (!customer.trim() || !reference.trim()) return;
    const id = `${movementType === 'branch_transfer' ? 'TR' : 'CC'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const isTransfer = movementType === 'branch_transfer';
    const shipment: Shipment = {
      id,
      movementType,
      recipient: customer.trim(),
      reference: reference.trim(),
      receiptCode: String(Math.floor(1000 + Math.random() * 9000)),
      origin: 'Santa Tecla',
      destination,
      status: 'Preparando',
      eta: 'Hora por confirmar',
      updated: 'ahora',
      events: isTransfer ? [
        { title: 'Traslado preparado', detail: 'Pendiente de salida de la sucursal', time: 'Ahora', done: true },
        { title: 'En camino a la sucursal', detail: 'Salida registrada por el equipo', time: 'Pendiente', done: false },
        { title: 'Recepción en sucursal', detail: 'La sucursal receptora confirmará la llegada', time: 'Pendiente', done: false }
      ] : [
        { title: 'Pedido preparado', detail: 'Pendiente de salida del centro de despacho', time: 'Ahora', done: true },
        { title: 'En camino', detail: 'Salida confirmada por el conductor', time: 'Pendiente', done: false },
        { title: 'En reparto', detail: `Entrega próxima en ${destination}`, time: 'Pendiente', done: false },
        { title: 'Entrega completada', detail: 'Confirmación de recepción', time: 'Pendiente', done: false }
      ]
    };
    shipments = [shipment, ...shipments];
    selectedId = id;
    saveShipments();
    customer = '';
    reference = '';
    destination = 'San Salvador';
    movementType = 'customer_delivery';
    showCreate = false;
    showToast('Envío de demostración creado');
  }

  function advanceStatus() {
    if (!selected || isTerminal(selected)) return;
    if (selected.movementType === 'branch_transfer') {
      advanceTransferStatus();
      return;
    }
    const nextStatus: Record<Status, Status> = {
      Preparando: 'En tránsito',
      'En tránsito': 'En reparto',
      'En reparto': 'Entregado',
      Entregado: 'Entregado',
      Recibido: 'Recibido',
      Incidencia: 'En tránsito'
    };
    const next = nextStatus[selected.status];
    const now = new Date().toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' });
    const title = next === 'En tránsito'
      ? selected.status === 'Incidencia' ? 'Entrega reanudada' : 'En camino'
      : next === 'En reparto' ? 'En reparto' : 'Entrega completada';
    const detail = next === 'En tránsito' && selected.status === 'Incidencia'
      ? 'Continuación confirmada por el conductor'
      : next === 'Entregado' ? 'Recepción confirmada en la demostración' : 'Actualización registrada en la demostración';
    const updated = shipments.map((shipment) => {
      if (shipment.id !== selected.id) return shipment;
      return {
        ...shipment,
        status: next,
        updated: 'ahora',
        eta: next === 'Entregado' ? `Entregado hoy · ${now}` : shipment.eta,
        events: [...shipment.events.filter((item) => item.done), { title, detail, time: now, done: true }]
      };
    });
    shipments = updated;
    saveShipments();
    showToast(next === 'Entregado' ? 'Entrega marcada como completada' : `Estado actualizado: ${next}`);
  }

  function advanceTransferStatus() {
    if (!selected) return;
    const next: Status = selected.status === 'Preparando' || selected.status === 'Incidencia' ? 'En tránsito' : 'Recibido';
    const now = new Date().toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' });
    shipments = shipments.map((shipment) => shipment.id === selected.id ? {
      ...shipment,
      status: next,
      updated: 'ahora',
      eta: next === 'Recibido' ? `Recibido hoy · ${now}` : shipment.eta,
      events: [...shipment.events.filter((item) => item.done), {
        title: next === 'Recibido' ? 'Recepción en sucursal' : selected.status === 'Incidencia' ? 'Traslado reanudado' : 'En camino a la sucursal',
        detail: next === 'Recibido' ? 'Llegada confirmada en la demostración' : 'Actualización registrada en la demostración',
        time: now,
        done: true
      }]
    } : shipment);
    saveShipments();
    showToast(next === 'Recibido' ? 'Recepción de demostración registrada' : 'Traslado marcado en camino');
  }

  function isTerminal(shipment: Shipment) {
    return shipment.movementType === 'branch_transfer' ? shipment.status === 'Recibido' : shipment.status === 'Entregado';
  }

  function advanceActionLabel(shipment: Shipment) {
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

  function trackingHeadline(shipment: Shipment) {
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

  function confirmTrackedReceipt(event: SubmitEvent) {
    event.preventDefault();
    if (!trackedShipment || !canConfirmReceipt) return;
    if (receiptCodeInput.trim() !== trackedShipment.receiptCode) {
      receiptError = 'Ese código no coincide. Revisa el código de demostración con despacho.';
      return;
    }
    const now = new Date().toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' });
    const isTransfer = trackedShipment.movementType === 'branch_transfer';
    const completedStatus: Status = isTransfer ? 'Recibido' : 'Entregado';
    shipments = shipments.map((shipment) => shipment.id === trackedShipment.id ? {
      ...shipment,
      status: completedStatus,
      updated: 'ahora',
      eta: `${isTransfer ? 'Recibido' : 'Entregado'} hoy · ${now}`,
      events: [...shipment.events.filter((item) => item.done), {
        title: isTransfer ? 'Recepción confirmada en sucursal' : 'Entrega confirmada por quien recibe',
        detail: 'Código de recepción aceptado en la demostración',
        time: now,
        done: true
      }]
    } : shipment);
    saveShipments();
    receiptCodeInput = '';
    receiptError = '';
    showToast('Recepción de demostración confirmada');
  }

  function reportIncident() {
    if (!selected || isTerminal(selected)) return;
    const now = new Date().toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' });
    shipments = shipments.map((shipment) => shipment.id === selected.id ? {
      ...shipment,
      status: 'Incidencia',
      eta: 'Actualización pendiente',
      updated: 'ahora',
      events: [...shipment.events.filter((item) => item.done), {
        title: shipment.movementType === 'branch_transfer' ? 'Incidencia en traslado' : 'Incidencia reportada',
        detail: 'Novedad en ruta · actualización pendiente',
        time: now,
        done: true
      }]
    } : shipment);
    saveShipments();
    showToast('Incidencia de demostración registrada');
  }

  function statusClass(status: Status) {
    return status.toLowerCase().replaceAll(' ', '-');
  }
</script>

{#if isTrackingPage}
  <main class="tracking-page">
    <header class="tracking-header">
      <button class="brand brand-light" onclick={goToDashboard} aria-label="Volver al panel de demostración">
        <span class="brand-mark"><span></span><span></span><span></span><span></span></span>
        <span>SendaOps</span>
      </button>
      <span class="demo-pill"><span class="demo-dot"></span> Vista de demostración</span>
    </header>

    {#if trackedShipment}
      <section class="tracking-card">
        <div class="tracking-kicker"><span class="demo-dot"></span> {trackedShipment.movementType === 'branch_transfer' ? 'SEGUIMIENTO DE TRASLADO' : 'SEGUIMIENTO DE ENTREGA'}</div>
        <div class="tracking-heading-row">
          <div>
            <h1>{trackingHeadline(trackedShipment)}</h1>
            <p class="muted">Este enlace muestra solo la información necesaria para seguir el despacho.</p>
          </div>
          <div class="tracking-code">{trackedShipment.id}<span>REFERENCIA</span></div>
        </div>

        <div class="delivery-summary">
          <div class="delivery-destination">
            <span class="label">{trackedShipment.movementType === 'branch_transfer' ? 'SUCURSAL RECEPTORA' : 'DESTINO'}</span>
            <strong>{trackedShipment.destination}</strong>
            <span class="muted">Desde {trackedShipment.origin}</span>
          </div>
          <div class="delivery-eta">
            <span class="label">VENTANA ESTIMADA</span>
            <strong>{trackedShipment.eta}</strong>
            <span class="muted">Última actualización: {trackedShipment.updated}</span>
          </div>
        </div>

        <div class="route-progress" aria-label="Progreso del despacho">
          {#each trackedSteps as step, index}
            <div class:complete={index < trackedProgressIndex} class:current={index === trackedProgressIndex}>
              <span class="progress-icon">{index + 1}</span><span>{step}</span>
            </div>
            {#if index < trackedSteps.length - 1}
              <div class="progress-line" class:filled={index < trackedProgressIndex}></div>
            {/if}
          {/each}
        </div>

        {#if trackedShipment.status === 'Incidencia'}
          <div class="tracking-alert"><span class="alert-mark">!</span><div><strong>Hay una actualización pendiente</strong><p>El equipo reportó un retraso. Comparte una nueva hora de entrega cuando esté confirmada.</p></div></div>
        {/if}

        {#if canConfirmReceipt}
          <section class="receipt-confirmation">
            <div class="eyebrow">CONFIRMACIÓN DE DEMOSTRACIÓN</div>
            <h2>{trackedShipment.movementType === 'branch_transfer' ? '¿La sucursal recibió el traslado?' : '¿Ya recibiste tu pedido?'}</h2>
            <p>Escribe el código que te compartió el equipo de despacho para registrar la recepción.</p>
            <form onsubmit={confirmTrackedReceipt}>
              <label for="receipt-code">Código de recepción</label>
              <div class="receipt-form-row">
                <input id="receipt-code" bind:value={receiptCodeInput} inputmode="numeric" autocomplete="one-time-code" maxlength="4" pattern="[0-9]{4}" placeholder="4 dígitos" required />
                <button class="button button-primary" type="submit">{trackedShipment.movementType === 'branch_transfer' ? 'Confirmar recepción' : 'Confirmar entrega'}</button>
              </div>
              {#if receiptError}<p class="receipt-error" role="alert">{receiptError}</p>{/if}
            </form>
            <p class="receipt-demo-note">Solo es una simulación en este navegador. No confirma una recepción en GestionaSV.</p>
          </section>
        {:else if trackedShipment.status === 'Entregado' || trackedShipment.status === 'Recibido'}
          <div class="receipt-success" role="status">Recepción confirmada en la demostración.</div>
        {/if}

        <div class="history-head"><h2>Actualizaciones</h2><span>Más reciente primero</span></div>
        <div class="public-timeline">
          {#each [...trackedShipment.events].reverse().filter((item) => item.done) as item, i}
            <div class="public-event">
              <span class="timeline-pin" class:latest={i === 0}></span>
              <div><strong>{item.title}</strong><p>{item.detail}</p></div>
              <time>{item.time}</time>
            </div>
          {/each}
        </div>

        <div class="privacy-note"><span class="lock-icon">⌑</span><span>Este seguimiento no muestra ubicación en vivo ni datos personales.</span></div>
      </section>
    {:else}
      <section class="tracking-card not-found">
        <span class="not-found-icon">?</span>
        <h1>No encontramos ese seguimiento.</h1>
        <p>Revisa el enlace que te compartieron. Esta demostración solo incluye despachos ficticios.</p>
        <button class="button button-primary" onclick={goToDashboard}>Volver a la demostración</button>
      </section>
    {/if}
    <footer class="tracking-footer">SendaOps <span>·</span> Cada despacho, visible de salida a entrega.</footer>
  </main>
{:else}
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand brand-dark">
        <span class="brand-mark"><span></span><span></span><span></span><span></span></span>
        <span>SendaOps</span>
      </div>
      <div class="workspace-switcher"><span class="workspace-avatar">M</span><span><strong>Mercado Verde</strong><small>Panel de demostración</small></span><span class="chevron">⌄</span></div>
      <div class="nav-label">OPERACIÓN</div>
      <button class="nav-item selected"><span class="nav-icon">◫</span>Resumen</button>
      <button class="nav-item" onclick={() => document.getElementById('shipments')?.scrollIntoView({ behavior: 'smooth' })}><span class="nav-icon">↗</span>Despachos <span class="nav-count">{shipments.length}</span></button>
      <button class="nav-item" onclick={() => showToast('La vista de conductor estará en la siguiente fase')}><span class="nav-icon">♧</span>Conductores</button>
      <div class="sidebar-bottom">
        <div class="help-card"><span class="help-icon">i</span><strong>Demo en progreso</strong><p>Los datos se guardan solo en este navegador.</p></div>
        <div class="profile-row"><div class="profile-avatar">JC</div><div><strong>Equipo de despacho</strong><small>Plan de demostración</small></div><span class="more">···</span></div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div class="breadcrumbs">Operación <span>/</span> <strong>Resumen</strong></div>
        <div class="topbar-actions"><span class="demo-pill"><span class="demo-dot"></span> DATOS DE EJEMPLO</span><button class="icon-button" aria-label="Notificaciones" onclick={() => showToast('No hay notificaciones nuevas')}>♧</button><div class="topbar-avatar">JC</div></div>
      </header>

      <div class="page-content">
        <section class="welcome-row">
          <div><div class="eyebrow">CONTROL DE DISTRIBUCIÓN</div><h1>Despachos en movimiento<span class="title-period">.</span></h1><p>Coordina cada salida y comparte su estado con quien recibe.</p></div>
          <button class="button button-primary" onclick={() => showCreate = true}><span class="plus">＋</span> Nuevo despacho</button>
        </section>

        <section class="metric-grid" aria-label="Resumen de distribución">
          <article class="metric-card"><div class="metric-top"><span>En movimiento</span><span class="metric-icon green-icon">↗</span></div><div class="metric-value">{inMotion}<small> despachos</small></div><div class="metric-foot"><span class="metric-dot green"></span> Entregas y traslados en ruta</div></article>
          <article class="metric-card"><div class="metric-top"><span>Con incidencia</span><span class="metric-icon amber-icon">!</span></div><div class="metric-value">{incidents}<small> despacho{incidents === 1 ? '' : 's'}</small></div><div class="metric-foot"><span class="metric-dot amber"></span> Requiere actualización</div></article>
          <article class="metric-card metric-card-dark"><div class="metric-top"><span>En seguimiento</span><span class="metric-icon cream-icon">⌖</span></div><div class="metric-value">{shipments.length}<small> despachos</small></div><div class="metric-foot"><span class="metric-dot pale"></span> Datos de ejemplo de este navegador</div></article>
        </section>

        <section class="content-grid">
          <div class="shipments-panel" id="shipments">
            <div class="section-heading"><div><div class="eyebrow">VISIBILIDAD DE DISTRIBUCIÓN</div><h2>Despachos recientes</h2></div><button class="text-button" onclick={() => { activeStatusFilter = 'Todos los estados'; activeMovementFilter = 'Todos'; search = ''; }}>Ver todos <span>→</span></button></div>
            <div class="table-toolbar"><div class="filter-groups">
              <div class="filter-tabs" aria-label="Filtrar por tipo de despacho">
                {#each ['Todos', 'Entregas a clientes', 'Traslados entre sucursales'] as filter}
                  <button class:active={activeMovementFilter === filter} aria-pressed={activeMovementFilter === filter} onclick={() => activeMovementFilter = filter}>{filter}</button>
                {/each}
              </div>
              <div class="filter-tabs status-filters" aria-label="Filtrar por estado">
                {#each ['Todos los estados', 'En tránsito', 'En reparto', 'Incidencia'] as filter}
                  <button class:active={activeStatusFilter === filter} aria-pressed={activeStatusFilter === filter} onclick={() => activeStatusFilter = filter}>{filter}</button>
                {/each}
              </div>
            </div><label class="search-box"><span>⌕</span><input bind:value={search} placeholder="Buscar despacho" aria-label="Buscar despacho" /></label></div>

            <div class="shipment-table-wrap">
              <table class="shipment-table">
                <thead><tr><th>QUIÉN RECIBE / REFERENCIA</th><th>DESTINO</th><th>ESTADO</th><th>ACTUALIZACIÓN</th><th></th></tr></thead>
                <tbody>
                  {#each filteredShipments as shipment (shipment.id)}
                    <tr class:row-selected={selected?.id === shipment.id} onclick={() => selectedId = shipment.id} onkeydown={(event) => event.key === 'Enter' && (selectedId = shipment.id)} tabindex="0">
                      <td><div class="customer-cell"><span class="customer-avatar" class:avatar-blue={shipment.id.endsWith('2')} class:avatar-orange={shipment.id.endsWith('6')} class:avatar-violet={shipment.id.endsWith('9')}>{shipment.recipient.slice(0, 1)}</span><span><strong>{shipment.recipient}</strong><small class="movement-type">{shipment.movementType === 'branch_transfer' ? 'Traslado entre sucursales' : 'Entrega a cliente'}</small><small>{shipment.reference} · {shipment.id}</small></span></div></td>
                      <td><span class="destination-cell">{shipment.destination}</span><small class="origin-cell">Desde {shipment.origin}</small></td>
                      <td><span class={`status-pill ${statusClass(shipment.status)}`}><i></i>{shipment.status}</span></td>
                      <td><span class="updated-cell">{shipment.updated}</span></td>
                      <td><button class="row-menu" aria-label={`Ver ${shipment.id}`} onclick={(event) => { event.stopPropagation(); selectedId = shipment.id; }}>···</button></td>
                    </tr>
                  {:else}
                    <tr><td colspan="5" class="empty-cell">No hay despachos que coincidan con esta búsqueda.</td></tr>
                  {/each}
                </tbody>
              </table>
            </div>
            <div class="table-footer"><span>Mostrando {filteredShipments.length} de {shipments.length} despachos de ejemplo</span><span class="table-footer-note"><span class="demo-dot"></span> Sin GPS en tiempo real</span></div>
          </div>

          {#if selected}
            <aside class="detail-panel">
              <div class="detail-top"><div><div class="eyebrow">VISTA RÁPIDA</div><h2>Detalle del despacho</h2></div><button class="detail-more" aria-label="Más opciones">···</button></div>
              <div class="detail-customer"><span class="detail-avatar">{selected.recipient.slice(0, 1)}</span><div><strong>{selected.recipient}</strong><small>{selected.movementType === 'branch_transfer' ? 'Traslado entre sucursales' : 'Entrega a cliente'} · {selected.reference}</small></div></div>
              <div class="detail-id-row"><span>REFERENCIA DE SEGUIMIENTO</span><strong>{selected.id}</strong></div>
              <div class="route-card">
                <div class="route-title"><span class="route-label">RECORRIDO</span><span class="route-badge">Demostración</span></div>
                <div class="route-stops"><div class="route-stop"><span class="route-origin-dot"></span><span><small>ORIGEN</small><strong>{selected.origin}</strong></span></div><div class="route-connector"><span></span></div><div class="route-stop"><span class="route-destination-dot"></span><span><small>{selected.movementType === 'branch_transfer' ? 'SUCURSAL RECEPTORA' : 'DESTINO'}</small><strong>{selected.destination}</strong></span></div></div>
                <div class="route-caption"><span>↗</span> Recorrido ilustrativo · no representa GPS en vivo</div>
              </div>
              <div class="detail-status-row"><span>Estado actual</span><span class={`status-pill ${statusClass(selected.status)}`}><i></i>{selected.status}</span></div>
              <div class="detail-eta"><span>Ventana estimada</span><strong>{selected.eta}</strong></div>
              {#if !isTerminal(selected)}
                <div class="receipt-code-card"><span>CÓDIGO DE RECEPCIÓN · DEMO</span><strong>{selected.receiptCode}</strong><small>Compártelo con quien recibe para simular la confirmación.</small></div>
              {/if}
              <div class="activity-title"><h3>Actividad</h3><span>Actualizado {selected.updated}</span></div>
              <div class="activity-list">
                {#each selected.events.filter((item) => item.done).slice().reverse().slice(0, 3) as item, i}
                  <div class="activity-item"><span class="activity-marker" class:latest={i === 0}></span><div><strong>{item.title}</strong><small>{item.time} · {item.detail}</small></div></div>
                {/each}
              </div>
              <div class="detail-actions"><button class="button button-outline" onclick={() => copyLink(selected.id)}><span class="share-icon">↗</span>{copiedId === selected.id ? 'Enlace copiado' : 'Copiar enlace'}</button><button class="button button-primary" onclick={() => openTracking(selected.id)}>Ver seguimiento <span>→</span></button></div>
              <div class="demo-controls"><div class="demo-controls-heading"><span>ACCIONES DE DEMOSTRACIÓN</span><span class="demo-dot"></span></div><div class="demo-control-buttons"><button onclick={advanceStatus} disabled={isTerminal(selected)}>{advanceActionLabel(selected)}</button><button onclick={reportIncident} disabled={isTerminal(selected)}>Reportar incidencia</button></div></div>
            </aside>
          {/if}
        </section>

        <footer class="app-footer"><span>© 2026 SendaOps · Prototipo de distribución</span><span><a href="mailto:hola@sendaops.demo" onclick={(event) => event.preventDefault()}>Comentarios</a><span>·</span><a href="#privacidad" onclick={(event) => { event.preventDefault(); showToast('Esta demo no transmite datos a un servidor'); }}>Privacidad</a></span></footer>
      </div>
    </main>
  </div>
{/if}

{#if showCreate}
  <div class="modal-backdrop" role="presentation" onclick={(event) => event.target === event.currentTarget && (showCreate = false)}>
    <div class="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title" tabindex="-1">
      <div class="modal-heading"><div><div class="eyebrow">NUEVO REGISTRO</div><h2 id="create-title">Crear un despacho</h2></div><button class="modal-close" aria-label="Cerrar" onclick={() => showCreate = false}>×</button></div>
      <p class="modal-intro">Crea un registro ficticio para probar el seguimiento y la recepción.</p>
      <form onsubmit={createShipment}>
        <label>Tipo de despacho
          <select bind:value={movementType}>
            <option value="customer_delivery">Entrega a cliente</option>
            <option value="branch_transfer">Traslado entre sucursales</option>
          </select>
        </label>
        <label>{movementType === 'branch_transfer' ? 'Sucursal que recibe' : 'Nombre del cliente'}
          <input bind:value={customer} required maxlength="60" placeholder={movementType === 'branch_transfer' ? 'Ej. Sucursal San Miguel' : 'Ej. Tienda Las Palmas'} />
        </label>
        <label>{movementType === 'branch_transfer' ? 'Referencia del traslado' : 'Referencia del pedido'}
          <input bind:value={reference} required maxlength="40" placeholder={movementType === 'branch_transfer' ? 'Ej. Traslado TR-120' : 'Ej. Pedido LP-120'} />
        </label>
        <label>{movementType === 'branch_transfer' ? 'Sucursal de destino' : 'Zona de entrega'}
          <select bind:value={destination}><option>San Salvador</option><option>Santa Tecla</option><option>Antiguo Cuscatlán</option><option>Soyapango</option><option>Santa Ana</option><option>San Miguel</option></select>
        </label>
        <div class="modal-info"><span>i</span><p>La demo no guarda ubicación, teléfono ni dirección exacta.</p></div>
        <div class="modal-actions"><button type="button" class="button button-outline" onclick={() => showCreate = false}>Cancelar</button><button type="submit" class="button button-primary">Crear despacho <span>→</span></button></div>
      </form>
    </div>
  </div>
{/if}

{#if toast}
  <div class="toast" role="status"><span class="toast-check">✓</span>{toast}</div>
{/if}
