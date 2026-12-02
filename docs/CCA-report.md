# Employee Payroll Management System

**Complex Computing Activity (CCA): Programming Fundamentals**
Department of Computer Science, BS Data Science, Air University · Fall 2026
Instructor: Hafiza Zarafshan Mukhtiar

| Group | Members |
|---|---|
| G3 | Haider (Group Leader), Fahad, Muzammil, Bilal, Daud |

---

## 1. Problem description

Small and medium companies often calculate salaries by hand or in spreadsheets. This is slow and leads to mistakes: allowances are forgotten, absent days are not deducted, tax is calculated wrongly, and an employee can even be paid twice for the same month.

Our task was to build a **menu-driven C++ application** that stores employee records and calculates monthly salaries from defined components (basic salary, allowances, overtime, bonus, deductions and tax), and then displays the payroll information.

## 2. Objectives

1. Store and manage employee records: add, view, search, update and deactivate employees.
2. Record monthly attendance (present, absent and leave days, overtime, bonus).
3. Calculate each employee's salary using clear, fixed rules.
4. Prevent mistakes: validate every input, check the 26-day rule, and lock a month after payroll runs.
5. Display payslips and a monthly payroll register with totals.
6. Save all data in files so nothing is lost when the program closes.
7. Show programming fundamentals clearly: structs, arrays, functions, loops, conditionals, file handling, searching and sorting.

## 3. Users of the system

| User | What they can do |
|---|---|
| **Admin** (HR / accounts) | Manage employees, enter attendance, run payroll, view payslips and the payroll register, see anomaly flags, approve or reject leave |
| **Employee** | View their own payslips, request leave and see its status, change their password |

## 4. Functional requirements

| # | Requirement |
|---|---|
| FR1 | The user must log in with a username and password; the menu depends on the role (admin or employee). |
| FR2 | Admin can add an employee (ID is generated automatically, e.g. EMP051). |
| FR3 | Admin can view all employees in a table. |
| FR4 | Admin can search employees by ID or by part of a name (not case sensitive). |
| FR5 | Admin can update an employee's details. |
| FR6 | Admin can deactivate an employee (soft delete: the history is kept). |
| FR7 | Admin can sort employees by name, salary (high to low) or join date. |
| FR8 | Admin can enter or update attendance; present + absent + leave must equal 26 days. |
| FR9 | Admin can run payroll for a month; the month is then locked. |
| FR10 | Admin can view one payslip and the payroll register (with totals) for a month. |
| FR11 | The system flags anomalies (overtime > 60 h, pay jump > 30%, shared phone, zero/negative pay, wrong day total). |
| FR12 | Employees can request leave; admin can approve or reject it. |
| FR13 | Every number entered is validated; invalid menu choices and missing records show clear messages. |
| FR14 | All data is saved to CSV files and loaded again when the program starts. |

## 5. Salary components (the defined rules)

| Component | Formula |
|---|---|
| Hourly rate | basic ÷ (26 days × 8 hours) |
| House rent | 45% of basic |
| Medical | 10% of basic |
| Conveyance | PKR 5,000 (fixed) |
| Overtime pay | hourly rate × 1.5 × overtime hours |
| Bonus | entered by the admin each month |
| **Gross pay** | basic + house rent + medical + conveyance + overtime + bonus |
| Absent deduction | (basic ÷ 26) × absent days (approved leave is paid) |
| Provident fund | 5% of basic |
| Tax (simplified slabs) | ≤ 50,000: 0 · 50,001–100,000: 2.5% of the amount above 50,000 · 100,001–200,000: 1,250 + 12.5% above 100,000 · above 200,000: 13,750 + 22.5% above 200,000 |
| **Net pay** | gross − (absent deduction + provident fund + tax) |

**Worked example** (basic 52,000, 10 overtime hours, 1 absent day):
gross = 52,000 + 23,400 + 5,200 + 5,000 + 3,750 = **89,350**; tax = 2.5% × 39,350 = 983.75; deductions = 2,000 + 2,600 + 983.75 = 5,583.75; **net = 83,766.25**.

## 6. Program design

### 6.1 Data design

All shared structs are in `models.h`. Each kind of record is kept in a **fixed-size array of structs with a count variable**, and is saved in its own CSV file.

