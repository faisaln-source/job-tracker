import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { Application } from '../../../core/models/application.model';

@Component({
  selector: 'app-app-form',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, TitleCasePipe],
  templateUrl: './app-form.component.html',
  styleUrls: ['./app-form.component.scss']
})
export class AppFormComponent implements OnInit {
  @Input()  existingApp: Application | null = null;
  @Output() save   = new EventEmitter<Partial<Application>>();
  @Output() cancel = new EventEmitter<void>();

  company = '';
  role    = '';
  status  = 'applied';

  statuses = ['applied', 'interview', 'offer', 'rejected'];

  get isEdit(): boolean { return !!this.existingApp; }

  ngOnInit(): void {
    if (this.existingApp) {
      this.company = this.existingApp.company;
      this.role    = this.existingApp.role;
      this.status  = this.existingApp.status;
    }
  }

  onSubmit(): void {
    if (!this.company.trim() || !this.role.trim()) return;
    this.save.emit({ company: this.company.trim(), role: this.role.trim(), status: this.status as Application['status'] });
  }

  onBackdropClick(e: MouseEvent): void {
    if ((e.target as HTMLElement).classList.contains('dialog-backdrop')) {
      this.cancel.emit();
    }
  }
}
