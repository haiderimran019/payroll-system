// =============================================================
// File: console.h
// What it does: Shared data and helper functions for the console
//               (text menu) version of the payroll system.
// Owner: Bilal
// PF concepts: header files, extern variables, functions
// =============================================================
#ifndef CONSOLE_H
#define CONSOLE_H

#include "models.h"

// All data lives in these arrays while the program runs (defined in console_main.cpp)
extern Employee employees[MAX_EMPLOYEES];     extern int empCount;
extern Attendance attendance[MAX_ATTENDANCE]; extern int attCount;
extern Payslip payslips[MAX_PAYSLIPS];        extern int payCount;
extern LeaveRequest leaves[MAX_LEAVES];       extern int leaveCount;
extern User users[MAX_USERS];                 extern int userCount;

string ask(string question);
int askInt(string question, int minValue, int maxValue);
double askDouble(string question, double minValue);
void printLine();
void printPayslip(Payslip s);
void printEmployees(Employee list[], int count);
void adminMenu();

#endif
