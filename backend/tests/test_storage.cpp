// =============================================================
// File: test_storage.cpp
// What it does: Tests that the CSV files load and save correctly,
//               plus the login and password functions.
// Owner: Daud
// PF concepts: functions, file handling, conditionals
// Build: g++ -std=c++17 -Iinclude tests/test_storage.cpp src/storage.cpp src/auth.cpp -o tests/storage_test
// Run from the backend folder: ./tests/storage_test
// =============================================================
#include "storage.h"
#include "auth.h"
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
    // Login and password tests (auth.cpp)
    loadUsers("data/users.csv", users, uc);
    int who = -1;
    check(checkLogin(users, uc, "admin", "admin123", who) && users[who].role == "admin", "admin login works");
    check(checkLogin(users, uc, "emp001", "pass123", who) && users[who].empId == "EMP001", "emp001 login works");
    check(!checkLogin(users, uc, "admin", "wrong", who), "wrong password refused");
    check(!checkLogin(users, uc, "nobody", "pass123", who), "unknown user refused");
    check(hashPassword("abc") == hashPassword("abc") && hashPassword("abc") != "abc", "hash is stable and not plain");
    string error;
    check(!changePassword(users, uc, "emp001", "pass123", "123", error), "short new password refused");
    check(changePassword(users, uc, "emp001", "pass123", "newpass1", error), "password changed");
    check(checkLogin(users, uc, "emp001", "newpass1", who), "login with new password");
    check(makeToken().length() == 32, "token has 32 characters");
    cout << passed << " passed, " << failed << " failed" << endl;
    return failed == 0 ? 0 : 1;
}
