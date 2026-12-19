import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function flushDashboardInit(workspaceId: string): void {
    const shipmentsReq = httpMock.expectOne('/api/shipments');
    expect(shipmentsReq.request.headers.get('X-Workspace-Id')).toBe(workspaceId);
    shipmentsReq.flush([]);
    httpMock.match('/api/map/data').forEach((req) =>
      req.flush({ shipments: [], cities: [], center: { lat: 13.6929, lng: -89.2182 }, zoom: 10 }),
    );
  }

  it('defaults to English, creates isolated workspace ID, and loads initial dispatches', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    flushDashboardInit(component.workspaceId);

    expect(component.apiConnected).toBe(true);
    expect(component.lang).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(component.workspaceId).toMatch(/^ws-/);
    expect(component.copy.aiDispatchButton).toBe('Run AI Dispatch');
    expect((fixture.nativeElement as HTMLElement).querySelector('.demo-pill')?.textContent).toContain('LIVE DEMO API');
  });

  it('propagates workspace query parameter in QR and public tracking URLs', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    flushDashboardInit(component.workspaceId);

    const qrUrl = component.qrImageUrl('SD-4099');
    const trackUrl = component.trackingUrl('SD-4099');

    expect(trackUrl).toContain('tracking=SD-4099');
    expect(trackUrl).toContain(`ws=${component.workspaceId}`);
    expect(qrUrl).toContain(`/api/tracking/SD-4099/qr.svg?ws=${component.workspaceId}`);
  });

  it('isolates public tracking workspace when opened via shared ?tracking=&ws= link', () => {
    window.history.replaceState({}, '', '/?tracking=TR-2071&ws=shared-ws-99');

    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/tracking/TR-2071?ws=shared-ws-99');
    expect(req.request.headers.get('X-Workspace-Id')).toBe('shared-ws-99');
    req.flush({
      id: 'TR-2071',
      movementType: 'branch_transfer',
      recipient: 'San Miguel Branch',
      reference: 'Transfer TR-2071',
      origin: 'Santa Tecla',
      destination: 'San Miguel',
      status: 'In Transit',
      eta: 'Today · 3:30–5:00 PM',
      updated: '12m ago',
      events: [],
    });

    expect(component.isTrackingPage).toBe(true);
    expect(component.trackedShipment?.recipient).toBe('San Miguel Branch');
  });

  it('switches language to Spanish and closes modals on Escape', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    flushDashboardInit(component.workspaceId);

    component.toggleLanguage();
    expect(component.lang).toBe('es');
    expect(document.documentElement.lang).toBe('es');

    component.showCreate = true;
    component.showArchitecture = true;
    component.onEscapeKey();
    expect(component.showCreate).toBe(false);
    expect(component.showArchitecture).toBe(false);
  });
});
