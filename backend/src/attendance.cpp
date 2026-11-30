// =============================================================
// File: attendance.cpp
// What it does: Adds or updates monthly attendance and finds
//               attendance records by month or employee.
// Owner: Bilal
// PF concepts: structs, arrays, loops, conditionals, validation
// =============================================================
#include "attendance.h"
#include <cctype>
#include <cstdlib>

// Checks a month looks like "YYYY-MM" with a month from 01 to 12
// Returns: true if valid
// VIVA: I check the length, the dash position, that the rest are digits, and the month number range.
bool isValidMonth(string month) {
    if (month.length() != 7 || month[4] != '-') return false;
    for (int i = 0; i < 7; i++) {
        if (i != 4 && !isdigit(month[i])) return false;
    }
    int monthNumber = atoi(month.substr(5, 2).c_str());
    return monthNumber >= 1 && monthNumber <= 12;
}

// Checks one attendance record follows the rules
// Returns: true if valid, otherwise fills error
// VIVA: The most important rule is present + absent + leave must equal 26 working days.
bool validateAttendance(Attendance a, string &error) {
    if (a.empId == "") { error = "Employee ID is missing"; return false; }
    if (!isValidMonth(a.month)) { error = "Month must look like YYYY-MM"; return false; }
    if (a.presentDays < 0 || a.absentDays < 0 || a.leaveDays < 0) {
        error = "Days cannot be negative";
        return false;
    }
    if (a.overtimeHours < 0) { error = "Overtime hours cannot be negative"; return false; }
    if (a.bonus < 0) { error = "Bonus cannot be negative"; return false; }
    int total = a.presentDays + a.absentDays + a.leaveDays;
    if (total != WORKING_DAYS) {
        error = "Present + absent + leave must add up to " + to_string(WORKING_DAYS) +
                " (now " + to_string(total) + ")";
        return false;
    }
    return true;
}

// Linear search for one employee's record in one month
// Returns: index, or -1 if not found
// VIVA: I loop through all records and return the position where both employee and month match.
int findAttendanceIndex(Attendance list[], int count, string empId, string month) {
    for (int i = 0; i < count; i++) {
        if (list[i].empId == empId && list[i].month == month) {
            return i;
        }
    }
    return -1;
}

// Adds a new record, or updates it if that employee/month already exists
// Inputs: array, count (may grow by 1), the record, error
// Returns: true if saved
// VIVA: If the record exists I overwrite it, otherwise I add it at the end of the array.
bool saveAttendanceRecord(Attendance list[], int &count, Attendance a, string &error) {
    if (!validateAttendance(a, error)) return false;
    int index = findAttendanceIndex(list, count, a.empId, a.month);
    if (index != -1) {
        list[index] = a;   // update existing
        return true;
    }
    if (count >= MAX_ATTENDANCE) { error = "Attendance list is full"; return false; }
    list[count] = a;       // add new
    count++;
    return true;
}

// Copies all records of one month into result[]
// VIVA: A loop with one if-statement keeps only the records whose month matches.
void getAttendanceByMonth(Attendance list[], int count, string month, Attendance result[], int &resultCount) {
    resultCount = 0;
    for (int i = 0; i < count; i++) {
        if (list[i].month == month) {
            result[resultCount] = list[i];
            resultCount++;
        }
    }
}

// Finds the newest month that has any attendance, e.g. "2026-11"
// VIVA: "YYYY-MM" text sorts the same way as dates, so the biggest string is the latest month.
string latestAttendanceMonth(Attendance list[], int count) {
    string latest = "";
    for (int i = 0; i < count; i++) {
        if (list[i].month > latest) latest = list[i].month;
    }
    return latest;
}
