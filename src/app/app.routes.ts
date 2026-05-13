import { Routes } from '@angular/router';
import { ExamListComponent } from './pages/exam-list/exam-list.component';
import { ExamAddComponent } from './pages/exam-add/exam-add.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'exams' },
  { path: 'exams', component: ExamListComponent, title: 'IT 08-1 - รายการข้อสอบ' },
  { path: 'exams/new', component: ExamAddComponent, title: 'IT 08-2 - เพิ่มข้อสอบ' },
  { path: '**', redirectTo: 'exams' },
];
