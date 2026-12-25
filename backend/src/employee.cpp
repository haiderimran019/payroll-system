// =============================================================
// File: employee.cpp
// What it does: Add, edit, deactivate, search, filter and sort
//               employees stored in an array.
// Owner: Muzammil
// PF concepts: structs, arrays with a count, linear search,
//              bubble sort, input validation, loops
// =============================================================
#include "employee.h"
#include "leave.h"
#include <cstdlib>
#include <cctype>

// Makes every letter small, e.g. "Ali" -> "ali"
// Input: text  Returns: lower-case copy
// VIVA: I loop over each character and use tolower so searching ignores capital letters.
string toLowerText(string text) {
    for (int i = 0; i < (int)text.length(); i++) {
        text[i] = tolower(text[i]);
    }
    return text;
}

// Checks that an employee's data makes sense
// Inputs: the employee, error (filled if something is wrong)
// Returns: true if valid
// VIVA: Each if-statement checks one rule and sets a clear error message if it fails.
bool validateEmployee(Employee e, string &error) {
    if (e.name == "") { error = "Name cannot be empty"; return false; }
    if (e.department == "") { error = "Department cannot be empty"; return false; }
    if (e.designation == "") { error = "Designation cannot be empty"; return false; }
    if (e.basicSalary <= 0) { error = "Basic salary must be more than 0"; return false; }
    if (e.phone == "") { error = "Phone cannot be empty"; return false; }
    if (!isValidDate(e.joinDate)) {
        error = "Join date must be a real date like YYYY-MM-DD";
        return false;
    }
    return true;
}

// Linear search: finds the position of an employee by ID
// Inputs: array, count, the ID to find
// Returns: index in the array, or -1 if not found
// VIVA: I check every employee one by one until the ID matches; -1 means not found.
int findEmployeeIndex(Employee list[], int count, string id) {
    for (int i = 0; i < count; i++) {
        if (list[i].id == id) {
            return i;
        }
    }
    return -1;
}

// Makes the next free ID, e.g. after EMP050 comes EMP051
// Returns: the new ID as text
// VIVA: I find the biggest number used so far and add one, then pad it with zeros.
string nextEmployeeId(Employee list[], int count) {
    int biggest = 0;
    for (int i = 0; i < count; i++) {
        int number = atoi(list[i].id.substr(3).c_str());  // "EMP012" -> 12
        if (number > biggest) biggest = number;
    }
    string digits = to_string(biggest + 1);
    while (digits.length() < 3) digits = "0" + digits;
    return "EMP" + digits;
}

// Adds a new employee at the end of the array
// Inputs: array, count (increased by 1), new employee, error
// Returns: true if added
// VIVA: I validate, make sure the ID is not already used, then copy the struct into the next free slot.
bool addEmployee(Employee list[], int &count, Employee newEmp, string &error) {
    if (count >= MAX_EMPLOYEES) { error = "Employee list is full"; return false; }
    if (!validateEmployee(newEmp, error)) return false;
    if (findEmployeeIndex(list, count, newEmp.id) != -1) {
        error = "An employee with ID " + newEmp.id + " already exists";
        return false;
    }
    list[count] = newEmp;
    count++;
    return true;
}

// Changes an existing employee's details (the ID never changes)
// Returns: true if updated
// VIVA: I find the employee with linear search and overwrite the fields with the new values.
bool editEmployee(Employee list[], int count, string id, Employee updated, string &error) {
    int index = findEmployeeIndex(list, count, id);
    if (index == -1) { error = "Employee not found"; return false; }
    updated.id = id;                       // keep the same ID
    updated.active = list[index].active;   // editing does not change active status
    if (!validateEmployee(updated, error)) return false;
    list[index] = updated;
    return true;
}

// Soft delete: marks an employee as inactive but keeps their history
// Returns: true if done
// VIVA: I don't remove the record, I just set active to false so old payslips still make sense.
bool deactivateEmployee(Employee list[], int count, string id, string &error) {
    int index = findEmployeeIndex(list, count, id);
    if (index == -1) { error = "Employee not found"; return false; }
    if (!list[index].active) { error = "Employee is already inactive"; return false; }
    list[index].active = false;
    return true;
}

// Checks if a login may still be used: admins always, employees only while they are active
// VIVA: I look up the employee behind the login, so deactivating someone also stops their login.
bool isActiveUser(User user, Employee list[], int count) {
    if (user.role == "admin") return true;
    int index = findEmployeeIndex(list, count, user.empId);
    return index != -1 && list[index].active;
}

// Copies every employee whose name contains the text into result[]
// VIVA: I compare lower-case versions and use find to check if the text appears in the name.
void searchByName(Employee list[], int count, string text, Employee result[], int &resultCount) {
    resultCount = 0;
    string wanted = toLowerText(text);
    for (int i = 0; i < count; i++) {
        string name = toLowerText(list[i].name);
        if (wanted == "" || name.find(wanted) != string::npos) {
            result[resultCount] = list[i];
            resultCount++;
        }
    }
}

// Copies every employee in one department into result[]
// VIVA: A simple loop with an if keeps only the employees from the chosen department.
void filterByDepartment(Employee list[], int count, string dept, Employee result[], int &resultCount) {
    resultCount = 0;
    for (int i = 0; i < count; i++) {
        if (dept == "" || list[i].department == dept) {
            result[resultCount] = list[i];
            resultCount++;
        }
    }
}

// Decides if employee a should come after employee b
// VIVA: This one function holds the three sort rules so the bubble sort stays short.
bool shouldSwap(Employee a, Employee b, string sortBy) {
    if (sortBy == "salary") return a.basicSalary < b.basicSalary;   // high to low
    if (sortBy == "joinDate") return a.joinDate > b.joinDate;       // oldest first
    return toLowerText(a.name) > toLowerText(b.name);               // A to Z
}

// Bubble sort by "name", "salary" (high to low) or "joinDate"
// VIVA: Bubble sort compares neighbours and swaps them; after each pass the biggest one has bubbled to the end.
void sortEmployees(Employee list[], int count, string sortBy) {
    for (int pass = 0; pass < count - 1; pass++) {
        for (int i = 0; i < count - 1 - pass; i++) {
            if (shouldSwap(list[i], list[i + 1], sortBy)) {
                Employee temp = list[i];
                list[i] = list[i + 1];
                list[i + 1] = temp;
            }
        }
    }
}
