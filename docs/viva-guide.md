# Viva Guide

One section per team member: your files, what each function does, how your part connects to the rest, and 8 likely questions with short answers. Read the shared section at the end too, because the examiner may ask anyone how the whole system works.

---

## How a request flows through the system (everyone should know this)

1. The admin clicks a button in the browser, for example **Run payroll**.
2. The React page calls a function in `frontend/src/api.js` (here `runPayroll(month)`).
3. `api.js` uses `fetch` to send an HTTP request to the C++ server, with the login token in the `Authorization` header.
4. The server (`server_payroll.cpp`) checks the token is an admin, then calls **Fahad's** `runPayroll()` function.
5. `runPayroll()` loops over the employee and attendance arrays and adds new payslips to the payslip array.
6. The server calls **Daud's** `savePayslips()` to write the array back to `data/payroll.csv`.
7. The server converts the result to JSON and sends it back.
8. The React page receives the JSON, updates its state, and the table and totals appear on screen.

When the server starts, it loads all 5 CSV files into arrays **once**. After every change it saves only the CSV file that changed.

---

## Fahad: Payroll engine

**Files:** `include/payroll.h`, `src/payroll.cpp`, `include/anomaly.h`, `src/anomaly.cpp`, `tests/test_payroll.cpp`

| Function | What it does |
|---|---|
| `round2` | Rounds money to 2 decimals (multiply by 100, round, divide by 100). |
| `calcHourlyRate` | basic / 208 (26 days × 8 hours). |
| `calcHouseRent`, `calcMedical`, `calcProvidentFund` | 45%, 10% and 5% of basic. |
| `calcOvertimePay` | hourly rate × 1.5 × overtime hours. |
| `calcGross` | Adds basic, allowances, overtime and bonus. |
| `calcAbsentDeduction` | One day's basic (basic / 26) for every absent day. |
| `calcTax` | if / else-if chain over 4 simplified tax slabs. |
| `calculatePayslip` | Calls all the rule functions and fills one `Payslip` struct. |
| `isMonthLocked` | True if any payslip already exists for that month. |
| `findPayslip` | Linear search for one employee's payslip in one month. |
| `runPayroll` | Makes a payslip for every active employee who has attendance; refuses a locked month. |
| `previousMonth` | "2026-01" → "2025-12". |
| `checkAnomalies` | Runs the 5 checks with if-statements and fills a `Flag` array. |

**How it connects:** `server_payroll.cpp` calls my `runPayroll` when the admin clicks Run payroll, and my `checkAnomalies` to show flags on the dashboard and results page. Bilal's console menu calls the same functions.

**Likely questions**
1. *How is tax calculated for a gross of 120,000?* It falls in the 100,001 to 200,000 slab: 1,250 + 12.5% of (120,000 − 100,000) = 1,250 + 2,500 = **3,750**.
2. *Why is approved leave not deducted?* Approved leave is paid leave; only absent days are unpaid, so only `absentDays` is used in the deduction.
3. *Why split the rules into many small functions?* Each function does one job, so it is easy to test, explain and change one rule without breaking others.
4. *What stops payroll from running twice?* `isMonthLocked` checks if any payslip already has that month; if so `runPayroll` returns false with a "locked" error.
5. *Why round to 2 decimals?* Money has paisa only to 2 places; rounding avoids values like 1234.5678 in the CSV and on payslips.
6. *How does the 30% pay jump check work?* I find this month's and last month's payslip for the employee; if `net > oldNet * 1.30` I add a flag.
7. *How do you find two employees with the same phone?* A nested loop compares every pair (i, j) with j > i, so each pair is compared once.
8. *How did you test it?* `test_payroll.cpp` checks each formula with a worked example and recalculates EMP001's October payslip from the seed data to see it matches the saved one.

---

## Muzammil: Employee management

**Files:** `include/employee.h`, `src/employee.cpp`, `tests/test_employee.cpp`

| Function | What it does |
|---|---|
| `toLowerText` | Turns text into small letters so search ignores capitals. |
| `validateEmployee` | Checks name, department, designation, salary > 0, phone, date format. |
| `findEmployeeIndex` | Linear search by ID; returns the index or -1. |
| `nextEmployeeId` | Finds the biggest ID number and adds 1 (EMP050 → EMP051). |
| `addEmployee` | Validates, rejects duplicate IDs, puts the employee in the next free slot and increases `count`. |
| `editEmployee` | Finds the employee and overwrites the details (ID and active status stay the same). |
| `deactivateEmployee` | Soft delete: sets `active = false` and keeps the record. |
| `isActiveUser` | True for admins and active employees, so a deactivated employee cannot log in. |
| `searchByName` | Copies employees whose name contains the search text into a result array. |
| `filterByDepartment` | Copies employees of one department into a result array. |
| `shouldSwap` + `sortEmployees` | Bubble sort by name (A–Z), salary (high → low) or join date (oldest first). |

