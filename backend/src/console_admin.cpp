// =============================================================
// File: console_admin.cpp
// What it does: The admin menu of the console app: add, view,
//               search, update and deactivate employees, enter
//               attendance, run payroll, view payslips and flags,
//               and decide leave requests.
// Owner: Bilal
// PF concepts: menu with switch, functions, loops, arrays
// =============================================================
#include "console.h"
#include "storage.h"
#include "employee.h"
#include "attendance.h"
#include "leave.h"
#include "payroll.h"
#include "anomaly.h"
#include <iostream>
#include <iomanip>

Employee found[MAX_EMPLOYEES];   // search results
Flag flags[MAX_FLAGS];
const string DEPARTMENTS[5] = {"Engineering", "Sales", "Operations", "Finance", "HR"};

// Lets the admin pick a department from a numbered list
// VIVA: Choosing a number instead of typing the name avoids spelling mistakes.
string askDepartment() {
    for (int i = 0; i < 5; i++) cout << "  " << i + 1 << ". " << DEPARTMENTS[i] << "\n";
    return DEPARTMENTS[askInt("Department number: ", 1, 5) - 1];
}

// Asks for an employee ID and returns its index, or -1 if it does not exist
// VIVA: Uses Muzammil's linear search and prints a clear message when the ID is wrong.
int askEmployee() {
    int index = findEmployeeIndex(employees, empCount, ask("Employee ID (e.g. EMP001): "));
    if (index == -1) cout << "  No employee with that ID.\n";
    return index;
}

// Reads all employee details from the keyboard into a struct
// VIVA: One function fills the struct so add and update can share the same questions.
Employee askEmployeeDetails() {
    Employee e;
    e.name = ask("Name: ");
    e.department = askDepartment();
    e.designation = ask("Designation: ");
    e.basicSalary = askDouble("Basic salary (PKR): ", 1);
    e.phone = ask("Phone (03xx-xxxxxxx): ");
    e.joinDate = ask("Join date (YYYY-MM-DD): ");
    e.active = true;
    return e;
}

// Shows employees whose name or ID contains the search text
// VIVA: First I try an exact ID match, otherwise I search names with searchByName.
void searchEmployees() {
    string text = ask("Search name or ID: ");
    int index = findEmployeeIndex(employees, empCount, text);
    if (index != -1) { printEmployees(&employees[index], 1); return; }
    int count = 0;
    searchByName(employees, empCount, text, found, count);
    printEmployees(found, count);
}

// Adds or updates attendance for one employee and month
// VIVA: The 26-day rule is checked by Bilal's validateAttendance before saving.
void enterAttendance() {
    int index = askEmployee();
    if (index == -1) return;
    Attendance a;
    a.empId = employees[index].id;
    a.month = ask("Month (YYYY-MM): ");
    if (isMonthLocked(payslips, payCount, a.month)) { cout << "  Payroll for this month is already processed.\n"; return; }
    a.presentDays = askInt("Present days: ", 0, WORKING_DAYS);
    a.absentDays = askInt("Absent days: ", 0, WORKING_DAYS);
    a.leaveDays = askInt("Leave days: ", 0, WORKING_DAYS);
    a.overtimeHours = askDouble("Overtime hours: ", 0);
    a.bonus = askDouble("Bonus (PKR): ", 0);
    string error;
    if (saveAttendanceRecord(attendance, attCount, a, error)) {
        saveAttendance("data/attendance.csv", attendance, attCount);
        cout << "  Attendance saved.\n";
    } else cout << "  Error: " << error << "\n";
}

// Prints every payslip of one month with a totals row
// VIVA: A loop adds each net pay to a running total while printing the rows.
void showPayrollRegister() {
    string month = ask("Month (YYYY-MM): ");
    double totalGross = 0, totalNet = 0;
    int rows = 0;
    cout << fixed << setprecision(2) << left << setw(8) << "ID" << setw(22) << "Name"
         << setw(14) << "Gross" << "Net pay\n";
    printLine();
    for (int i = 0; i < payCount; i++) {
        if (payslips[i].month != month) continue;
        int e = findEmployeeIndex(employees, empCount, payslips[i].empId);
        cout << setw(8) << payslips[i].empId << setw(22) << (e == -1 ? "?" : employees[e].name)
             << setw(14) << payslips[i].gross << payslips[i].netPay << "\n";
        totalGross += payslips[i].gross;
        totalNet += payslips[i].netPay;
        rows++;
    }
    if (rows == 0) { cout << "  No payroll for " << month << " yet.\n"; return; }
    printLine();
    cout << setw(30) << "TOTAL (" + to_string(rows) + " employees)" << setw(14) << totalGross << totalNet << "\n";
}

