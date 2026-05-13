import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ExamService } from '../../services/exam.service';
import { ExamCreate } from '../../models/exam';

@Component({
  selector: 'app-exam-add',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './exam-add.component.html',
  styleUrl: './exam-add.component.css',
})
export class ExamAddComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ExamService);
  private readonly router = inject(Router);

  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.maxLength(150)]],
    question: ['', [Validators.required, Validators.maxLength(2000)]],
    choiceA: ['', [Validators.required, Validators.maxLength(500)]],
    choiceB: ['', [Validators.required, Validators.maxLength(500)]],
    choiceC: ['', [Validators.required, Validators.maxLength(500)]],
    choiceD: ['', [Validators.required, Validators.maxLength(500)]],
    correctAnswer: ['A' as 'A' | 'B' | 'C' | 'D', [Validators.required]],
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    const payload = this.form.getRawValue() as ExamCreate;
    this.service.create(payload).subscribe({
      next: () => this.router.navigate(['/exams']),
      error: (err) => {
        this.error.set('บันทึกไม่สำเร็จ: ' + (err?.error?.title ?? err?.message ?? 'unknown'));
        this.saving.set(false);
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/exams']);
  }
}
