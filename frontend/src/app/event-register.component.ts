import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, EventItem } from './api.service';

@Component({
  selector: 'app-event-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Register for an event</h1>
    <p class="subtitle" *ngIf="!lockedEvent">Pick an event and fill in your details.</p>
    <p class="subtitle" *ngIf="lockedEvent">You're registering for <strong>{{ lockedEvent.name }}</strong>.</p>

    <form #form="ngForm" (ngSubmit)="onSubmit()" class="card" *ngIf="!loadError">
      <label for="attendeeName">Full name</label>
      <input id="attendeeName" name="attendeeName" [(ngModel)]="model.attendeeName"
             required placeholder="Your name" />

      <label for="age">Age</label>
      <input id="age" type="number" name="age" min="1" [(ngModel)]="model.age" required />

      <label for="organization">Club / Institution / Company</label>
      <input id="organization" name="organization" [(ngModel)]="model.organization"
             required placeholder="e.g. ABC College" />

      <label for="eventCode">Event</label>
      <select id="eventCode" name="eventCode" [(ngModel)]="selectedCode" [disabled]="!!lockedEvent" required>
        <option value="" disabled>Select an event</option>
        <option *ngFor="let e of events" [value]="e.code">{{ e.name }}</option>
      </select>

      <p class="muted" *ngIf="selectedEvent">
        {{ selectedEvent.ticketPrice > 0 ? ('₹' + selectedEvent.ticketPrice) : 'Free' }} ·
        {{ selectedEvent.registeredCount }}/{{ selectedEvent.capacity }} spots filled ·
        {{ selectedEvent.requireApproval ? 'needs approval' : 'instant confirmation' }}
      </p>

      <button type="submit" class="btn-primary" [disabled]="!form.valid || submitting">
        {{ submitting ? 'Registering…' : 'Register' }}
      </button>

      <p class="error" *ngIf="errorMsg">{{ errorMsg }}</p>
    </form>

    <p class="error" *ngIf="loadError">{{ loadError }}</p>
  `,
})
export class EventRegisterComponent implements OnInit {
  model = { attendeeName: '', age: null as number | null, organization: '' };
  events: EventItem[] = [];
  selectedCode = '';
  lockedEvent: EventItem | null = null;
  submitting = false;
  errorMsg = '';
  loadError = '';

  constructor(private api: ApiService, private route: ActivatedRoute, private router: Router) {}

  get selectedEvent(): EventItem | undefined {
    return this.events.find((e) => e.code === this.selectedCode);
  }

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');

    if (code) {
      // Arrived via a shareable link — lock the event selector to that one event.
      this.api.getEvent(code).subscribe({
        next: (ev) => {
          this.lockedEvent = ev;
          this.events = [ev];
          this.selectedCode = ev.code;
        },
        error: () => (this.loadError = 'This event link is invalid or the event no longer exists.'),
      });
    } else {
      // Generic register page — let the attendee choose from every event.
      this.api.getEvents().subscribe({
        next: (list) => (this.events = list),
        error: () => (this.loadError = 'Could not reach the server. Make sure the .NET API is running.'),
      });
    }
  }

  onSubmit(): void {
    if (!this.selectedCode || this.model.age === null) return;

    this.submitting = true;
    this.errorMsg = '';
    this.api
      .register(this.selectedCode, {
        attendeeName: this.model.attendeeName,
        age: this.model.age,
        organization: this.model.organization,
      })
      .subscribe({
        next: (ticket) => this.router.navigate(['/ticket', ticket.ticketCode]),
        error: (err) => {
          this.errorMsg = err?.error?.message || 'Registration failed. Please try again.';
          this.submitting = false;
        },
      });
  }
}
