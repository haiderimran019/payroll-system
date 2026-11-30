// =============================================================
// File: anomaly.cpp
// What it does: Looks for suspicious payroll data and creates a
//               warning flag for each problem. Plain if-statements.
// Owner: Fahad
// PF concepts: conditionals, loops, nested loops, arrays
// =============================================================
#include "anomaly.h"
#include "payroll.h"
#include "attendance.h"
#include <cstdlib>

// Gives the month before, e.g. "2026-11" -> "2026-10", "2026-01" -> "2025-12"
// VIVA: I take one away from the month number, and if it becomes 0 I go to December of the previous year.
string previousMonth(string month) {
    int year = atoi(month.substr(0, 4).c_str());
    int m = atoi(month.substr(5, 2).c_str()) - 1;
    if (m == 0) { m = 12; year--; }
    string mm = (m < 10) ? "0" + to_string(m) : to_string(m);
    return to_string(year) + "-" + mm;
}

// Adds one flag to the array if there is room
// VIVA: A tiny helper so every check can add a warning with one line.
void addFlag(Flag flags[], int &flagCount, string empId, string message) {
    if (flagCount >= MAX_FLAGS) return;
    flags[flagCount].empId = empId;
    flags[flagCount].message = message;
    flagCount++;
}

// Runs all 5 anomaly checks for one month
// Inputs: month and all data arrays  Output: flags[] and flagCount
// VIVA: I loop over active employees and use simple if-statements; each broken rule adds one flag.
void checkAnomalies(string month, Employee employees[], int empCount, Attendance attendance[],
                    int attCount, Payslip payslips[], int payCount, Flag flags[], int &flagCount) {
    flagCount = 0;
    string lastMonth = previousMonth(month);

    for (int i = 0; i < empCount; i++) {
        if (!employees[i].active) continue;
        string id = employees[i].id;

        // Checks based on attendance
        int a = findAttendanceIndex(attendance, attCount, id, month);
        if (a != -1) {
            Attendance att = attendance[a];
            if (att.overtimeHours > 60) {
                addFlag(flags, flagCount, id, "Overtime of " + to_string((int)att.overtimeHours) +
                        " hours is above the 60 hour limit");
            }
            int total = att.presentDays + att.absentDays + att.leaveDays;
            if (total != WORKING_DAYS) {
                addFlag(flags, flagCount, id, "Attendance days add up to " + to_string(total) +
                        " instead of " + to_string(WORKING_DAYS));
            }
        }

        // Checks based on payslips (only after payroll is run)
        int now = findPayslip(payslips, payCount, id, month);
        if (now != -1) {
            double net = payslips[now].netPay;
            if (net <= 0) {
                addFlag(flags, flagCount, id, "Net pay is zero or negative");
            }
            int before = findPayslip(payslips, payCount, id, lastMonth);
            if (before != -1 && payslips[before].netPay > 0) {
                double oldNet = payslips[before].netPay;
                if (net > oldNet * 1.30) {
                    int percent = (int)(((net - oldNet) / oldNet) * 100);
                    addFlag(flags, flagCount, id, "Net pay jumped " + to_string(percent) +
                            "% compared to last month");
                }
            }
        }
    }

    // Nested loop: compare every pair of active employees for the same phone
    for (int i = 0; i < empCount; i++) {
        if (!employees[i].active) continue;
        for (int j = i + 1; j < empCount; j++) {
            if (!employees[j].active) continue;
            if (employees[i].phone == employees[j].phone) {
                addFlag(flags, flagCount, employees[i].id, "Same phone number as " + employees[j].id +
                        " (" + employees[i].phone + ")");
            }
        }
    }
}
