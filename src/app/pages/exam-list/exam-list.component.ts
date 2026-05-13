import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ExamService } from '../../services/exam.service';
import { Exam } from '../../models/exam';

@Component({
  selector: 'app-exam-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './exam-list.component.html',
  styleUrl: './exam-list.component.css',
})
export class ExamListComponent implements OnInit {
  private readonly service = inject(ExamService);
  private readonly router = inject(Router);

  readonly exams = signal<Exam[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.list().subscribe({
      next: (data) => {
        this.exams.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('โหลดข้อมูลไม่สำเร็จ: ' + (err?.message ?? 'unknown'));
        this.loading.set(false);
      },
    });
  }

  goAdd(): void {
    this.router.navigate(['/exams/new']);
  }

  remove(exam: Exam): void {
    if (!confirm(`ลบข้อสอบข้อที่ ${exam.number} (${exam.subject}) ?`)) return;
    this.service.delete(exam.id).subscribe({
      next: () => this.reload(),
      error: (err) => this.error.set('ลบไม่สำเร็จ: ' + (err?.message ?? 'unknown')),
    });
  }
}
