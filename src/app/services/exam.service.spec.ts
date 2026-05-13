import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ExamService } from './exam.service';
import { Exam, ExamCreate } from '../models/exam';
import { environment } from '../../environments/environment';

describe('ExamService', () => {
  let service: ExamService;
  let http: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/api/exams`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ExamService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ExamService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list() GETs from /api/exams', () => {
    const mockData: Exam[] = [{
      number: 1, id: 10, subject: 'Math', question: 'q', choiceA: 'a', choiceB: 'b',
      choiceC: 'c', choiceD: 'd', correctAnswer: 'A', createdAt: new Date().toISOString(),
    }];
    let received: Exam[] | undefined;
    service.list().subscribe((r) => (received = r));
    const req = http.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
    expect(received).toEqual(mockData);
  });

  it('create() POSTs payload', () => {
    const payload: ExamCreate = {
      subject: 'Sci', question: 'q', choiceA: 'a', choiceB: 'b', choiceC: 'c', choiceD: 'd', correctAnswer: 'C',
    };
    service.create(payload).subscribe();
    const req = http.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({});
  });

  it('delete() DELETEs by id', () => {
    service.delete(42).subscribe();
    const req = http.expectOne(`${baseUrl}/42`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
