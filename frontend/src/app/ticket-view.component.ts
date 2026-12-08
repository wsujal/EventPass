import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService, TicketItem } from './api.service';

@Component({
  selector: 'app-ticket-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ticket" *ngIf="ticket as t">
      <div class="ticket-top">
        <span class="badge" [class.pending]="t.status === 'Pending'">{{ t.status }}</span>
        <h1>{{ t.event.name }}</h1>
        <p class="muted">{{ t.event.startDate }} · {{ t.event.startTime }} ({{ t.event.timeZone }})</p>
      </div>

      <div class="divider"></div>

      <div class="ticket-body">
        <div class="field"><span>Attendee</span><strong>{{ t.attendeeName }}</strong></div>
        <div class="field"><span>Age</span><strong>{{ t.age }}</strong></div>
        <div class="field"><span>Organization</span><strong>{{ t.organization }}</strong></div>
      </div>

      <div class="divider"></div>

      <div class="ticket-footer">
        <span class="muted">Ticket code</span>
        <div class="ticket-code">{{ t.ticketCode }}</div>
      </div>
    </div>

    <div class="card share" *ngIf="ticket">
      <p class="muted">Save this link — it always shows this ticket.</p>
      <div class="link-box">
        <input readonly [value]="shareLink" (click)="selectText($event)" />
        <button type="button" (click)="copy()">{{ copied ? 'Copied!' : 'Copy' }}</button>
      </div>
    </div>

    <p class="error" *ngIf="errorMsg">{{ errorMsg }}</p>
  `,
  styles: [`
    .ticket {
      position: relative;
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, .07);
    }
    .ticket-top, .ticket-body, .ticket-footer { padding: 1.5rem; }
    .ticket-top { padding-bottom: 1.25rem; }
    .ticket-top h1 { margin-top: .6rem; }

    .divider {
      position: relative;
      border-top: 2px dashed var(--border);
    }
    .divider::before, .divider::after {
      content: '';
      position: absolute;
      top: -12px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--bg);
    }
    .divider::before { left: -12px; }
    .divider::after { right: -12px; }

    .ticket-body { display: flex; flex-direction: column; gap: .85rem; }
    .field { display: flex; justify-content: space-between; align-items: baseline; }
    .field span { color: var(--text-muted); font-size: .85rem; }
    .field strong { font-family: var(--font-display); font-size: 1rem; }

    .ticket-footer { text-align: center; }
    .ticket-code {
      margin-top: .4rem;
      font-family: 'Space Grotesk', monospace;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: .12em;
      color: var(--primary);
    }

    .share { margin-top: 1.5rem; }
  `],
})
export class TicketViewComponent implements OnInit {
  ticket: TicketItem | null = null;
  errorMsg = '';
  shareLink = '';
  copied = false;

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code')!;
    this.shareLink = window.location.href;

    this.api.getTicket(code).subscribe({
      next: (t) => (this.ticket = t),
      error: () => (this.errorMsg = 'Ticket not found. Double-check the link.'),
    });
  }

  copy(): void {
    navigator.clipboard.writeText(this.shareLink).then(() => {
      this.copied = true;
      setTimeout(() => (this.copied = false), 1500);
    });
  }

  selectText(event: Event): void {
    (event.target as HTMLInputElement).select();
  }
}
