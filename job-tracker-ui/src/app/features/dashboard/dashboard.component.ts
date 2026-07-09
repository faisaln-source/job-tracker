import { Component } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { ApplicationsService } from '../../core/services/applications.service';

interface StatCard {
  label: string;
  value: number;
  icon: string;
  color: string;
  filter: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  apps$ = this.svc.apps$;
  loading$ = this.svc.loading$;

  stats$ = this.apps$.pipe(
    map(apps => {
      const count = (s: string) => apps.filter(a => a.status === s).length;
      return [
        { label: 'Total',      value: apps.length,       icon: '◈', color: '#6366f1', filter: '' },
        { label: 'Applied',    value: count('applied'),   icon: '✉', color: '#3b82f6', filter: 'applied' },
        { label: 'Interview',  value: count('interview'), icon: '📅', color: '#f59e0b', filter: 'interview' },
        { label: 'Offers',     value: count('offer'),     icon: '🎉', color: '#10b981', filter: 'offer' },
        { label: 'Rejected',   value: count('rejected'),  icon: '✕', color: '#ef4444', filter: 'rejected' }
      ] as (StatCard & { value: number })[];
    })
  );

  recentApps$ = this.apps$.pipe(
    map(apps => [...apps].reverse().slice(0, 5))
  );

  constructor(private svc: ApplicationsService) {}

  statusClass(status: string): string {
    return status;
  }
}
