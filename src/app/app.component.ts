import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <header class="app-header">
      <h1>ระบบจัดการข้อสอบ</h1>
    </header>
    <main class="app-main">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .app-header {
      background: #1565c0;
      color: white;
      padding: 16px 24px;
    }
    .app-header h1 { margin: 0; font-size: 1.4rem; }
    .app-main { padding: 24px; max-width: 1100px; margin: 0 auto; }
  `]
})
export class AppComponent {
  title = 'ExamManager';
}
