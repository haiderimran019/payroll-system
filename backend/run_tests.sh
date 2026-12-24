#!/bin/sh
# Builds everything and runs every test. Run from the backend folder (needs g++ and Node.js 18+).
set -e
cxx="g++ -std=c++17 -Wall -Wextra -Iinclude"

echo "== Module tests =="
$cxx tests/test_payroll.cpp src/payroll.cpp src/anomaly.cpp src/attendance.cpp src/storage.cpp src/employee.cpp src/leave.cpp -o tests/payroll_test
./tests/payroll_test
$cxx tests/test_employee.cpp src/employee.cpp src/leave.cpp -o tests/employee_test
./tests/employee_test
$cxx tests/test_attendance.cpp src/attendance.cpp src/leave.cpp -o tests/attendance_test
./tests/attendance_test
$cxx tests/test_storage.cpp src/storage.cpp src/auth.cpp -o tests/storage_test
./tests/storage_test

echo "== Whole program tests =="
sh build_console.sh
sh build_server.sh
node tests/test_programs.mjs
