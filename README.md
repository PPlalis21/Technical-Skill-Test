# ExamManager — ระบบจัดการข้อสอบ (IT 08-1 / IT 08-2)

ระบบจัดการข้อสอบแบบ multiple choice ตามโจทย์ใน `No8.docx`

- **Backend**: C# (.NET 10) + ASP.NET Core Web API + EF Core + SQLite
- **Frontend**: Angular 18 (standalone components, Signals, Reactive Forms)
- **Unit Tests**: xUnit + FluentAssertions (backend) / Karma + Jasmine (frontend)

## ฟีเจอร์ตามโจทย์

- **หน้า IT 08-1** (`/exams`): แสดงรายการข้อสอบทั้งหมด พร้อม Running Number, ปุ่ม "เพิ่มข้อสอบ" และปุ่ม "ลบ" ต่อแถว
- **หน้า IT 08-2** (`/exams/new`): ฟอร์มกรอกข้อสอบ (วิชา, คำถาม, ตัวเลือก A-D, คำตอบ), ปุ่ม "บันทึก" และ "ยกเลิก"
- **Running Number ใหม่หลังลบ**: เช่น มี 1, 2, 3 → ลบข้อ 2 → ข้อ 3 กลายเป็นข้อ 2 อัตโนมัติ (คำนวณที่ฝั่ง backend ตอน GET รายการ ทุกครั้งจะ assign 1..N ตามลำดับ `CreatedAt`, `Id`)

## โครงสร้างฐานข้อมูล

ตาราง `Exams` ใน SQLite — ไฟล์ `backend/ExamManager.Api/exams.db` (สร้างอัตโนมัติเมื่อรันครั้งแรก)

| คอลัมน์ | ชนิด | หมายเหตุ |
|---|---|---|
| Id | int (PK, autoincrement) | คงที่ตลอด ไม่เปลี่ยน |
| Subject | nvarchar(150) | วิชา |
| Question | nvarchar(2000) | คำถาม |
| ChoiceA..ChoiceD | nvarchar(500) | ตัวเลือก |
| CorrectAnswer | char(1) | A / B / C / D |
| CreatedAt | datetime | ใช้ sort ลำดับการแสดงผล |

**หมายเหตุ:** ไม่เก็บ "หมายเลขข้อ" ใน DB เพื่อหลีกเลี่ยงการ update เป็นวงกว้างหลังลบ — แต่ assign Running Number ตอน return รายการแทน (1..N ตามลำดับ)

## โครงสร้างโปรเจกต์

```
.
├── backend/
│   ├── ExamManager.sln
│   ├── ExamManager.Api/           # ASP.NET Core Web API
│   │   ├── Controllers/ExamsController.cs
│   │   ├── Services/ExamService.cs
│   │   ├── Models/Exam.cs
│   │   ├── Data/AppDbContext.cs
│   │   ├── Dtos/ExamDtos.cs
│   │   └── Program.cs
│   └── ExamManager.Tests/         # xUnit
│       └── ExamServiceTests.cs
├── frontend/                       # Angular 18 app
│   └── src/app/
│       ├── pages/exam-list/        # IT 08-1
│       ├── pages/exam-add/         # IT 08-2
│       ├── services/exam.service.ts
│       └── models/exam.ts
└── README.md
```

## ความต้องการของระบบ

- .NET SDK 10.0+
- Node.js 20.x + npm 10.x
- Angular CLI 18 (`npm i -g @angular/cli@18`)
- Chrome / Chromium (สำหรับรัน Karma test แบบ headless)

## วิธีรัน

### Backend (terminal 1)

```bash
cd backend/ExamManager.Api
dotnet run
```

API จะรันที่ `http://localhost:5075`

Endpoints:
- `GET    /api/exams`          → list ข้อสอบทั้งหมด (พร้อม running number)
- `POST   /api/exams`          → สร้างข้อสอบใหม่
- `DELETE /api/exams/{id}`     → ลบข้อสอบ
- `GET    /openapi/v1.json`    → OpenAPI spec

### Frontend (terminal 2)

```bash
cd frontend
npm install      # ครั้งแรกเท่านั้น
npm start        # หรือ ng serve
```

Frontend จะรันที่ `http://localhost:4200`

## การรัน Unit Tests

### Backend

```bash
cd backend
dotnet test
```

ผลที่คาดหวัง: `Passed!  - Failed: 0, Passed: 8, Skipped: 0, Total: 8`

ครอบคลุม:
- Create / Delete / List
- การ assign running number 1..N ใหม่หลังลบ (ตามโจทย์ "ลบข้อ 2 → ข้อ 3 เป็น 2")
- Trim whitespace + uppercase คำตอบ
- การ order ตาม `CreatedAt`, `Id`

### Frontend

```bash
cd frontend
npm test -- --watch=false --browsers=ChromeHeadless
```

ผลที่คาดหวัง: `TOTAL: 17 SUCCESS`

ครอบคลุม:
- `ExamService` (HTTP GET/POST/DELETE)
- `ExamListComponent` — โหลด list, แสดง running number, empty state, error, ลบแล้ว renumber
- `ExamAddComponent` — form validation, save success/failure, cancel
- `AppComponent` — render header

## Flow ตามโจทย์

1. เปิด `http://localhost:4200` → เข้าหน้า **IT 08-1**
2. กด **"+ เพิ่มข้อสอบ"** → ไปหน้า **IT 08-2**
3. กรอกข้อมูล → กด **"บันทึก"** → กลับมาหน้า IT 08-1 พร้อมเห็นข้อสอบใหม่อยู่ท้ายรายการ
4. ถ้ากด **"ยกเลิก"** → กลับมาหน้า IT 08-1 โดยไม่บันทึก
5. กดปุ่ม **"ลบ"** ในหน้า IT 08-1 → ยืนยัน → ระบบลบข้อสอบ และ **Running Number จะถูก renumber ใหม่อัตโนมัติ**
