// =============================================================
// File: payroll.h
// What it does: Declares the salary calculation functions.
// Owner: Fahad
// PF concepts: functions, conditionals, arithmetic
// =============================================================
#ifndef PAYROLL_H
#define PAYROLL_H

#include "models.h"

double round2(double value);
double calcHourlyRate(double basic);
double calcHouseRent(double basic);
double calcMedical(double basic);
double calcOvertimePay(double basic, double overtimeHours);
double calcGross(double basic, double houseRent, double medical, double conveyance,
                 double overtimePay, double bonus);
double calcAbsentDeduction(double basic, int absentDays);
double calcProvidentFund(double basic);
double calcTax(double gross);
Payslip calculatePayslip(Employee emp, Attendance att);
bool isMonthLocked(Payslip payslips[], int payCount, string month);
int findPayslip(Payslip payslips[], int payCount, string empId, string month);
bool runPayroll(string month, Employee employees[], int empCount, Attendance attendance[],
                int attCount, Payslip payslips[], int &payCount, int &createdCount, string &error);

#endif
