import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicRouteStrategy } from '@ionic/angular/standalone';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Provide the RouteReuseStrategy before bootstrapping
const providers = [
  { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
  ...appConfig.providers
];

bootstrapApplication(AppComponent, {
  providers
});
