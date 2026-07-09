import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Application, ApiResponse } from '../models/application.model';

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly API = '/api/applications';
  private _apps$ = new BehaviorSubject<Application[]>([]);
  private _loading$ = new BehaviorSubject<boolean>(false);
  private eventSource: EventSource | null = null;

  /** Exposed observables */
  apps$    = this._apps$.asObservable();
  loading$ = this._loading$.asObservable();

  constructor(private http: HttpClient) {
    this.fetchAll();
    this.connectSSE();
  }

  // ── Data fetching ──────────────────────────────────────────────────────
  fetchAll(): void {
    this._loading$.next(true);
    this.http.get<ApiResponse<Application[]>>(this.API).subscribe({
      next: res => { this._apps$.next(res.data); this._loading$.next(false); },
      error: ()  => this._loading$.next(false)
    });
  }

  getById(id: number): Observable<ApiResponse<Application>> {
    return this.http.get<ApiResponse<Application>>(`${this.API}/${id}`);
  }

  create(payload: Partial<Application>): Observable<ApiResponse<Application>> {
    return this.http.post<ApiResponse<Application>>(this.API, payload).pipe(
      tap(() => this.fetchAll())
    );
  }

  update(id: number, payload: Partial<Application>): Observable<ApiResponse<Application>> {
    return this.http.put<ApiResponse<Application>>(`${this.API}/${id}`, payload).pipe(
      tap(() => this.fetchAll())
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`).pipe(
      tap(() => this.fetchAll())
    );
  }

  // ── SSE – Real-time updates ────────────────────────────────────────────
  private connectSSE(): void {
    if (this.eventSource) return;
    this.eventSource = new EventSource('/api/applications/events');

    this.eventSource.addEventListener('data-changed', () => {
      console.log('[SSE] data-changed – refreshing list');
      this.fetchAll();
    });

    this.eventSource.onerror = () => {
      // Auto-reconnect: browser handles it; log only
      console.warn('[SSE] connection error – browser will reconnect');
    };
  }

  disconnectSSE(): void {
    this.eventSource?.close();
    this.eventSource = null;
  }
}
