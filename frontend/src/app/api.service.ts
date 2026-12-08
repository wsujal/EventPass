import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// ----- Shapes returned by / sent to the backend -----

export interface EventItem {
  code: string;
  name: string;
  description?: string;
  startDate: string;   // 'YYYY-MM-DD'
  endDate: string;
  startTime: string;   // 'HH:mm'
  endTime: string;
  timeZone: string;    // e.g. 'GMT+5:30'
  ticketPrice: number;
  requireApproval: boolean;
  capacity: number;
  registeredCount: number;
  registrationLink: string;
}

export interface CreateEventPayload {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  ticketPrice: number;
  requireApproval: boolean;
  capacity: number;
}

export interface RegisterPayload {
  attendeeName: string;
  age: number;
  organization: string;
}

export interface TicketItem {
  ticketCode: string;
  attendeeName: string;
  age: number;
  organization: string;
  status: 'Confirmed' | 'Pending';
  registeredAt: string;
  event: EventItem;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  // .NET API base URL — matches Properties/launchSettings.json on the backend.
  private readonly baseUrl = 'https://eventpass-sqy2.onrender.com/api';

  constructor(private http: HttpClient) {}

  getEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(`${this.baseUrl}/events`);
  }

  getEvent(code: string): Observable<EventItem> {
    return this.http.get<EventItem>(`${this.baseUrl}/events/${code}`);
  }

  createEvent(payload: CreateEventPayload): Observable<EventItem> {
    return this.http.post<EventItem>(`${this.baseUrl}/events`, payload);
  }

  register(code: string, payload: RegisterPayload): Observable<TicketItem> {
    return this.http.post<TicketItem>(`${this.baseUrl}/events/${code}/register`, payload);
  }

  getTicket(ticketCode: string): Observable<TicketItem> {
    return this.http.get<TicketItem>(`${this.baseUrl}/tickets/${ticketCode}`);
  }
}
