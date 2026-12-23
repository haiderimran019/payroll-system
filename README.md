# Employee Payroll Management System

[![CI](https://github.com/haiderimran019/payroll-system/actions/workflows/ci.yml/badge.svg)](https://github.com/haiderimran019/payroll-system/actions/workflows/ci.yml)

A Programming Fundamentals lab project (Air University, Semester 1). The core of the system is written in **simple C++** (structs, arrays, loops, functions, file handling). The C++ code keeps all data in CSV files and calculates salaries, tax and deductions. A small C++ web server lets a **React** website use the same functions, and a console version provides a menu-driven backup.

**Live site:** https://payroll-system-zeta-two.vercel.app (the backend needs to be running on Render; see Deployment)

## Features

**Admin**
- Dashboard: active employees, last payroll cost, overtime hours, anomaly flags, cost by department chart
- Employees: search, department filter, sort (name, salary, join date), add, edit, deactivate (soft delete)
- Attendance: enter present / absent / leave / overtime / bonus per month, with a 26-day check
- Run payroll for a month (locked after it runs, so nobody is paid twice)
- Payroll history with totals, printable payslips and CSV export
- Approve / reject leave requests
- Reports: monthly cost comparison, department costs, top 5 overtime earners
- Anomaly flags: big pay jumps, overtime above 60 hours, shared phone numbers, zero/negative pay, wrong day totals

**Employee**
- Own dashboard (latest net pay, this month's attendance, leave balance, recent payslips)
- View and print own payslips
- Request leave and see its status
- View profile and change password

## Extra: Gemini assistant (web app only)

Payslips and the admin dashboard have a small "ask a question" box (for example "How was my tax worked out?"). The page sends the question and the numbers on screen to `frontend/api/assistant.js`, a small Vercel server function, which asks Google Gemini and returns a short answer. The payroll numbers are always calculated by the C++ code; Gemini only explains them.

- Get a free key at https://aistudio.google.com/apikey.
- **Online:** add it on Vercel as the environment variable `GEMINI_API_KEY` (Production), then redeploy.
- **On your computer:** put `GEMINI_API_KEY=your-key` in `frontend/.env.local` (this file is never committed) and run `npm run dev`.
- Optional: `GEMINI_MODEL` picks the model (default `gemini-2.5-flash`).
- The key is only read on the server and never appears in the website code.

## Screenshots

_Add screenshots here: Login, Admin Dashboard, Employees, Run Payroll, Payslip, Employee Dashboard._

## Tech stack

| Part | Technology |
|---|---|
| Core logic | C++17 (structs, arrays, functions, fstream, stringstream) |
| Web API | C++ with `cpp-httplib` and `nlohmann/json` (single header files in `backend/lib/`) |
| Storage | CSV files in `backend/data/` |
| Frontend | React + Vite + Tailwind CSS (plain `useState`, `useEffect`, `fetch`) |
| Hosting | Vercel (frontend) + Render Docker service (backend) |

Only the server files (`server_main.cpp`, `server_admin.cpp`, `server_payroll.cpp`, `server_me.cpp`, `server.h`) use the two libraries. Every other C++ file is plain standard C++.

## Folder structure

```
payroll-system/
├── backend/
│   ├── lib/        httplib.h, json.hpp
│   ├── include/    models.h + one header per module
│   ├── src/        employee, payroll, anomaly, attendance, leave, storage, auth,
│   │               console_main.cpp, console_admin.cpp, server_*.cpp
│   ├── tests/      test_employee, test_payroll, test_attendance, test_storage
│   ├── data/       employees.csv, attendance.csv, payroll.csv, leaves.csv, users.csv
│   ├── build_server.sh / .bat, build_console.sh / .bat, Dockerfile
├── frontend/
│   └── src/        api.js, App.jsx, components/, pages/
├── docs/            CCA-report.md, viva-guide.md, sample-output.txt
└── render.yaml
```

## Run it locally

You need `g++` (C++17) and Node.js 18+.

**1. Backend** (from the `backend` folder):

```bash
cd backend
```

```bash
./build_server.sh
```

```bash
./server
```

The API runs on http://localhost:8080. On Windows run `build_server.bat`, then `server.exe`.

**2. Frontend** (in a second terminal):

```bash
cd frontend
```

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

Open http://localhost:5173.

**Console version** (no browser needed): run `./build_console.sh` then `./payroll_console` from the `backend` folder.

**Tests** (from the `backend` folder):

```bash
g++ -std=c++17 -Iinclude tests/test_payroll.cpp src/payroll.cpp src/anomaly.cpp src/attendance.cpp src/storage.cpp src/employee.cpp -o tests/payroll_test && ./tests/payroll_test
```

```bash
g++ -std=c++17 -Iinclude tests/test_employee.cpp src/employee.cpp -o tests/employee_test && ./tests/employee_test
```

```bash
g++ -std=c++17 -Iinclude tests/test_attendance.cpp src/attendance.cpp src/leave.cpp -o tests/attendance_test && ./tests/attendance_test
```

```bash
g++ -std=c++17 -Iinclude tests/test_storage.cpp src/storage.cpp src/auth.cpp -o tests/storage_test && ./tests/storage_test
```

Note: `test_payroll` runs November payroll in memory only; it does not change the CSV files.

## Demo credentials

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Employee | `emp001` (any `emp0xx` of an active employee) | `pass123` |

Passwords are stored as hashes in `users.csv`, never as plain text.

## Payroll rules (simplified, not official tax law)

| Item | Rule |
|---|---|
| Hourly rate | basic / (26 days × 8 hours) |
| House rent | 45% of basic |
| Medical | 10% of basic |
| Conveyance | PKR 5,000 fixed |
| Overtime | hourly rate × 1.5 × overtime hours |
| Gross | basic + house rent + medical + conveyance + overtime + bonus |
| Absent deduction | (basic / 26) × absent days (approved leave is paid) |
| Provident fund | 5% of basic |
| Tax | gross ≤ 50,000: 0 · up to 100,000: 2.5% above 50,000 · up to 200,000: 1,250 + 12.5% above 100,000 · above: 13,750 + 22.5% above 200,000 |
| Net pay | gross − (absent deduction + provident fund + tax) |

The seed data has payroll for September and October 2026. **November 2026 is not run yet**, so you can click "Run payroll" live in the demo. November has three planted anomalies (64 overtime hours, a large bonus, and a shared phone number).

## Deployment

Vercel cannot run a C++ server, so the project is split in two.

**Backend → Render (free Docker web service)**
1. Sign in at https://render.com with GitHub.
2. Open https://render.com/deploy?repo=https://github.com/haiderimran019/payroll-system and click **Apply**. The `render.yaml` blueprint creates a service called `payroll-system-api` from `backend/Dockerfile`, with `/api/health` as the health check.
3. Check that the URL is `https://payroll-system-api.onrender.com`. If Render gives a different URL, update `VITE_API_URL` on Vercel (step below) and redeploy.
4. Optional: set `FRONTEND_URL` to `https://payroll-system-zeta-two.vercel.app` to allow only the website to call the API.

**Frontend → Vercel**
- Root directory `frontend`, framework Vite, build `npm run build`, output `dist`.
- Environment variable `VITE_API_URL` = the Render backend URL.
- There is no router, so no rewrites are needed.

**Things to know before the demo**
- On the free tier the server **sleeps when idle**. The first request can take about a minute, so open the site a few minutes before the demo.
- **CSV changes reset when the server restarts**, going back to the seed data in this repository. This is fine for a class demo.

## Team

| Name | Role |
|---|---|
| Fahad | Payroll engine: salary rules, tax slabs, anomaly checks |
| Muzammil | Employee management: add/edit/deactivate, search, bubble sort |
| Bilal | Attendance, leave requests and the console menu app |
| Daud | CSV file storage and login (password hashing) |
| Haider | Web API server and React frontend |
