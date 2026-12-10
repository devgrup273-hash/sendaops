import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';

declare global {
  interface Window {
    sendaopsApiUrl?: string;
  }
}

async function bootstrap(): Promise<void> {
  try {
    const response = await fetch('/config.json', { cache: 'no-store' });
    if (response.ok) {
      const config = await response.json() as { apiBaseUrl?: string };
      window.sendaopsApiUrl = config.apiBaseUrl?.replace(/\/$/, '');
    }
  } catch {
    // En desarrollo, las llamadas relativas /api usan el proxy de Angular.
  }

  await bootstrapApplication(AppComponent, {
    providers: [provideHttpClient()]
  });
}

void bootstrap().catch((error: unknown) => console.error(error));