**How it connects:** the Employees page calls `/api/admin/employees`; `server_admin.cpp` calls my `filterByDepartment`, then `searchByName`, then `sortEmployees`, and sends the result back. Adding an employee calls my `addEmployee`, then Daud's `addUser` makes their login.

**Likely questions**
1. *Why did you use a struct?* One employee has many related fields (ID, name, salary…). A struct keeps them together as one variable, and an array of structs holds all employees.
2. *Why pass `count` by reference in `addEmployee`?* The function must increase the caller's count; with `&` the change is made to the original variable, not a copy.
3. *How does bubble sort work in your code?* It compares each pair of neighbours and swaps them if they are in the wrong order. After each pass the largest item is at the end, so the inner loop gets one shorter each time.
4. *What is the time cost of linear search?* In the worst case it checks every employee once, so it grows with the number of employees (O(n)). For 200 employees that is very fast.
5. *Why soft delete instead of removing the employee?* Old payslips refer to the employee ID; if we removed the record, payroll history would lose the name and department.
6. *What happens if two employees have the same ID?* `addEmployee` searches first and returns an error "already exists", so duplicates never get in.
7. *Why compare names in lower case?* So searching "ali" also finds "Ali Raza".
8. *What happens when the array is full?* `addEmployee` checks `count >= MAX_EMPLOYEES` and returns an error instead of writing past the array.

---

## Bilal: Attendance, leave and console app

**Files:** `include/attendance.h`, `src/attendance.cpp`, `include/leave.h`, `src/leave.cpp`, `include/console.h`, `src/console_main.cpp`, `src/console_admin.cpp`, `tests/test_attendance.cpp`

| Function | What it does |
|---|---|
| `isValidMonth` | Checks "YYYY-MM" format and month 01–12. |
| `validateAttendance` | No negatives, and present + absent + leave must equal 26. |
| `findAttendanceIndex` | Linear search by employee + month. |
| `saveAttendanceRecord` | Updates the record if it exists, otherwise adds it at the end. |
| `latestAttendanceMonth` | Biggest "YYYY-MM" string = newest month. |
| `isLeapYear`, `daysInMonth` | Give February 29 days in a leap year. |
| `isValidDate`, `dayNumber` | Check that a date really exists and turn it into a day count so two dates can be subtracted. |
| `createLeave` | Validates dates and reason, counts days, gives the next ID, status "Pending". |
| `updateLeaveStatus` | Changes a Pending request to Approved or Rejected. |
| `getLeavesForEmployee`, `countPendingLeaves` | Filter by employee / count pending ones. |
| `askInt`, `askDouble` | Keep asking until the user types a valid number in range, so wrong input never breaks the menu. |
| `console_main.cpp` | Login loop and employee menu (`while` + `switch`). |
| `console_admin.cpp` | Admin menu: view, search, add, update, deactivate, sort, attendance, run payroll, payslips, flags, leave. |

**How it connects:** the Attendance page sends one row to `/api/admin/attendance`, and the server calls my `saveAttendanceRecord`. Fahad's `runPayroll` uses my `findAttendanceIndex` to get each employee's month. The leave pages call my `createLeave` and `updateLeaveStatus`.

**Likely questions**
1. *Why must days add up to 26?* The company has 26 working days a month; every day must be either present, absent or leave, otherwise the salary would be wrong.
2. *How does add-or-update work?* I search for the employee and month first. If found (index ≠ -1) I overwrite it, otherwise I add a new record at index `count`.
3. *How do you count the days of a leave?* `dayNumber(to) − dayNumber(from) + 1`, so a one-day leave (same date) counts as 1.
4. *Why use `switch` in the console menu?* The user picks a number and each `case` runs one option; it is clearer than a long if-else chain.
5. *Why a `while` loop around the menu?* The menu keeps showing until the user picks 0 (logout).
6. *Can an approved leave be changed back?* No, `updateLeaveStatus` only changes requests that are still Pending.
7. *Why is "YYYY-MM" compared as text?* Because the format has fixed width with leading zeros, text order is the same as date order, so `>` finds the latest month.
8. *What happens if I type letters in the menu?* `askInt` checks every character with `isdigit`; if it is not a valid number in range it prints "Invalid input" and asks again.
9. *What is the console app for?* It is the main menu-driven program for the CCA. It uses all the same modules as the web version and works without the internet.

---

## Daud: File storage and login

**Files:** `include/storage.h`, `src/storage.cpp`, `include/auth.h`, `src/auth.cpp`, `tests/test_storage.cpp`

