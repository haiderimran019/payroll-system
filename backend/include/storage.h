// =============================================================
// File: storage.h
// What it does: Declares functions that load and save the 5 CSV files.
// Owner: Daud
// PF concepts: file handling, functions, pass-by-reference
// =============================================================
#ifndef STORAGE_H
#define STORAGE_H

#include "models.h"

int splitLine(string line, string parts[], int maxParts);
string cleanText(string text);

bool loadEmployees(string path, Employee list[], int &count);
bool saveEmployees(string path, Employee list[], int count);
bool loadAttendance(string path, Attendance list[], int &count);
bool saveAttendance(string path, Attendance list[], int count);
bool loadPayslips(string path, Payslip list[], int &count);
bool savePayslips(string path, Payslip list[], int count);
bool loadLeaves(string path, LeaveRequest list[], int &count);
bool saveLeaves(string path, LeaveRequest list[], int count);
bool loadUsers(string path, User list[], int &count);
bool saveUsers(string path, User list[], int count);

#endif
