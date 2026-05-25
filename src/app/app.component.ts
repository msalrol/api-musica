import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MatButtonModule, MatIconModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  darkMode = signal(this.readTheme());

  ngOnInit(): void {
    document.body.classList.toggle('dark-theme', this.darkMode());
  }

  toggleTheme(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    document.body.classList.toggle('dark-theme', next);
    localStorage.setItem('modo', next ? 'dark' : 'light');
  }

  private readTheme(): boolean {
    const stored = localStorage.getItem('modo');
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return true;
  }
}
