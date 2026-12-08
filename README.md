# EventPass — a simple event ticketing system

Angular 19 + .NET 8 (Minimal API) + PostgreSQL. Create an event, share the link it
generates, and attendees register straight into a ticket with a unique code.

## How it works

1. **Organiser** fills the form on the home page (name, description, dates/times,
   time zone, price, capacity, approval toggle) and creates the event.
2. The API generates a short unique **event code** and returns a **registration
   link** (`http://localhost:4200/register/<code>`) — copy and share it.
3. **Attendee** opens the link, fills in Name / Age / Club-Institution-Company,
   and registers (the event is pre-selected from the link; the same `/register`
   page also lets someone pick from a dropdown of all events).
4. The API generates a unique **ticket code**, marks the ticket `Confirmed` or
   `Pending` (based on the event's approval setting), and the attendee lands on
   a ticket page they can bookmark or share.

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org) (includes npm)
- [PostgreSQL](https://www.postgresql.org/download/) running locally

## 1. Database

Create an empty database — the app creates the tables itself on first run, no
migrations needed:

```bash
psql -U postgres -c "CREATE DATABASE ticketing_db;"
```

If your PostgreSQL username/password aren't `postgres`/`postgres`, update the
connection string in `backend/TicketingApi/appsettings.json`.

## 2. Backend (runs on http://localhost:5080)

```bash
cd backend/TicketingApi
dotnet restore
dotnet run
```

## 3. Frontend (runs on http://localhost:4200)

```bash
cd frontend
npm install
npm start
```

Open **http://localhost:4200** — start on the "Create event" page.

> Both servers must be running at once. The frontend calls the API at
> `http://localhost:5080/api` (see `src/app/api.service.ts`); the API only
> accepts requests from `http://localhost:4200` (see the CORS policy in
> `Program.cs`). If you change either port, update both places.

## Project structure

```
backend/TicketingApi/
  Program.cs               API startup, CORS, all endpoints (events + tickets)
  Models.cs                Event & Ticket entities + request/response DTOs
  AppDbContext.cs           EF Core DbContext (2 tables, 1 relationship)
  TicketCodeGenerator.cs    Logic that builds event codes & ticket codes
  appsettings.json          PostgreSQL connection string
  Properties/launchSettings.json   Fixes the API to port 5080

frontend/src/app/
  app.config.ts             Routes + providers (HttpClient, Router)
  app.component.ts          Header/nav shell + <router-outlet>
  api.service.ts            All HTTP calls to the API + shared TS types
  event-create.component.ts   Organiser page: create event, see link, event list
  event-register.component.ts Attendee page: Name/Age/Org + event picker
  ticket-view.component.ts    The generated ticket (boarding-pass style)
frontend/src/styles.css     Shared design system (colors, forms, buttons, badges)
```

## How ticket codes are generated

`TicketCodeGenerator.cs` builds codes from a restricted alphabet (no `0/O/1/I`,
so they're easy to read and type):

- **Event code**: 6 random characters, e.g. `7XQKPD`.
- **Ticket code**: `<eventCode>-<4 random chars>-<checksum>`, e.g.
  `7XQKPD-M3RT-Q`. The last character is a checksum (sum of character codes
  mod alphabet length) so an obviously mistyped code is easy to catch. Actual
  uniqueness is enforced by a unique index in the database plus a
  regenerate-on-collision loop in `Program.cs`.

## Notes for the write-up

- No EF Core migrations — the app calls `Database.EnsureCreated()` on startup,
  so the schema is generated straight from the C# models. Simple for a course
  project; if you later need to evolve the schema you'd switch to migrations.
- Capacity is enforced server-side: once `RegisteredCount == Capacity`, further
  registrations are rejected with a 400 response.
- All pages are responsive down to a single mobile column (see the `@media`
  block at the bottom of `styles.css`).
