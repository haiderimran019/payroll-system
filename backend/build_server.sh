#!/bin/sh
# Builds the web API server. Run from the backend folder, then start it with ./server
g++ -std=c++17 -O2 -Wall -Iinclude -Ilib src/server_main.cpp src/server_admin.cpp src/server_payroll.cpp src/server_me.cpp src/employee.cpp src/payroll.cpp src/anomaly.cpp src/attendance.cpp src/leave.cpp src/storage.cpp src/auth.cpp -o server -pthread
