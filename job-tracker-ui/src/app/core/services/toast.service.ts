import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts$ = new BehaviorSubject<Toast[]>([]);
  toasts$ = this._toasts$.asObservable();
  private counter = 0;

  show(message: string, type: Toast['type'] = 'success'): void {
    const id = ++this.counter;
    const current = this._toasts$.getValue();
    this._toasts$.next([...current, { id, message, type }]);
    setTimeout(() => this.dismiss(id), 3500);
  }

  dismiss(id: number): void {
    this._toasts$.next(this._toasts$.getValue().filter(t => t.id !== id));
  }
}
