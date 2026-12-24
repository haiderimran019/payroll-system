// =============================================================
// File: employee.h
// What it does: Declares employee management functions.
// Owner: Muzammil
// PF concepts: structs, arrays, linear search, bubble sort
// =============================================================
#ifndef EMPLOYEE_H
#define EMPLOYEE_H

#include "models.h"

string toLowerText(string text);
bool validateEmployee(Employee e, string &error);
int findEmployeeIndex(Employee list[], int count, string id);
string nextEmployeeId(Employee list[], int count);
bool addEmployee(Employee list[], int &count, Employee newEmp, string &error);
bool editEmployee(Employee list[], int count, string id, Employee updated, string &error);
bool deactivateEmployee(Employee list[], int count, string id, string &error);
bool isActiveUser(User user, Employee list[], int count);
void searchByName(Employee list[], int count, string text, Employee result[], int &resultCount);
void filterByDepartment(Employee list[], int count, string dept, Employee result[], int &resultCount);
void sortEmployees(Employee list[], int count, string sortBy);

#endif
