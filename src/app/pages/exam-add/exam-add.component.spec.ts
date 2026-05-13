import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ExamAddComponent } from './exam-add.component';
import { ExamService } from '../../services/exam.service';

describe('ExamAddComponent', () => {
  let fixture: ComponentFixture<ExamAddComponent>;
  let serviceSpy: jasmine.SpyObj<ExamService>;
  let router: Router;

  const validForm = {
    subject: 'Math',
    question: '1 + 1 = ?',
    choiceA: '1',
    choiceB: '2',
    choiceC: '3',
    choiceD: '4',
    correctAnswer: 'B' as const,
  };

  beforeEach(async () => {
    serviceSpy = jasmine.createSpyObj<ExamService>('ExamService', ['create']);
    await TestBed.configureTestingModule({
      imports: [ExamAddComponent],
      providers: [
        provideRouter([]),
        { provide: ExamService, useValue: serviceSpy },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ExamAddComponent);
    fixture.detectChanges();
  });

  it('form is initially invalid (required fields empty)', () => {
    expect(fixture.componentInstance.form.invalid).toBeTrue();
  });

  it('form becomes valid with all required fields filled', () => {
    fixture.componentInstance.form.setValue(validForm);
    expect(fixture.componentInstance.form.valid).toBeTrue();
  });

  it('save() does not call service when form is invalid', () => {
    fixture.componentInstance.save();
    expect(serviceSpy.create).not.toHaveBeenCalled();
  });

  it('save() posts payload and navigates to /exams on success', () => {
    serviceSpy.create.and.returnValue(of({} as any));
    const navSpy = spyOn(router, 'navigate');
    fixture.componentInstance.form.setValue(validForm);

    fixture.componentInstance.save();

    expect(serviceSpy.create).toHaveBeenCalledWith(validForm);
    expect(navSpy).toHaveBeenCalledWith(['/exams']);
  });

  it('save() sets error message on failure', () => {
    serviceSpy.create.and.returnValue(throwError(() => new Error('500')));
    fixture.componentInstance.form.setValue(validForm);

    fixture.componentInstance.save();

    expect(fixture.componentInstance.error()).toContain('บันทึกไม่สำเร็จ');
    expect(fixture.componentInstance.saving()).toBeFalse();
  });

  it('cancel() navigates back to /exams without saving', () => {
    const navSpy = spyOn(router, 'navigate');
    fixture.componentInstance.cancel();
    expect(navSpy).toHaveBeenCalledWith(['/exams']);
    expect(serviceSpy.create).not.toHaveBeenCalled();
  });
});
