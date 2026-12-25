// =============================================================
// File: test_payroll.cpp
// What it does: Tests each pay rule, recalculates a seed payslip,
//               checks the month lock and the anomaly flags.
// Owner: Fahad
// PF concepts: functions, conditionals, arithmetic
// Build: g++ -std=c++17 -Iinclude tests/test_payroll.cpp src/payroll.cpp src/anomaly.cpp src/attendance.cpp src/storage.cpp src/employee.cpp src/leave.cpp -o tests/payroll_test
// Run from the backend folder.
// =============================================================
#include "payroll.h"
#include "anomaly.h"
#include "attendance.h"
#include "employee.h"
#include "storage.h"
#include <iostream>
#include <cmath>

int passed = 0, failed = 0;

// Prints PASS or FAIL for one check
// VIVA: Each test calls check with a true/false result and a name, so we can see what broke.
void check(bool ok, string name) {
    if (ok) { cout << "PASS: " << name << endl; passed++; }
    else    { cout << "FAIL: " << name << endl; failed++; }
}

// True if two money values are equal to the cent
// VIVA: Decimals can be slightly off in a computer, so I compare with a tiny tolerance.
bool same(double a, double b) { return fabs(a - b) < 0.01; }

Employee employees[MAX_EMPLOYEES];
Attendance attendance[MAX_ATTENDANCE];
Payslip payslips[MAX_PAYSLIPS];
Flag flags[MAX_FLAGS];

// Runs all payroll tests
// VIVA: I test each formula with the worked example, then recalculate a real payslip from the seed data.
int main() {
    check(same(calcHourlyRate(52000), 250), "hourly rate 52,000 -> 250");
    check(same(calcHouseRent(52000), 23400), "house rent 45%");
    check(same(calcMedical(52000), 5200), "medical 10%");
    check(same(calcOvertimePay(52000, 10), 3750), "overtime 10 hours");
    check(same(calcAbsentDeduction(52000, 1), 2000), "1 absent day");
    check(same(calcProvidentFund(52000), 2600), "provident fund 5%");
    check(same(calcTax(50000), 0), "tax slab 1");
    check(same(calcTax(80000), 750), "tax slab 2");
    check(same(calcTax(120000), 3750), "tax slab 3");
    check(same(calcTax(250000), 25000), "tax slab 4");

    int ec = 0, ac = 0, pc = 0;
    loadEmployees("data/employees.csv", employees, ec);
    loadAttendance("data/attendance.csv", attendance, ac);
    loadPayslips("data/payroll.csv", payslips, pc);

    // Recalculate EMP001's October payslip and compare with the saved one
    int e = findEmployeeIndex(employees, ec, "EMP001");
    int a = findAttendanceIndex(attendance, ac, "EMP001", "2026-10");
    int p = findPayslip(payslips, pc, "EMP001", "2026-10");
    Payslip again = calculatePayslip(employees[e], attendance[a]);
    check(same(again.netPay, payslips[p].netPay), "seed payslip recalculates the same");

    string error;
    int made = 0;
    check(!runPayroll("2026-10", employees, ec, attendance, ac, payslips, pc, made, error), "October is locked");
    check(runPayroll("2026-11", employees, ec, attendance, ac, payslips, pc, made, error), "November runs");
    check(made == 47, "47 payslips made for active employees");
    check(!runPayroll("2026-11", employees, ec, attendance, ac, payslips, pc, made, error), "November locked after run");

    int fc = 0;
    checkAnomalies("2026-11", employees, ec, attendance, ac, payslips, pc, flags, fc);
    bool overtime = false, jump = false, phone = false;
    for (int i = 0; i < fc; i++) {
        if (flags[i].empId == "EMP012" && flags[i].message.find("Overtime") != string::npos) overtime = true;
        if (flags[i].empId == "EMP025" && flags[i].message.find("jumped") != string::npos) jump = true;
        if (flags[i].message.find("Same phone") != string::npos) phone = true;
    }
    check(overtime, "EMP012 overtime flag");
    check(jump, "EMP025 pay jump flag");
    check(phone, "shared phone flag");
    check(previousMonth("2026-01") == "2025-12", "previous month across a year");

    cout << passed << " passed, " << failed << " failed (" << fc << " flags)" << endl;
    return failed == 0 ? 0 : 1;
}
