// =============================================================
// File: console_main.cpp
// What it does: A text-menu version of the payroll system that
//               uses every module. Backup if the web part fails.
// Owner: Bilal
// PF concepts: menu with switch, loops, arrays, cin/cout,
//              calling functions from other files
// =============================================================
#include "models.h"
#include "storage.h"
#include "employee.h"
#include "attendance.h"
#include "leave.h"
#include "payroll.h"
#include "anomaly.h"
#include "auth.h"
#include <iostream>
#include <iomanip>

// All data lives in these arrays while the program runs
Employee employees[MAX_EMPLOYEES];   int empCount = 0;
Attendance attendance[MAX_ATTENDANCE]; int attCount = 0;
Payslip payslips[MAX_PAYSLIPS];      int payCount = 0;
LeaveRequest leaves[MAX_LEAVES];     int leaveCount = 0;
User users[MAX_USERS];               int userCount = 0;
Flag flags[MAX_FLAGS];               int flagCount = 0;
Employee temp[MAX_EMPLOYEES];        // used for search results

// Reads a whole line of text from the keyboard after showing a question
// VIVA: getline reads a full line so names with spaces work.
string ask(string question) {
    cout << question;
    string answer;
    getline(cin, answer);
    return answer;
}

// Prints one payslip neatly
// VIVA: setw lines the numbers up in columns so the payslip is easy to read.
void printPayslip(Payslip s) {
    cout << fixed << setprecision(2);
    cout << "\n--- Payslip " << s.empId << " for " << s.month << " ---\n";
    cout << setw(20) << left << "Basic" << s.basic << "\n";
    cout << setw(20) << "House rent" << s.houseRent << "\n";
    cout << setw(20) << "Medical" << s.medical << "\n";
    cout << setw(20) << "Conveyance" << s.conveyance << "\n";
    cout << setw(20) << "Overtime" << s.overtimePay << "\n";
    cout << setw(20) << "Bonus" << s.bonus << "\n";
    cout << setw(20) << "GROSS" << s.gross << "\n";
    cout << setw(20) << "Absent deduction" << s.absentDeduction << "\n";
    cout << setw(20) << "Provident fund" << s.providentFund << "\n";
    cout << setw(20) << "Tax (simplified)" << s.tax << "\n";
    cout << setw(20) << "NET PAY" << s.netPay << "\n";
}

// Prints a list of employees as a table
// VIVA: A for loop prints one row per employee.
void printEmployees(Employee list[], int count) {
    for (int i = 0; i < count; i++) {
        cout << list[i].id << "  " << setw(22) << left << list[i].name << setw(13) << list[i].department
             << fixed << setprecision(0) << list[i].basicSalary << (list[i].active ? "" : "  (inactive)") << "\n";
    }
}

