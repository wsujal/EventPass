import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `
    <header class="topbar">
      <a routerLink="/" class="brand">🎟️ EventPass</a>
      <nav>
        <a routerLink="/">Create event</a>
        <a routerLink="/register">Register</a>
      </nav>
    </header>
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: .5rem;
      padding: 1rem 1.5rem;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .brand {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.2rem;
      color: var(--text);
      text-decoration: none;
    }
    nav a {
      margin-left: 1.25rem;
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 600;
      font-size: .9rem;
    }
    nav a:hover { color: var(--primary); }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 1.75rem 1rem 3rem;
    }
  `],
})
export class AppComponent {}
