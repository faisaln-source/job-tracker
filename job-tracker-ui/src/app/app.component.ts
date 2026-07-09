import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe, NgFor, NgClass } from '@angular/common';
import { ToastService, Toast } from './core/services/toast.service';
import { ApplicationsService } from './core/services/applications.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AsyncPipe, NgFor, NgClass],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  toasts$ = this.toastService.toasts$;
  isLive = false;

  navItems = [
    { label: 'Dashboard',     icon: '◈',  route: '/' },
    { label: 'Applications',  icon: '⊞',  route: '/applications' }
  ];

  constructor(
    public toastService: ToastService,
    private appsSvc: ApplicationsService
  ) {}

  ngOnInit(): void {
    // Show live indicator after SSE connects
    setTimeout(() => this.isLive = true, 1200);
  }

  trackToast(_: number, t: Toast) { return t.id; }
  dismiss(id: number) { this.toastService.dismiss(id); }
}