| Struct | Main fields | Array size | File |
|---|---|---|---|
| `Employee` | id, name, department, designation, basicSalary, phone, joinDate, active | 200 | employees.csv |
| `Attendance` | empId, month, presentDays, absentDays, leaveDays, overtimeHours, bonus | 2000 | attendance.csv |
| `Payslip` | empId, month, all earnings, all deductions, netPay | 2000 | payroll.csv |
| `LeaveRequest` | id, empId, fromDate, toDate, days, reason, status | 500 | leaves.csv |
| `User` | username, passwordHash, role, empId | 250 | users.csv |
| `Flag` | empId, message | 300 | (not saved) |

### 6.2 Modules (one per team member)

| Module | Files | Owner |
|---|---|---|
| Payroll engine and anomaly checks | payroll.cpp, anomaly.cpp | Fahad |
| Employee management | employee.cpp | Muzammil |
| Attendance, leave and console menus | attendance.cpp, leave.cpp, console_main.cpp, console_admin.cpp | Bilal |
| File storage and login | storage.cpp, auth.cpp | Daud |
| Web server and web interface (extra) | server_*.cpp, frontend/ | Haider |

### 6.3 Main menu options

```
=============== ADMIN MENU ===============
 1. View all employees      7. View payroll register
 2. Search employee         8. View one payslip
 3. Add employee            9. Anomaly flags
 4. Update employee        10. Leave requests
 5. Deactivate employee    11. Sort employees
 6. Enter attendance        12. Run payroll
 0. Logout

=== EMPLOYEE MENU ===
1. My payslips   2. Request leave   3. My leave requests   4. Change password   0. Logout
```

## 7. Algorithms

**A1: Main program**
1. Load all five CSV files into arrays.
2. Repeat:
   1. Ask for a username (stop if it is "quit") and a password.
   2. Hash the password and compare it with the stored hash. If it is wrong, show "Wrong username or password" and go back to step 2.
   3. If the role is admin, show the admin menu; otherwise show the employee menu.
3. Print "Goodbye" and end.

**A2: Menu loop (admin and employee)**
1. Set choice = −1.
2. While choice ≠ 0: show the menu, read the choice with `askInt` (it repeats until a valid number in range is typed), then use `switch` to run the chosen function.
3. Return to the login screen.

**A3: Validated number input (`askInt`)**
1. Repeat: read a line of text.
2. If every character is a digit and the value is between min and max, return the value.
3. Otherwise print "Invalid input…" and repeat.

**A4: Calculate tax (`calcTax`)**
1. If gross ≤ 50,000, tax = 0.
2. Else if gross ≤ 100,000, tax = (gross − 50,000) × 0.025.
3. Else if gross ≤ 200,000, tax = 1,250 + (gross − 100,000) × 0.125.
4. Else tax = 13,750 + (gross − 200,000) × 0.225.
5. Round to 2 decimals and return.

**A5: Run payroll (`runPayroll`)**
1. If the month format is wrong, return an error.
2. If any payslip already has this month, return "month is locked".
3. For each employee: skip them if inactive; find their attendance for the month (linear search) and skip if there is none; otherwise calculate the payslip, add it to the array and count it.
4. If the count is 0, return an error; otherwise save payroll.csv and show "created for N employees".

**A6: Linear search (`findEmployeeIndex`)**
For i = 0 to count − 1: if list[i].id equals the ID, return i. After the loop, return −1 (not found).

**A7: Bubble sort (`sortEmployees`)**
For pass = 0 to count − 2, and for i = 0 to count − 2 − pass: if `shouldSwap(list[i], list[i+1])`, swap them using a temporary struct.

**A8: Save attendance (`saveAttendanceRecord`)**
1. Check there are no negative values and present + absent + leave = 26; otherwise return an error.
2. Search for the same employee and month. If found, overwrite it; otherwise add it at index `count` and increase `count`.

## 8. Flowcharts

These are written in Mermaid, which GitHub draws automatically.

**Overall program**

```mermaid
flowchart TD
    A([Start]) --> B[Load CSV files into arrays]
    B --> C[/Enter username/]
    C --> D{username = quit?}
    D -- Yes --> Z([End])
    D -- No --> E[/Enter password/]
    E --> F{Hash matches?}
    F -- No --> G[Show 'Wrong username or password'] --> C
    F -- Yes --> H{Role?}
    H -- admin --> I[Admin menu loop]
    H -- employee --> J[Employee menu loop]
    I --> C
    J --> C
```

