// =============================================================
// File: console_main.cpp
// What it does: Starts the console (text menu) version of the
//               payroll system: loads the files, asks for a login
//               and shows the employee menu. The admin menu is in
//               console_admin.cpp.
// Owner: Bilal
// PF concepts: menu with switch, loops, input validation,
//              arrays, cin/cout, calling functions from other files
// =============================================================
#include "console.h"
#include "storage.h"
#include "employee.h"
#include "leave.h"
#include "auth.h"
#include <iostream>
#include <iomanip>
#include <cstdlib>
#include <cctype>

Employee employees[MAX_EMPLOYEES];     int empCount = 0;
Attendance attendance[MAX_ATTENDANCE]; int attCount = 0;
Payslip payslips[MAX_PAYSLIPS];        int payCount = 0;
LeaveRequest leaves[MAX_LEAVES];       int leaveCount = 0;
User users[MAX_USERS];                 int userCount = 0;

// Reads a whole line of text after showing a question
// VIVA: getline reads a full line so names with spaces work. If the input has ended (Ctrl+D), the program stops.
string ask(string question) {
    cout << question;
    string answer;
    if (!getline(cin, answer)) {
        cout << "\nInput ended. Goodbye!\n";
        exit(0);   // without this, the menus would repeat the same question forever
    }
    return answer;
}

// Checks that text contains only digits (and maybe one dot / a minus sign)
// VIVA: I loop over each character; a letter means the input is not a number.
bool isNumberText(string text, bool allowDot) {
    if (text == "") return false;
    int dots = 0, digits = 0;
    for (int i = 0; i < (int)text.length(); i++) {
        if (text[i] == '-' && i == 0) continue;
        if (text[i] == '.' && allowDot) { dots++; continue; }
        if (!isdigit(text[i])) return false;
        digits++;
    }
    return digits > 0 && dots <= 1;   // "-" or "." alone is not a number
}

// Keeps asking until the user types a whole number between min and max
// VIVA: A while loop repeats the question until the input is valid, so wrong input never crashes the menu.
int askInt(string question, int minValue, int maxValue) {
    while (true) {
        string text = ask(question);
        if (isNumberText(text, false)) {
            int value = atoi(text.c_str());
            if (value >= minValue && value <= maxValue) return value;
        }
        cout << "  Invalid input. Please enter a number from " << minValue << " to " << maxValue << ".\n";
    }
}

// Keeps asking until the user types a number that is at least minValue
// VIVA: Same idea as askInt but allows decimals, used for salary, overtime and bonus.
double askDouble(string question, double minValue) {
    while (true) {
        string text = ask(question);
        if (isNumberText(text, true)) {
            double value = atof(text.c_str());
            if (value >= minValue) return value;
        }
        cout << "  Invalid input. Please enter a number of at least " << minValue << ".\n";
    }
}

// Prints a separator line
// VIVA: A small helper so every screen looks the same.
void printLine() {
    cout << "------------------------------------------------------------\n";
}

// Prints one payslip neatly
// VIVA: setw lines the numbers up in columns so the payslip is easy to read.
void printPayslip(Payslip s) {
    cout << fixed << setprecision(2) << left;
    printLine();
    cout << "PAYSLIP  " << s.empId << "  for " << s.month << "\n";
    printLine();
    cout << setw(24) << "Basic" << s.basic << "\n";
    cout << setw(24) << "House rent (45%)" << s.houseRent << "\n";
    cout << setw(24) << "Medical (10%)" << s.medical << "\n";
    cout << setw(24) << "Conveyance" << s.conveyance << "\n";
    cout << setw(24) << "Overtime" << s.overtimePay << "\n";
    cout << setw(24) << "Bonus" << s.bonus << "\n";
    cout << setw(24) << "GROSS PAY" << s.gross << "\n";
    cout << setw(24) << "Absent deduction" << s.absentDeduction << "\n";
    cout << setw(24) << "Provident fund (5%)" << s.providentFund << "\n";
    cout << setw(24) << "Tax (simplified)" << s.tax << "\n";
    cout << setw(24) << "Total deductions" << s.totalDeductions << "\n";
    cout << setw(24) << "NET PAY" << s.netPay << "\n";
    printLine();
}

// Prints a list of employees as a table
// VIVA: A for loop prints one row per employee; setw keeps the columns straight.
void printEmployees(Employee list[], int count) {
    if (count == 0) { cout << "  No employees found.\n"; return; }
    cout << left << setw(8) << "ID" << setw(22) << "Name" << setw(13) << "Department"
         << setw(12) << "Salary" << "Status\n";
    printLine();
    for (int i = 0; i < count; i++) {
        cout << setw(8) << list[i].id << setw(22) << list[i].name << setw(13) << list[i].department
             << setw(12) << fixed << setprecision(0) << list[i].basicSalary
             << (list[i].active ? "Active" : "Inactive") << "\n";
    }
    cout << count << " employee(s)\n";
}

// Employee menu: only shows the logged-in employee's own data
// VIVA: Every option uses the empId from the login, so an employee can never see someone else's data.
void employeeMenu(User me) {
    int choice = -1;
    while (choice != 0) {
        cout << "\n=== EMPLOYEE MENU (" << me.empId << ") ===\n1. My payslips\n2. Request leave\n"
             << "3. My leave requests\n4. Change password\n0. Logout\n";
        choice = askInt("Choice: ", 0, 4);
        string error;
        switch (choice) {
        case 1: {
            int shown = 0;
            for (int i = 0; i < payCount; i++) {
                if (payslips[i].empId == me.empId) { printPayslip(payslips[i]); shown++; }
            }
            if (shown == 0) cout << "  You have no payslips yet.\n";
            break;
        }
        case 2: {
            string from = ask("From (YYYY-MM-DD): ");
            string to = ask("To (YYYY-MM-DD): ");
            string reason = ask("Reason: ");
            if (createLeave(leaves, leaveCount, me.empId, from, to, reason, error)) {
                saveLeaves("data/leaves.csv", leaves, leaveCount);
                cout << "  Request sent (" << leaves[leaveCount - 1].days << " days, Pending).\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
        case 3: {
            int shown = 0;
            for (int i = 0; i < leaveCount; i++) {
                if (leaves[i].empId != me.empId) continue;
                cout << "  " << leaves[i].fromDate << " to " << leaves[i].toDate << " (" << leaves[i].days
                     << " days): " << leaves[i].status << "\n";
                shown++;
            }
            if (shown == 0) cout << "  No leave requests yet.\n";
            break;
        }
        case 4: {
            string oldPw = ask("Old password: ");
            string newPw = ask("New password: ");
            if (changePassword(users, userCount, me.username, oldPw, newPw, error)) {
                saveUsers("data/users.csv", users, userCount);
                cout << "  Password changed.\n";
            } else cout << "  Error: " << error << "\n";
            break;
        }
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
    printLine();
    cout << "  EMPLOYEE PAYROLL MANAGEMENT SYSTEM  (" << empCount << " employees loaded)\n";
    printLine();
    while (true) {
        string username = ask("\nUsername (or 'quit' to exit): ");
        if (username == "quit") break;
        string password = ask("Password: ");
        int index = -1;
        if (!checkLogin(users, userCount, username, password, index)) {
            cout << "  Wrong username or password.\n";
            continue;
        }
        if (!isActiveUser(users[index], employees, empCount)) {
            cout << "  This account is no longer active.\n";
            continue;
        }
        if (users[index].role == "admin") adminMenu();
        else employeeMenu(users[index]);
    }
    cout << "Goodbye!\n";
    return 0;
}
