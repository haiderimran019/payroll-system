// =============================================================
// File: models.h
// What it does: Holds every shared struct and constant used by
//               the whole payroll system.
// Owner: Whole team (Fahad, Muzammil, Bilal, Daud, Haider)
// PF concepts: structs, constants, fixed-size array limits
// Rule: nobody changes a struct without telling everyone.
// =============================================================
#ifndef MODELS_H
#define MODELS_H

#include <string>
using namespace std;

// Biggest number of records each array can hold
const int MAX_EMPLOYEES = 200;
const int MAX_ATTENDANCE = 2000;
const int MAX_PAYSLIPS = 2000;
const int MAX_LEAVES = 500;
const int MAX_USERS = 250;
const int MAX_FLAGS = 300;

// Payroll rules (simplified for the project, NOT official tax law)
const int    WORKING_DAYS       = 26;
const int    HOURS_PER_DAY      = 8;
const double OVERTIME_RATE      = 1.5;   // overtime pays 1.5x the hourly rate
const double HOUSE_RENT_PCT     = 0.45;  // 45% of basic
const double MEDICAL_PCT        = 0.10;  // 10% of basic
const double CONVEYANCE         = 5000;  // fixed amount
const double PROVIDENT_FUND_PCT = 0.05;  // 5% of basic

// One employee of the company
struct Employee {
    string id;            // e.g. "EMP001"
    string name;
    string department;    // Engineering, Sales, Operations, Finance, HR
    string designation;
    double basicSalary;
    string phone;
    string joinDate;      // "YYYY-MM-DD"
    bool   active;
};

// One employee's attendance for one month
struct Attendance {
    string empId;
    string month;          // "YYYY-MM"
    int    presentDays;
    int    absentDays;     // unpaid
    int    leaveDays;      // approved paid leave
    double overtimeHours;
    double bonus;          // one-time bonus this month (can be 0)
};

// One salary slip for one employee for one month
struct Payslip {
    string empId;
    string month;
    double basic, houseRent, medical, conveyance, overtimePay, bonus, gross;
    double absentDeduction, providentFund, tax, totalDeductions, netPay;
};

// One leave request made by an employee
struct LeaveRequest {
    int    id;
    string empId;
    string fromDate;
    string toDate;
    int    days;
    string reason;
    string status;         // "Pending", "Approved", "Rejected"
};

// One login account
struct User {
    string username;
    string passwordHash;
    string role;           // "admin" or "employee"
    string empId;          // empty for admin
};

// One warning found by the anomaly checks
struct Flag {
    string empId;
    string message;
};

#endif