**Menu loop with input validation**

```mermaid
flowchart TD
    A([Show menu]) --> B[/Read choice/]
    B --> C{Is it a number<br/>in range?}
    C -- No --> D[Show 'Invalid input'] --> B
    C -- Yes --> E{choice = 0?}
    E -- Yes --> F([Logout])
    E -- No --> G[switch: run chosen option] --> A
```

**Run payroll**

```mermaid
flowchart TD
    A([Run payroll for month]) --> B{Month valid?}
    B -- No --> X[Show error] --> Z([Back to menu])
    B -- Yes --> C{Month already locked?}
    C -- Yes --> Y[Show 'month is locked'] --> Z
    C -- No --> D[i = 0]
    D --> E{i < employee count?}
    E -- No --> K{created > 0?}
    K -- No --> W[Show 'no attendance'] --> Z
    K -- Yes --> L[Save payroll.csv<br/>Show 'created for N'] --> Z
    E -- Yes --> F{Employee active and<br/>has attendance?}
    F -- No --> J[i = i + 1] --> E
    F -- Yes --> G[Calculate allowances, overtime,<br/>gross, deductions, tax, net]
    G --> H[Add payslip to array<br/>created = created + 1] --> J
```

**Tax calculation**

```mermaid
flowchart TD
    A([gross]) --> B{gross <= 50,000?}
    B -- Yes --> T0[tax = 0]
    B -- No --> C{gross <= 100,000?}
    C -- Yes --> T1["tax = (gross − 50,000) × 2.5%"]
    C -- No --> D{gross <= 200,000?}
    D -- Yes --> T2["tax = 1,250 + (gross − 100,000) × 12.5%"]
    D -- No --> T3["tax = 13,750 + (gross − 200,000) × 22.5%"]
    T0 --> R([round to 2 decimals])
    T1 --> R
    T2 --> R
    T3 --> R
```

## 9. Implementation: programming concepts used

| Concept | Where it is used |
|---|---|
| Variables, data types, operators | money as `double`, days as `int`, text as `string`; arithmetic in every pay rule |
| Input / output | `getline`, `cout` with `setw` and `setprecision` for neat tables and payslips |
| Conditionals | tax slabs (`if / else if`), validation checks, anomaly checks |
| `switch` | admin and employee menus |
| Loops | menu `while` loops, `for` loops over arrays, input retry loops |
| Functions | one function per rule or task (about 60 functions); pass-by-reference for `count` and `error` |
| Structs | `Employee`, `Attendance`, `Payslip`, `LeaveRequest`, `User`, `Flag` |
| Arrays | fixed-size arrays of structs with a count variable |
| Searching | linear search by ID, name, month |
| Sorting | hand-written bubble sort (name, salary, join date) |
| Nested loops | finding two employees with the same phone number |
| File handling | `ifstream` / `ofstream` with CSV files; `stringstream` to split lines |
| Strings | lower-case search, date and month format checks, simple password hashing |

The complete source code is in `backend/src` and `backend/include`. Build it with `build_console.sh` (Mac/Linux) or `build_console.bat` (Windows).

## 10. Testing and verification

### 10.1 Menu test cases (console app)

These were run with the seed data. The full output is in `docs/sample-output.txt`.

| # | Test | Input | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| T1 | Wrong password | admin / wrong | "Wrong username or password", ask again | Same | Pass |
| T2 | Correct admin login | admin / admin123 | Admin menu shown | Same | Pass |
| T3 | Letters as menu choice | `abc` | "Invalid input…", ask again | Same | Pass |
| T4 | Out-of-range choice (boundary) | `99` | "Invalid input… from 0 to 12" | Same | Pass |
| T5 | Search existing name | `ayesha` | Matching employee listed | 1 employee listed | Pass |
| T6 | Empty search result | `zzz` | "No employees found." | Same | Pass |
| T7 | Negative salary | `-500` | "Invalid input…", ask again | Same, then accepted 45000 | Pass |
| T8 | Add employee | valid details | "Added EMP051." | Same | Pass |
| T9 | Days do not add up | 25 + 1 + 1 = 27 | Error "must add up to 26 (now 27)" | Same | Pass |
| T10 | Run payroll | 2026-11 | "created for 47 employees" | Same | Pass |
| T11 | Run the same month again | 2026-11 | "already processed (month is locked)" | Same | Pass |
| T12 | Anomaly flags | 2026-11 | 3 flags: EMP012 overtime, EMP025 pay jump, EMP007 shared phone | Same | Pass |
| T13 | Payslip that does not exist | EMP001, 2026-12 | "Payslip not found." | Same | Pass |
| T14 | Employee views payslips | emp001 / pass123 | Own payslips with NET PAY | Same | Pass |
| T15 | Leave end before start | 2026-12-10 to 2026-12-05 | Error "End date must be on or after the start date" | Same | Pass |

