# Payroll Manager

A payroll system for a small company: it stores employees and attendance, works out monthly salaries, and prints payslips. The calculations are written in C++, and you can use them from a website or a text menu.

First-semester group project for Programming Fundamentals, BS Data Science, Air University.

![Admin dashboard with payroll cost, attendance and warning flags](docs/screenshot.png)

## What you can do

- **Run payroll** for a month. The month then locks, so nobody is paid twice.
- **Catch mistakes**: the system flags too much overtime, sudden pay jumps and shared phone numbers.
- **Manage people**: add, edit, search, sort and deactivate employees, and record attendance.
- **Handle leave**: employees ask, the admin approves or rejects.
- **Print payslips** and export a month as CSV, a file Excel can open.

The sample company has 50 employees. Run November 2026 and you get 47 payslips and 3 flags.

## How it works

```mermaid
flowchart LR
    A[React website] --> B[C++ web server]
    B --> D[C++ payroll code]
    C[Text menu] --> D
    D --> E[(CSV files)]
```

The website and the text menu call the same C++ functions, so both give the same numbers. The pay rules, folder map and hosting steps are in [docs/details.md](docs/details.md).

## Run it

You need `g++` and Node.js 20 or newer. Start the server:

```bash
cd backend
./build_server.sh
./server
```

Then start the website in a second terminal and open http://localhost:5173:

```bash
cd frontend
npm ci
npm run dev
```

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Employee | `emp001` | `pass123` |

For the text menu, run `./build_console.sh` and `./payroll_console` in `backend`. On Windows, use the `.bat` files.

To run all the tests: `./run_tests.sh` in `backend`.

## Limits

- **The online version does not work yet.** The [sign-in page](https://payroll-system-zeta-two.vercel.app) opens, but its C++ server is not online, so you cannot sign in. Please run it on your computer.
- The tax bands are simplified. They are not official tax law.
- The login is for a demo. Real systems need stronger password protection.
- Data lives in CSV files, which suits a class project but not a real company.

## Team

| Name | Part |
|---|---|
| Fahad | Salary rules, tax and warning flags |
| Muzammil | Employee records, search and sorting |
| Bilal | Attendance, leave and the text menu |
| Daud | CSV files and login |
| Haider | Web server and React website |

## Licence

There is no licence file yet. The two C++ libraries in `backend/lib` are MIT licensed.
