// =============================================================
// File: payroll.cpp
// What it does: Calculates every part of a salary slip and runs
//               payroll for a whole month.
// Owner: Fahad
// PF concepts: functions, conditionals (tax slabs), loops,
//              arithmetic, arrays of structs
// Worked examples below use basic = 52,000.
// =============================================================
#include "payroll.h"
#include "attendance.h"
#include <cmath>

// Rounds money to 2 decimal places, e.g. 10.456 -> 10.46
// VIVA: I multiply by 100, round to the nearest whole number, then divide by 100.
double round2(double value) {
    return round(value * 100.0) / 100.0;
}

// Hourly rate = basic / (26 days * 8 hours)
// Example: 52,000 / 208 = 250 per hour
// VIVA: A month has 26 working days of 8 hours, so I divide basic by 208.
double calcHourlyRate(double basic) {
    return basic / (WORKING_DAYS * HOURS_PER_DAY);
}

// House rent = 45% of basic. Example: 52,000 * 0.45 = 23,400
// VIVA: House rent is a fixed percentage of the basic salary.
double calcHouseRent(double basic) {
    return round2(basic * HOUSE_RENT_PCT);
}

// Medical = 10% of basic. Example: 52,000 * 0.10 = 5,200
// VIVA: Medical allowance is 10 percent of basic.
double calcMedical(double basic) {
    return round2(basic * MEDICAL_PCT);
}

// Overtime pay = hourly rate * 1.5 * hours. Example: 250 * 1.5 * 10 = 3,750
// VIVA: Overtime hours are paid one and a half times the normal hourly rate.
double calcOvertimePay(double basic, double overtimeHours) {
    return round2(calcHourlyRate(basic) * OVERTIME_RATE * overtimeHours);
}

// Gross = all earnings added together
// Example: 52,000 + 23,400 + 5,200 + 5,000 + 3,750 + 0 = 89,350
// VIVA: Gross pay is simply the sum of basic, allowances, overtime and bonus.
double calcGross(double basic, double houseRent, double medical, double conveyance,
                 double overtimePay, double bonus) {
    return round2(basic + houseRent + medical + conveyance + overtimePay + bonus);
}

// Absent deduction = (basic / 26) * absent days. Example: 2,000 * 1 = 2,000
// Approved leave is paid, so it is NOT deducted.
// VIVA: Each unpaid absent day removes one day's basic pay.
double calcAbsentDeduction(double basic, int absentDays) {
    return round2((basic / WORKING_DAYS) * absentDays);
}

// Provident fund = 5% of basic. Example: 52,000 * 0.05 = 2,600
// VIVA: Five percent of basic is saved for the employee's provident fund.
double calcProvidentFund(double basic) {
    return round2(basic * PROVIDENT_FUND_PCT);
}

// Simplified monthly tax slabs (NOT official tax law)
// Example: gross 120,000 -> 1,250 + 12.5% of 20,000 = 3,750
// VIVA: I use if/else to find which slab the gross falls in, then tax only the amount above that slab's start.
double calcTax(double gross) {
    double tax = 0;
    if (gross <= 50000) {
        tax = 0;
    } else if (gross <= 100000) {
        tax = (gross - 50000) * 0.025;
    } else if (gross <= 200000) {
        tax = 1250 + (gross - 100000) * 0.125;
    } else {
        tax = 13750 + (gross - 200000) * 0.225;
    }
    return round2(tax);
}

// Builds one full payslip from an employee and their attendance
// Example net: 89,350 - (2,000 + 2,600 + 983.75) = 83,766.25
// VIVA: I call each small rule function, then net pay is gross minus total deductions.
Payslip calculatePayslip(Employee emp, Attendance att) {
    Payslip s;
    s.empId = emp.id;
    s.month = att.month;
    s.basic = round2(emp.basicSalary);
    s.houseRent = calcHouseRent(s.basic);
    s.medical = calcMedical(s.basic);
    s.conveyance = CONVEYANCE;
    s.overtimePay = calcOvertimePay(s.basic, att.overtimeHours);
    s.bonus = round2(att.bonus);
    s.gross = calcGross(s.basic, s.houseRent, s.medical, s.conveyance, s.overtimePay, s.bonus);
    s.absentDeduction = calcAbsentDeduction(s.basic, att.absentDays);
    s.providentFund = calcProvidentFund(s.basic);
    s.tax = calcTax(s.gross);
    s.totalDeductions = round2(s.absentDeduction + s.providentFund + s.tax);
    s.netPay = round2(s.gross - s.totalDeductions);
    return s;
}

// Checks if payroll for a month was already run (then it is locked)
// VIVA: If any payslip already has this month, the month is locked so nobody gets paid twice.
bool isMonthLocked(Payslip payslips[], int payCount, string month) {
    for (int i = 0; i < payCount; i++) {
        if (payslips[i].month == month) return true;
    }
    return false;
}

// Linear search for one employee's payslip in one month
// Returns: index or -1
// VIVA: I loop through payslips until both the employee ID and the month match.
int findPayslip(Payslip payslips[], int payCount, string empId, string month) {
    for (int i = 0; i < payCount; i++) {
        if (payslips[i].empId == empId && payslips[i].month == month) return i;
    }
    return -1;
}

// Runs payroll: makes a payslip for every ACTIVE employee who has attendance this month
// Inputs: month, employees, attendance, payslips (new ones added at the end)
// Outputs: createdCount = how many payslips were made, error if it fails
// VIVA: For each active employee I look up their attendance, calculate the payslip and add it to the array.
bool runPayroll(string month, Employee employees[], int empCount, Attendance attendance[],
                int attCount, Payslip payslips[], int &payCount, int &createdCount, string &error) {
    createdCount = 0;
    if (!isValidMonth(month)) { error = "Month must look like YYYY-MM"; return false; }
    if (isMonthLocked(payslips, payCount, month)) {
        error = "Payroll for " + month + " is already processed (month is locked)";
        return false;
    }
    for (int i = 0; i < empCount; i++) {
        if (!employees[i].active) continue;  // skip inactive employees
        int a = findAttendanceIndex(attendance, attCount, employees[i].id, month);
        if (a == -1) continue;               // no attendance, no payslip
        if (payCount >= MAX_PAYSLIPS) { error = "Payslip list is full"; return false; }
        payslips[payCount] = calculatePayslip(employees[i], attendance[a]);
        payCount++;
        createdCount++;
    }
    if (createdCount == 0) {
        error = "No active employees have attendance for " + month;
        return false;
    }
    return true;
}
