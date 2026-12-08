import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, EventItem } from './api.service';

@Component({
  selector: 'app-event-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Create an event</h1>
    <p class="subtitle">Fill this in once — attendees register through the link you get at the end.</p>

    <form #form="ngForm" (ngSubmit)="onSubmit()" class="card">
      <label for="name">Event name</label>
      <input id="name" class="event-name-input" name="name" [(ngModel)]="model.name"
             required placeholder="e.g. Tech Fest 2026" />

      <label for="description">Description</label>
      <textarea id="description" name="description" rows="2" [(ngModel)]="model.description"
                placeholder="A line or two about the event (optional)"></textarea>

      <div class="row">
        <div>
          <label for="startDate">Start date</label>
          <input id="startDate" type="date" name="startDate" [(ngModel)]="model.startDate" required />
        </div>
        <div>
          <label for="endDate">End date</label>
          <input id="endDate" type="date" name="endDate" [(ngModel)]="model.endDate" required />
        </div>
      </div>

      <div class="row">
        <div>
          <label for="startTime">Start time</label>
          <input id="startTime" type="time" name="startTime" [(ngModel)]="model.startTime" required />
        </div>
        <div>
          <label for="endTime">End time</label>
          <input id="endTime" type="time" name="endTime" [(ngModel)]="model.endTime" required />
        </div>
      </div>

      <label for="timeZone">Time zone</label>
      <select id="timeZone" name="timeZone" [(ngModel)]="model.timeZone">
        <option *ngFor="let tz of timeZones" [value]="tz">{{ tz }}</option>
      </select>

      <div class="row">
        <div>
          <label for="ticketPrice">Ticket price (₹)</label>
          <input id="ticketPrice" type="number" name="ticketPrice" min="0"
                 [(ngModel)]="model.ticketPrice" />
        </div>
        <div>
          <label for="capacity">Capacity</label>
          <input id="capacity" type="number" name="capacity" min="1" required
                 [(ngModel)]="model.capacity" />
        </div>
      </div>

      <label class="toggle">
        <input type="checkbox" name="requireApproval" [(ngModel)]="model.requireApproval" />
        Require approval before a ticket is confirmed
      </label>

      <button type="submit" class="btn-primary" [disabled]="!form.valid || submitting">
        {{ submitting ? 'Creating…' : 'Create event' }}
      </button>

      <p class="error" *ngIf="errorMsg">{{ errorMsg }}</p>
    </form>

    <div class="card success" *ngIf="createdEvent">
      <h3>Event created 🎉</h3>
      <p class="muted">Share this link — anyone who opens it can register for "{{ createdEvent.name }}".</p>
      <div class="link-box">
        <input readonly [value]="createdEvent.registrationLink" (click)="selectText($event)" />
        <button type="button" (click)="copyLink(createdEvent.registrationLink)">
          {{ copied ? 'Copied!' : 'Copy' }}
        </button>
      </div>
    </div>

    <ng-container *ngIf="events.length">
      <h2 class="section-title">Your events</h2>
      <div class="event-list">
        <div class="event-item" *ngFor="let e of events">
          <div>
            <strong>{{ e.name }}</strong>
            <div class="muted">{{ e.startDate }} · {{ e.registeredCount }}/{{ e.capacity }} registered</div>
          </div>
          <button type="button" (click)="copyLink(e.registrationLink)">Copy link</button>
        </div>
      </div>
    </ng-container>
  `,
})
export class EventCreateComponent implements OnInit {
  model = {
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: '',
    timeZone: 'GMT+0:00',
    ticketPrice: 0,
    requireApproval: false,
    capacity: 100,
  };

  timeZones = [
    'GMT-8:00', 'GMT-5:00', 'GMT+0:00', 'GMT+1:00',
    'GMT+5:30', 'GMT+8:00', 'GMT+9:00', 'GMT+10:00',
  ];

  submitting = false;
  copied = false;
  errorMsg = '';
  createdEvent: EventItem | null = null;
  events: EventItem[] = [];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.api.getEvents().subscribe({ next: (list) => (this.events = list) });
  }

  onSubmit(): void {
    this.submitting = true;
    this.errorMsg = '';
    this.api.createEvent(this.model).subscribe({
      next: (ev) => {
        this.createdEvent = ev;
        this.submitting = false;
        this.loadEvents();
      },
      error: () => {
        this.errorMsg = 'Could not reach the server. Make sure the .NET API is running on port 5080.';
        this.submitting = false;
      },
    });
  }

  copyLink(link: string): void {
    navigator.clipboard.writeText(link).then(() => {
      this.copied = true;
      setTimeout(() => (this.copied = false), 1500);
    });
  }

  selectText(event: Event): void {
    (event.target as HTMLInputElement).select();
  }
}
