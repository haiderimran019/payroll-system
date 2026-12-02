@echo off
REM Builds the console (text menu) version. Run from the backend folder.
g++ -std=c++17 -O2 -Wall -Iinclude src/console_main.cpp src/console_admin.cpp src/employee.cpp src/payroll.cpp src/anomaly.cpp src/attendance.cpp src/leave.cpp src/storage.cpp src/auth.cpp -o payroll_console.exe
