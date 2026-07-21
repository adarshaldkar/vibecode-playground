import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="app">
      <header>
        <span class="logo">🅰️</span>
        <h1>Angular Starter</h1>
      </header>
      <main>
        <div class="card">
          <h2>Welcome to your Angular App</h2>
          <p>Count: <strong>{{ count() }}</strong></p>
          <button (click)="increment()" class="btn">Click me!</button>
          <button (click)="reset()" class="btn btn-secondary">Reset</button>
        </div>
        <div class="card">
          <h3>Edit <code>src/app/app.component.ts</code> to start</h3>
          <p>Changes will hot-reload automatically.</p>
        </div>
      </main>
    </div>
  `,
  styles: [`
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .app { font-family: Inter, sans-serif; min-height: 100vh; background: #0f172a; color: #e2e8f0; }
    header { padding: 2rem; display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid #1e293b; }
    .logo { font-size: 2rem; }
    h1 { font-size: 1.5rem; color: #dd0031; }
    main { max-width: 600px; margin: 4rem auto; padding: 0 1rem; display: flex; flex-direction: column; gap: 1.5rem; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 2rem; display: flex; flex-direction: column; gap: 1rem; align-items: center; text-align: center; }
    p strong { color: #dd0031; font-size: 1.5rem; }
    .btn { padding: 0.6rem 1.5rem; border: none; border-radius: 8px; background: #dd0031; color: white; font-size: 1rem; cursor: pointer; margin: 0.25rem; transition: transform 0.1s, opacity 0.2s; }
    .btn:hover { opacity: 0.9; transform: scale(1.03); }
    .btn-secondary { background: #475569; }
    code { background: #0f172a; padding: 0.2em 0.5em; border-radius: 4px; font-size: 0.9em; color: #dd0031; }
  `]
})
export class AppComponent {
  count = signal(0);

  increment() { this.count.update(c => c + 1); }
  reset() { this.count.set(0); }
}