| Function | What it does |
|---|---|
| `splitLine` | Uses `stringstream` + `getline(ss, piece, ',')` to cut a CSV line into parts. |
| `cleanText` | Replaces commas/new lines with spaces so text cannot break the CSV columns. |
| `load…` (5 functions) | Open a CSV with `ifstream`, skip the header, split each line and fill the struct array. |
| `save…` (5 functions) | Write the header and one line per record with `ofstream`, money with 2 decimals. |
| `hashPassword` | Adds a salt and runs the djb2 hash loop (`hash = hash * 33 + character`). |
| `findUserIndex` | Linear search by username. |
| `checkLogin` | Hashes the typed password and compares it with the stored hash. |
| `changePassword` | Old password must be correct, new one at least 6 characters. |
| `addUser` | Creates a login for a new employee. |
| `makeToken` | 32 random characters with `rand()` for the session token. |

**How it connects:** `server_main.cpp` calls my `load…` functions once at startup and my `save…` functions after every change. `POST /api/login` calls my `checkLogin` and `makeToken`.

**Likely questions**
1. *What happens if the CSV file is missing?* The `load` function sets `count = 0` and returns false, so the program starts with an empty list instead of crashing.
2. *How does `stringstream` help?* It lets me read a string like a file, so `getline` with a comma can cut one CSV line into columns.
3. *Why store a hash and not the password?* If someone opens `users.csv` they only see numbers, not real passwords.
4. *What is a salt?* Extra fixed text added before hashing, so common passwords do not give well-known hashes.
5. *Is this hash secure?* It is a simple demo hash. Real apps use bcrypt or argon2, which are slow on purpose to stop guessing attacks.
6. *Why not `std::hash`?* `std::hash` can give different results on Windows, Mac and Linux, so `users.csv` made on one computer would not work on the server. A hand-written loop gives the same result everywhere.
7. *What is the session token for?* After login the browser sends the token with every request, so the server knows who is asking without sending the password again.
8. *Why skip the first line when loading?* It is the header row with column names, not data.

---

## Haider: Web API and frontend

**Files:** `include/server.h`, `src/server_main.cpp`, `src/server_admin.cpp`, `src/server_payroll.cpp`, `src/server_me.cpp`, everything in `frontend/`

**Backend:**
- `server_main.cpp`: holds the arrays and the session list (`map<token, Session>`), loads CSVs at startup, sets CORS headers, reads `PORT` and `FRONTEND_URL`, and has the login/logout/change-password routes plus helpers (`sendJson`, `sendError`, `getSession`, `requireAdmin`, `requireEmployee`, and `…ToJson` converters).
- `server_admin.cpp`: dashboard, employees, attendance and leave routes.
- `server_payroll.cpp`: run payroll, payroll register, flags and CSV export.
- `server_me.cpp`: employee self-service routes. They always use the `empId` from the session, never an ID from the browser.
- A `mutex` lock in every route makes sure two requests never change the arrays at the same time.

**Frontend:**
- `api.js`: the only file that talks to the backend; every call goes through `request()`, which adds the token and turns errors into messages.
- `App.jsx`: keeps `user`, `page`, `payslip` and `toast` in state and shows the right page with a `switch` (no router).
- `components/`: Button, Input, Badge, StatCard, Table, Modal/ConfirmDialog, Sidebar, Status (loading/error/card).
- `pages/`: Login, 7 admin pages, 4 employee pages and the shared PayslipView.

**Likely questions**
1. *How does the browser talk to C++?* `fetch` sends an HTTP request with JSON; `cpp-httplib` receives it in C++, and `nlohmann/json` turns the struct data back into JSON.
2. *How do you stop an employee from opening admin pages?* Every admin route calls `requireAdmin`, which sends 403 if the session role is not admin. Hiding the menu is not enough, so the server checks too.
3. *How do you stop an employee seeing another employee's payslip?* `/api/me/…` routes use the `empId` saved in the session at login, so the browser cannot ask for someone else's ID.
4. *What is CORS?* The website and API are on different addresses, so the browser asks permission first (an OPTIONS request); the server answers with `Access-Control-Allow-*` headers.
5. *Why `useState` and `useEffect`?* `useState` stores data that changes the screen; `useEffect` loads data from the API when a page opens or a filter changes.
6. *Why no router?* A single `page` variable and a `switch` is simpler and enough for 12 pages.
7. *How is the payslip printed?* The button calls `window.print()`; a print stylesheet hides the sidebar and buttons (`.no-print`).
9. *What does Gemini do in your project?* It is an extra in the web app only. `api/assistant.js` sends the question and the payslip numbers to Gemini, which explains them in simple words. All calculations are done by our C++ functions; the key stays on the server.
8. *Why is the data lost when Render restarts?* The free server has no permanent disk, so it starts again from the seed CSVs in the repository. A real system would use a database.