// Admin menu: loops until the admin chooses 0
// VIVA: A while loop shows the menu again and again, and switch runs the chosen option.
void adminMenu() {
    int choice = -1;
    while (choice != 0) {
        cout << "\n=== ADMIN MENU ===\n1. List employees (sorted)\n2. Search by name\n3. Add employee\n"
             << "4. Deactivate employee\n5. Enter attendance\n6. Run payroll\n7. View a payslip\n"
             << "8. Anomaly flags\n9. Leave requests\n0. Logout\n";
        choice = atoi(ask("Choice: ").c_str());
        string error;
        switch (choice) {
        case 1: {
            string by = ask("Sort by (name/salary/joinDate): ");
            sortEmployees(employees, empCount, by);
            printEmployees(employees, empCount);
            break;
        }
        case 2: {
            int found = 0;
            searchByName(employees, empCount, ask("Name contains: "), temp, found);
            printEmployees(temp, found);
            break;
        }
        case 3: {
            Employee e;
            e.id = nextEmployeeId(employees, empCount);
            e.name = ask("Name: ");
            e.department = ask("Department: ");
            e.designation = ask("Designation: ");
            e.basicSalary = atof(ask("Basic salary: ").c_str());
            e.phone = ask("Phone: ");
            e.joinDate = ask("Join date (YYYY-MM-DD): ");
            e.active = true;
            if (addEmployee(employees, empCount, e, error)) {
                saveEmployees("data/employees.csv", employees, empCount);
                cout << "Added " << e.id << "\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 4:
            if (deactivateEmployee(employees, empCount, ask("Employee ID: "), error)) {
                saveEmployees("data/employees.csv", employees, empCount);
                cout << "Done\n";
            } else cout << "Error: " << error << "\n";
            break;
        case 5: {
            Attendance a;
            a.empId = ask("Employee ID: ");
            a.month = ask("Month (YYYY-MM): ");
            a.presentDays = atoi(ask("Present days: ").c_str());
            a.absentDays = atoi(ask("Absent days: ").c_str());
            a.leaveDays = atoi(ask("Leave days: ").c_str());
            a.overtimeHours = atof(ask("Overtime hours: ").c_str());
            a.bonus = atof(ask("Bonus: ").c_str());
            if (saveAttendanceRecord(attendance, attCount, a, error)) {
                saveAttendance("data/attendance.csv", attendance, attCount);
                cout << "Saved\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 6: {
            int made = 0;
            string month = ask("Month (YYYY-MM): ");
            if (runPayroll(month, employees, empCount, attendance, attCount, payslips, payCount, made, error)) {
                savePayslips("data/payroll.csv", payslips, payCount);
                cout << "Payroll created for " << made << " employees\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 7: {
            string id = ask("Employee ID: ");          // ask one at a time so the order is fixed
            string month = ask("Month (YYYY-MM): ");
            int p = findPayslip(payslips, payCount, id, month);
            if (p == -1) cout << "Payslip not found\n";
            else printPayslip(payslips[p]);
            break;
        }
        case 8: {
            checkAnomalies(ask("Month (YYYY-MM): "), employees, empCount, attendance, attCount,
                           payslips, payCount, flags, flagCount);
            if (flagCount == 0) cout << "No flags\n";
            for (int i = 0; i < flagCount; i++) cout << "! " << flags[i].empId << ": " << flags[i].message << "\n";
            break;
        }
        case 9: {
            for (int i = 0; i < leaveCount; i++) {
                cout << leaves[i].id << ". " << leaves[i].empId << " " << leaves[i].fromDate << " to "
                     << leaves[i].toDate << " (" << leaves[i].days << " days) " << leaves[i].status << "\n";
            }
            int id = atoi(ask("ID to decide (0 to skip): ").c_str());
            if (id == 0) break;
            if (updateLeaveStatus(leaves, leaveCount, id, ask("Approved or Rejected: "), error)) {
                saveLeaves("data/leaves.csv", leaves, leaveCount);
                cout << "Updated\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 0: break;
        default: cout << "Invalid choice\n";
        }
    }
}

// Employee menu: only shows the logged-in employee's own data
// VIVA: Every option uses the empId from the login, so an employee can never see someone else's data.
void employeeMenu(User me) {
    int choice = -1;
    while (choice != 0) {
        cout << "\n=== EMPLOYEE MENU (" << me.empId << ") ===\n1. My payslips\n2. Request leave\n"
             << "3. My leave requests\n4. Change password\n0. Logout\n";
        choice = atoi(ask("Choice: ").c_str());
        string error;
        switch (choice) {
        case 1:
            for (int i = 0; i < payCount; i++) {
                if (payslips[i].empId == me.empId) printPayslip(payslips[i]);
            }
            break;
        case 2: {
            string from = ask("From (YYYY-MM-DD): ");
            string to = ask("To (YYYY-MM-DD): ");
            string reason = ask("Reason: ");
            if (createLeave(leaves, leaveCount, me.empId, from, to, reason, error)) {
                saveLeaves("data/leaves.csv", leaves, leaveCount);
                cout << "Request sent\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 3:
            for (int i = 0; i < leaveCount; i++) {
                if (leaves[i].empId == me.empId)
                    cout << leaves[i].fromDate << " to " << leaves[i].toDate << ": " << leaves[i].status << "\n";
            }
            break;
        case 4: {
            string oldPw = ask("Old password: ");
            string newPw = ask("New password: ");
            if (changePassword(users, userCount, me.username, oldPw, newPw, error)) {
                saveUsers("data/users.csv", users, userCount);
                cout << "Password changed\n";
            } else cout << "Error: " << error << "\n";
            break;
        }
        case 0: break;
        default: cout << "Invalid choice\n";
        }
    }
}

// Program start: load files, then keep asking for logins
// VIVA: main loads every CSV into arrays once, then a loop asks for a login and opens the right menu.
int main() {
    loadEmployees("data/employees.csv", employees, empCount);
    loadAttendance("data/attendance.csv", attendance, attCount);
    loadPayslips("data/payroll.csv", payslips, payCount);
    loadLeaves("data/leaves.csv", leaves, leaveCount);
    loadUsers("data/users.csv", users, userCount);
    cout << "Payroll Manager (console)  -  " << empCount << " employees loaded\n";
    while (true) {
        string username = ask("\nUsername (or 'quit'): ");
        if (username == "quit") break;
        string password = ask("Password: ");
        int index = -1;
        if (!checkLogin(users, userCount, username, password, index)) {
            cout << "Wrong username or password\n";
            continue;
        }
        if (users[index].role == "admin") adminMenu();
        else employeeMenu(users[index]);
    }
    return 0;
}