// Lists leave requests and lets the admin approve or reject one
// VIVA: The admin chooses 1 or 2 so only "Approved" or "Rejected" can ever be saved.
void decideLeaves() {
    for (int i = 0; i < leaveCount; i++) {
        cout << "  " << leaves[i].id << ". " << leaves[i].empId << " " << leaves[i].fromDate << " to "
             << leaves[i].toDate << " (" << leaves[i].days << " days) " << leaves[i].status << "\n";
    }
    int id = askInt("Leave ID to decide (0 to go back): ", 0, 100000);
    if (id == 0) return;
    int decision = askInt("1 = Approve, 2 = Reject: ", 1, 2);
    string error;
    if (updateLeaveStatus(leaves, leaveCount, id, decision == 1 ? "Approved" : "Rejected", error)) {
        saveLeaves("data/leaves.csv", leaves, leaveCount);
        cout << "  Leave updated.\n";
    } else cout << "  Error: " << error << "\n";
}

// Admin menu: loops until the admin chooses 0
// VIVA: A while loop shows the menu again and again, and switch runs the chosen option.
void adminMenu() {
    int choice = -1;
    while (choice != 0) {
        cout << "\n=============== ADMIN MENU ===============\n"
             << " 1. View all employees      7. View payroll register\n"
             << " 2. Search employee         8. View one payslip\n"
             << " 3. Add employee            9. Anomaly flags\n"
             << " 4. Update employee        10. Leave requests\n"
             << " 5. Deactivate employee    11. Sort employees\n"
             << " 6. Enter attendance        12. Run payroll\n"
             << " 0. Logout\n";
        choice = askInt("Choice: ", 0, 12);
        string error;
        switch (choice) {
        case 1: printEmployees(employees, empCount); break;
        case 2: searchEmployees(); break;
        case 3: {
            Employee e = askEmployeeDetails();
            e.id = nextEmployeeId(employees, empCount);
            if (addEmployee(employees, empCount, e, error)) {
                saveEmployees("data/employees.csv", employees, empCount);
                cout << "  Added " << e.id << ".\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
        case 4: {
            int index = askEmployee();
            if (index == -1) break;
            cout << "Enter the new details for " << employees[index].name << ":\n";
            if (editEmployee(employees, empCount, employees[index].id, askEmployeeDetails(), error)) {
                saveEmployees("data/employees.csv", employees, empCount);
                cout << "  Employee updated.\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
        case 5: {
            int index = askEmployee();
            if (index == -1) break;
            if (deactivateEmployee(employees, empCount, employees[index].id, error)) {
                saveEmployees("data/employees.csv", employees, empCount);
                cout << "  " << employees[index].name << " is now inactive.\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
        case 6: enterAttendance(); break;
        case 7: showPayrollRegister(); break;
        case 8: {
            string id = ask("Employee ID: ");
            string month = ask("Month (YYYY-MM): ");
            int p = findPayslip(payslips, payCount, id, month);
            if (p == -1) cout << "  Payslip not found.\n";
            else printPayslip(payslips[p]);
            break;
        }
        case 9: {
            int count = 0;
            checkAnomalies(ask("Month (YYYY-MM): "), employees, empCount, attendance, attCount,
                           payslips, payCount, flags, count);
            if (count == 0) cout << "  No flags. Everything looks normal.\n";
            for (int i = 0; i < count; i++) cout << "  ! " << flags[i].empId << ": " << flags[i].message << "\n";
            break;
        }
        case 10: decideLeaves(); break;
        case 11: {
            int by = askInt("Sort by 1 = name, 2 = salary (high to low), 3 = join date: ", 1, 3);
            sortEmployees(employees, empCount, by == 1 ? "name" : (by == 2 ? "salary" : "joinDate"));
            printEmployees(employees, empCount);
            break;
        }
        case 12: {
            int made = 0;
            string month = ask("Month (YYYY-MM): ");
            if (runPayroll(month, employees, empCount, attendance, attCount, payslips, payCount, made, error)) {
                savePayslips("data/payroll.csv", payslips, payCount);
                cout << "  Payroll for " << month << " created for " << made << " employees.\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
        }
    }
}
