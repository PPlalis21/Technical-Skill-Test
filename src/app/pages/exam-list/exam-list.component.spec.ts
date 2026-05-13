import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ExamListComponent } from './exam-list.component';
import { ExamService } from '../../services/exam.service';
import { Exam } from '../../models/exam';

function fakeExam(number: number, id: number, subject = 'S'): Exam {
  return {
    number, id, subject, question: 'q', choiceA: 'a', choiceB: 'b',
    choiceC: 'c', choiceD: 'd', correctAnswer: 'A', createdAt: new Date().toISOString(),
  };
}

describe('ExamListComponent', () => {
  let fixture: ComponentFixture<ExamListComponent>;
  let component: ExamListComponent;
  let serviceSpy: jasmine.SpyObj<ExamService>;
  let router: Router;

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ExamService>('ExamService', ['list', 'delete']);
    await TestBed.configureTestingModule({
      imports: [ExamListComponent],
      providers: [
        provideRouter([]),
        { provide: ExamService, useValue: serviceSpy },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
  });

  it('loads exams on init and renders running numbers', () => {
    serviceSpy.list.and.returnValue(of([fakeExam(1, 10, 'A'), fakeExam(2, 20, 'B')]));
    fixture = TestBed.createComponent(ExamListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(serviceSpy.list).toHaveBeenCalled();
    expect(component.exams().length).toBe(2);
    const numberCells = fixture.nativeElement.querySelectorAll('[data-testid="exam-number"]');
    expect(numberCells[0].textContent.trim()).toBe('1');
    expect(numberCells[1].textContent.trim()).toBe('2');
  });

  it('shows empty state when no exams', () => {
    serviceSpy.list.and.returnValue(of([]));
    fixture = TestBed.createComponent(ExamListComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('ยังไม่มีข้อสอบ');
  });

  it('shows error message when list fails', () => {
    serviceSpy.list.and.returnValue(throwError(() => new Error('boom')));
    fixture = TestBed.createComponent(ExamListComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error()).toContain('โหลดข้อมูลไม่สำเร็จ');
  });

  it('navigates to /exams/new when goAdd called', () => {
    serviceSpy.list.and.returnValue(of([]));
    fixture = TestBed.createComponent(ExamListComponent);
    fixture.detectChanges();
    const spy = spyOn(router, 'navigate');
    fixture.componentInstance.goAdd();
    expect(spy).toHaveBeenCalledWith(['/exams/new']);
  });

  it('remove() deletes and re-renumbers (1,2,3 -> delete #2 -> 1,2)', () => {
    const initial = [fakeExam(1, 10, 'A'), fakeExam(2, 20, 'B'), fakeExam(3, 30, 'C')];
    const after = [fakeExam(1, 10, 'A'), fakeExam(2, 30, 'C')];
    serviceSpy.list.and.returnValues(of(initial), of(after));
    serviceSpy.delete.and.returnValue(of(void 0));
    spyOn(window, 'confirm').and.returnValue(true);

    fixture = TestBed.createComponent(ExamListComponent);
    fixture.detectChanges();
    fixture.componentInstance.remove(initial[1]);
    fixture.detectChanges();

    expect(serviceSpy.delete).toHaveBeenCalledWith(20);
    expect(fixture.componentInstance.exams().length).toBe(2);
    expect(fixture.componentInstance.exams()[0].number).toBe(1);
    expect(fixture.componentInstance.exams()[1].number).toBe(2);
    expect(fixture.componentInstance.exams()[1].id).toBe(30);
  });

  it('remove() does not call service when user cancels confirm', () => {
    serviceSpy.list.and.returnValue(of([fakeExam(1, 10)]));
    spyOn(window, 'confirm').and.returnValue(false);

    fixture = TestBed.createComponent(ExamListComponent);
    fixture.detectChanges();
    fixture.componentInstance.remove(fixture.componentInstance.exams()[0]);

    expect(serviceSpy.delete).not.toHaveBeenCalled();
  });
});
