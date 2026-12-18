import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';
import { provideRouter } from '@angular/router';

import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';
import { LOCALE_ID, provideAppInitializer, inject } from '@angular/core';

import { AppComponent } from './app/app.component';
import { ConfigService } from './app/core/services/config.service';
import { BrandService } from './app/core/services/brand.service';
import { routes } from './app/app.routes';


registerLocaleData(localeEsAr);

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    ),
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'es-AR' },
    
    provideAppInitializer(() => {
      const configService = inject(ConfigService);
      const brandService = inject(BrandService);
      return Promise.all([configService.loadAppConfig(), brandService.loadBrand()]).then(() => undefined);
    })
  ]
}).catch(console.error);