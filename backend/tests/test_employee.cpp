// =============================================================
// File: test_employee.cpp
// What it does: Tests add, edit, deactivate, search and sort.
// Owner: Muzammil
// PF concepts: arrays, structs, functions
// Build: g++ -std=c++17 -Iinclude tests/test_employee.cpp src/employee.cpp src/leave.cpp -o tests/employee_test
// =============================================================
#include "employee.h"
#include <iostream>

int passed = 0, failed = 0;

// Prints PASS or FAIL for one check
// VIVA: Each test calls check with a true/false result and a name, so we can see what broke.
void check(bool ok, string name) {
    if (ok) { cout << "PASS: " << name << endl; passed++; }
    else    { cout << "FAIL: " << name << endl; failed++; }
}

// Makes a valid sample employee for testing
// VIVA: A helper so every test starts from the same correct data.
Employee sample(string id, string name, double salary, string joinDate) {
    Employee e;
    e.id = id; e.name = name; e.department = "Engineering"; e.designation = "Engineer";
    e.basicSalary = salary; e.phone = "0300-1234567"; e.joinDate = joinDate; e.active = true;
    return e;
}

Employee list[MAX_EMPLOYEES];
Employee result[MAX_EMPLOYEES];

// Runs all employee tests
// VIVA: I add three employees, then test validation, search, sort and soft delete.
int main() {
    int count = 0;
    string error;
    check(addEmployee(list, count, sample("EMP001", "Zara Khan", 50000, "2020-01-01"), error), "add first");
    check(addEmployee(list, count, sample("EMP002", "Ali Raza", 90000, "2019-05-05"), error), "add second");
    check(addEmployee(list, count, sample("EMP003", "Maha Butt", 70000, "2022-03-03"), error), "add third");
    check(!addEmployee(list, count, sample("EMP001", "Copy", 1000, "2020-01-01"), error), "duplicate ID refused");
    check(!addEmployee(list, count, sample("EMP009", "", 1000, "2020-01-01"), error), "empty name refused");
    check(!addEmployee(list, count, sample("EMP009", "Neg", -5, "2020-01-01"), error), "negative salary refused");
    check(!addEmployee(list, count, sample("EMP009", "Date", 1000, "20,1-0a-zz"), error), "join date with letters refused");
    check(!addEmployee(list, count, sample("EMP009", "Date", 1000, "2020-02-30"), error), "30 February refused");
    check(count == 3, "count is 3");
    check(findEmployeeIndex(list, count, "EMP002") == 1, "linear search finds EMP002");
    check(findEmployeeIndex(list, count, "EMP999") == -1, "missing ID gives -1");
    check(nextEmployeeId(list, count) == "EMP004", "next ID is EMP004");

    int found = 0;
    searchByName(list, count, "ali", result, found);
    check(found == 1 && result[0].id == "EMP002", "search ignores capital letters");

    sortEmployees(list, count, "name");
    check(list[0].name == "Ali Raza" && list[2].name == "Zara Khan", "bubble sort by name");
    sortEmployees(list, count, "salary");
    check(list[0].basicSalary == 90000, "bubble sort by salary high to low");
    sortEmployees(list, count, "joinDate");
    check(list[0].joinDate == "2019-05-05", "bubble sort by join date");

    Employee changed = sample("", "Ali Raza", 95000, "2019-05-05");
    check(editEmployee(list, count, "EMP002", changed, error), "edit works");
    check(list[findEmployeeIndex(list, count, "EMP002")].basicSalary == 95000, "salary updated");
    check(deactivateEmployee(list, count, "EMP003", error), "deactivate works");
    check(!deactivateEmployee(list, count, "EMP003", error), "cannot deactivate twice");
    User admin = {"admin", "", "admin", ""}, active = {"emp002", "", "employee", "EMP002"}, left = {"emp003", "", "employee", "EMP003"};
    check(isActiveUser(admin, list, count) && isActiveUser(active, list, count), "admin and active employee may log in");
    check(!isActiveUser(left, list, count), "deactivated employee may not log in");

    cout << passed << " passed, " << failed << " failed" << endl;
    return failed == 0 ? 0 : 1;
}
