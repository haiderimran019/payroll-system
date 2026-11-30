// =============================================================
// File: test_storage.cpp
// What it does: Tests that the CSV files load and save correctly.
// Owner: Daud
// PF concepts: functions, file handling, conditionals
// Build: g++ -std=c++17 -Iinclude tests/test_storage.cpp src/storage.cpp -o tests/storage_test
// Run from the backend folder: ./tests/storage_test
// =============================================================
#include "storage.h"
#include <iostream>

int passed = 0, failed = 0;

// Prints PASS or FAIL for one check
// VIVA: Each test calls check with a true/false result and a name, so we can see what broke.
void check(bool ok, string name) {
    if (ok) { cout << "PASS: " << name << endl; passed++; }
    else    { cout << "FAIL: " << name << endl; failed++; }
}

Employee employees[MAX_EMPLOYEES];
Attendance attendance[MAX_ATTENDANCE];
Payslip payslips[MAX_PAYSLIPS];
LeaveRequest leaves[MAX_LEAVES];
User users[MAX_USERS];

// Runs all storage tests
// VIVA: I load the seed files, check the counts, save a copy and load it again to see nothing changed.
int main() {
    int ec = 0, ac = 0, pc = 0, lc = 0, uc = 0;
    check(loadEmployees("data/employees.csv", employees, ec), "employees.csv opens");
    check(ec == 50, "50 employees loaded");
    check(employees[0].id == "EMP001", "first employee is EMP001");
    check(loadAttendance("data/attendance.csv", attendance, ac) && ac > 0, "attendance loads");
    check(loadPayslips("data/payroll.csv", payslips, pc) && pc > 0, "payroll loads");
    check(loadLeaves("data/leaves.csv", leaves, lc) && lc == 8, "8 leave requests loaded");
    check(loadUsers("data/users.csv", users, uc) && users[0].role == "admin", "admin user loads");

    int missingCount = 99;
    check(!loadEmployees("data/does_not_exist.csv", employees, missingCount) && missingCount == 0,
          "missing file gives empty list");

    // Save and reload: data must come back the same
    loadEmployees("data/employees.csv", employees, ec);
    employees[0].name = "Test, Name";  // comma must be cleaned
    check(saveEmployees("/tmp/test_employees.csv", employees, ec), "save employees");
    int again = 0;
    loadEmployees("/tmp/test_employees.csv", employees, again);
    check(again == ec, "same count after reload");
    check(employees[0].name == "Test  Name", "comma replaced by space");

    string parts[5];
    check(splitLine("a,b,c", parts, 5) == 3 && parts[2] == "c", "splitLine cuts 3 parts");
    cout << passed << " passed, " << failed << " failed" << endl;
    return failed == 0 ? 0 : 1;
}
