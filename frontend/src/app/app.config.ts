import { ApplicationConfig } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { EventCreateComponent } from './event-create.component';
import { EventRegisterComponent } from './event-register.component';
import { TicketViewComponent } from './ticket-view.component';

// All routes for the app live here since it's small enough to stay in one place.
export const routes: Routes = [
  { path: '', component: EventCreateComponent },        // organiser: create an event
  { path: 'register', component: EventRegisterComponent },       // attendee: pick any event
  { path: 'register/:code', component: EventRegisterComponent }, // attendee: via shared link
  { path: 'ticket/:code', component: TicketViewComponent },      // the generated ticket
  { path: '**', redirectTo: '' },
];

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient()],
};