### 10.2 Automatic unit tests

Each module has a test program that prints PASS or FAIL for every check:

| Test file | Checks | Result |
|---|---|---|
| test_payroll.cpp | every formula, all 4 tax slabs, seed payslip recalculation, month lock, anomaly flags | 19 / 19 pass |
| test_employee.cpp | add, duplicate ID, empty name, negative salary, search, 3 sorts, edit, deactivate | 18 / 18 pass |
| test_attendance.cpp | 26-day rule, add vs update, month format, leave create / approve / reject | 16 / 16 pass |
| test_storage.cpp | load / save all files, missing file, comma cleaning, login, password change, token | 21 / 21 pass |

### 10.3 Errors found and fixed during testing

- **Menu crash on letters:** typing letters at a menu used to be read as 0, which logged the user out. We added `askInt` / `askDouble`, which repeat until a valid number is typed.
- **Wrong order of questions:** calling `ask()` several times inside one function call asked the questions in a different order on some compilers. We now ask one question at a time into separate variables.
- **Logins failing on the server:** `std::hash` gave different password hashes on Mac and Linux. We replaced it with a simple hand-written hash loop that gives the same result on every system.

## 11. Screenshots and sample output

_Paste screenshots of the console and the web app here before submitting._

Sample console output (shortened from `docs/sample-output.txt`):

```
------------------------------------------------------------
  EMPLOYEE PAYROLL MANAGEMENT SYSTEM  (50 employees loaded)
------------------------------------------------------------
Username (or 'quit' to exit): admin
Password: admin123
Choice: abc
  Invalid input. Please enter a number from 0 to 12.
Choice: 12
Month (YYYY-MM): 2026-11
  Payroll for 2026-11 created for 47 employees.
Choice: 12
Month (YYYY-MM): 2026-11
  Error: Payroll for 2026-11 is already processed (month is locked)
Choice: 9
Month (YYYY-MM): 2026-11
  ! EMP012: Overtime of 64 hours is above the 60 hour limit
  ! EMP025: Net pay jumped 37% compared to last month
  ! EMP007: Same phone number as EMP042 (0300-1001350)
```

**Extra: web interface.** The same C++ functions are also used by a small C++ web server, with a web interface for desktop and mobile (login, dashboard, employees, attendance, run payroll, payslips, leave, reports). The C++ logic is identical in both versions.

## 12. Individual contributions

| Member | Contribution |
|---|---|
| **Haider** (GL) | Project planning, shared `models.h`, C++ web server, web interface, integration and report |
| **Fahad** | Salary rules, tax slabs, `runPayroll`, month lock, anomaly checks, payroll tests |
| **Muzammil** | Employee add / update / deactivate, linear search, bubble sort, validation, employee tests |
| **Bilal** | Attendance with the 26-day rule, leave requests, console menus with input validation, attendance tests |
| **Daud** | CSV loading and saving for all five files, password hashing, login, change password, storage tests |

## 13. Conclusion

The Employee Payroll Management System meets the requirements of the activity. It provides a clear menu, stores records in arrays of structs saved to files, and supports add, view, search, update and deactivate operations. It calculates salaries from defined components and displays payslips and payroll totals. Input validation, the 26-day rule and the month lock protect the data against common mistakes. Splitting the work into one module per member let everyone build and explain a separate part, while the shared structs in `models.h` kept all the parts compatible.

**Possible future improvements:** a real database instead of CSV files, stronger password hashing (bcrypt), official tax tables, and payslips sent by email.
