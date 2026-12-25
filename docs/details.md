# Payroll Manager: details

The short version is in the [README](../README.md). This page keeps the rules, the folder map and the setup notes.

## Payroll rules

These are simplified rules for a class project. They are not official tax law.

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
| Net pay | gross − (absent deduction + provident fund + tax) |

| Monthly gross (PKR) | Tax |
|---|---|
| Up to 50,000 | 0 |
| 50,001 to 100,000 | 2.5% of the part above 50,000 |
| 100,001 to 200,000 | 1,250 + 12.5% of the part above 100,000 |
| Above 200,000 | 13,750 + 22.5% of the part above 200,000 |

## Warning flags

The program flags an employee when:

- overtime is above 60 hours in a month
- net pay is more than 30% higher than last month
- two active employees share a phone number
- net pay is zero or negative
- present + absent + leave days do not add up to 26

The sample data has 50 employees and payroll for September and October 2026. November 2026 is left unrun on purpose, so you can run it yourself. It has three planted problems: 64 overtime hours, a large bonus and a shared phone number.

## Pages

**Admin:** dashboard, employees (search, filter, sort, add, edit, deactivate), attendance, run payroll, payroll history with CSV export, leave requests, reports, account.

**Employee:** home, payslips (view and print), leave requests, profile and password.

## Tech

| Part | Technology |
|---|---|
| Core logic | C++17: structs, arrays, functions, file reading and writing |
| Web API | C++ with `cpp-httplib` and `nlohmann/json` (both MIT licensed, in `backend/lib/`) |
| Storage | CSV files in `backend/data/` |
| Website | React, Vite and Tailwind CSS |

Only the server files (`server_*.cpp` and `server.h`) use the two libraries. Every other C++ file is plain standard C++.

## Folders

```
payroll-system/
├── backend/
│   ├── include/      models.h and one header per module
│   ├── src/          payroll, anomaly, employee, attendance, leave, storage, auth,
│   │                 console_*.cpp (text menu), server_*.cpp (web API)
│   ├── tests/        four C++ module tests, and test_programs.mjs for the finished programs
│   ├── data/         the five CSV files
│   ├── lib/          httplib.h, json.hpp
│   ├── build_*.sh / .bat, run_tests.sh, Dockerfile
├── frontend/
│   ├── src/          api.js, App.jsx, components/, pages/
│   └── api/          assistant.js (the optional Gemini helper)
├── docs/
└── render.yaml
```

## Tests

`./run_tests.sh` in the `backend` folder builds everything and runs two kinds of test:

- **Module tests** (`tests/test_*.cpp`) check each rule on its own: pay formulas, all four tax bands, dates, search, sorting, CSV files and passwords.
- **Whole program tests** (`tests/test_programs.mjs`) start the real server and the real console app on a temporary copy of the data. They log in, run November payroll, export the CSV, restart the server and check that nothing was lost. Your files in `data/` are not touched.

GitHub runs the same script on every pull request.

## If port 8080 is busy

Pick another port for the server, and tell the website about it:

```bash
PORT=8090 ./server
VITE_API_URL=http://localhost:8090 npm run dev
```

## Optional: Gemini assistant

Payslips and the dashboard have an "ask a question" box, for example "How was my tax worked out?". The page sends the question and the numbers on screen to `frontend/api/assistant.js`, a small server function that asks Google Gemini. The C++ code does all the calculations. Gemini only explains them.

- Get a key at https://aistudio.google.com/apikey.
- On your computer: put `GEMINI_API_KEY=your-key` in `frontend/.env.local` (never committed) and run `npm run dev`.
- On Vercel: add `GEMINI_API_KEY` as an environment variable and redeploy.
- Optional: `GEMINI_MODEL` picks the model (default `gemini-2.5-flash`).

Without a key the box shows "The assistant is not set up yet". Everything else works.

## Putting it online

Vercel cannot run a C++ server, so the project needs two hosts.

**1. Backend on Render (Docker)**

1. Open https://render.com/deploy?repo=https://github.com/haiderimran019/payroll-system and click **Apply**. It reads `render.yaml`.
2. Copy the address Render gives you. It will **not** be `payroll-system-api.onrender.com`: a different app already uses that name.
3. Open `<your address>/api/health`. It must answer `ok`.

**2. Website on Vercel**

1. Root directory `frontend`, framework Vite, build `npm run build`, output `dist`.
2. Set `VITE_API_URL` to the Render address from step 2, then redeploy.
3. Optional: set `FRONTEND_URL` on Render to the website address, so only that site may call the API.

Render's free server sleeps when idle, so the first request can take about a minute. It also has no permanent disk: every restart goes back to the sample data.

## Course documents

- [CCA report](CCA-report.md): the report for the course, with algorithms, flowcharts and test cases. Its test counts are from the day it was written.
- [Viva guide](viva-guide.md): every function explained, by team member.
- [Sample output](sample-output.txt): a full console session.
