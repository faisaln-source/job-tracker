import { Component, OnInit } from '@angular/core';
import { AsyncPipe, NgFor, NgIf, NgClass, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { combineLatest, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApplicationsService } from '../../core/services/applications.service';
import { ToastService } from '../../core/services/toast.service';
import { Application } from '../../core/models/application.model';
import { AppFormComponent } from '../dialogs/app-form/app-form.component';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, NgClass, TitleCasePipe, FormsModule, AppFormComponent],
  templateUrl: './applications.component.html',
  styleUrls: ['./applications.component.scss']
})
export class ApplicationsComponent implements OnInit {
  loading$ = this.svc.loading$;

  searchTerm$ = new BehaviorSubject<string>('');
  statusFilter$ = new BehaviorSubject<string>('');

  search = '';
  statusFilter = '';

  filteredApps$ = combineLatest([this.svc.apps$, this.searchTerm$, this.statusFilter$]).pipe(
    map(([apps, search, status]) => {
      let result = apps;
      if (status) result = result.filter(a => a.status === status);
      if (search) {
        const q = search.toLowerCase();
        result = result.filter(a =>
          a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
        );
      }
      return result;
    })
  );

  showDialog = false;
  editApp: Application | null = null;

  statuses = ['applied', 'interview', 'offer', 'rejected'];

  constructor(private svc: ApplicationsService, private toast: ToastService) {}

  ngOnInit(): void {}

  onSearchChange(): void { this.searchTerm$.next(this.search); }
  onStatusChange(): void { this.statusFilter$.next(this.statusFilter); }

  openAdd(): void     { this.editApp = null;  this.showDialog = true; }
  openEdit(app: Application): void { this.editApp = app; this.showDialog = true; }
  closeDialog(): void { this.showDialog = false; this.editApp = null; }

  onSave(payload: Partial<Application>): void {
    if (this.editApp) {
      this.svc.update(this.editApp.id, payload).subscribe({
        next: () => { this.toast.show('Application updated successfully!'); this.closeDialog(); },
        error: ()  => this.toast.show('Failed to update application.', 'error')
      });
    } else {
      this.svc.create(payload).subscribe({
        next: () => { this.toast.show('Application added! 🎉', 'success'); this.closeDialog(); },
        error: ()  => this.toast.show('Failed to create application.', 'error')
      });
    }
  }

  onDelete(app: Application): void {
    if (!confirm(`Delete "${app.company} – ${app.role}"?`)) return;
    this.svc.delete(app.id).subscribe({
      next: () => this.toast.show(`Deleted "${app.company}"`, 'info'),
      error: ()  => this.toast.show('Failed to delete.', 'error')
    });
  }

  statusClass(status: string): string { return status; }
  trackApp(_: number, a: Application) { return a.id; }
}
