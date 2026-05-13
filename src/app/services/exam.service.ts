import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Exam, ExamCreate } from '../models/exam';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExamService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/exams`;

  list(): Observable<Exam[]> {
    return this.http.get<Exam[]>(this.baseUrl);
  }

  create(payload: ExamCreate): Observable<Exam> {
    return this.http.post<Exam>(this.baseUrl, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
