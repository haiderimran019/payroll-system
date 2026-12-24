// =============================================================
// File: leave.cpp
// What it does: Creates leave requests, approves/rejects them and
//               lists an employee's leaves.
// Owner: Bilal
// PF concepts: structs, arrays, loops, conditionals, arithmetic
// =============================================================
#include "leave.h"
#include <cctype>
#include <cstdlib>

// True if the year has a 29 February
// VIVA: A leap year divides by 4, except centuries, which must divide by 400 (2000 yes, 2100 no).
bool isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

// Gives the number of days in one month, e.g. 28 or 29 for February
// VIVA: An array holds the normal lengths, and February gets one extra day in a leap year.
int daysInMonth(int year, int month) {
    int days[12] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    if (month == 2 && isLeapYear(year)) return 29;
    return days[month - 1];
}

// Checks a date looks like "YYYY-MM-DD" and really exists (so 2026-02-31 is refused)
// VIVA: I check the length, the two dashes, that the month is 1-12 and that the month has that many days.
bool isValidDate(string date) {
    if (date.length() != 10 || date[4] != '-' || date[7] != '-') return false;
    for (int i = 0; i < 10; i++) {
        if (i != 4 && i != 7 && !isdigit(date[i])) return false;
    }
    int year = atoi(date.substr(0, 4).c_str());
    int month = atoi(date.substr(5, 2).c_str());
    int day = atoi(date.substr(8, 2).c_str());
    if (month < 1 || month > 12) return false;
    return day >= 1 && day <= daysInMonth(year, month);
}

// Turns a date into a day count so two dates can be subtracted
// Input: "YYYY-MM-DD"  Returns: number of days since the start of year 1
// VIVA: I add up days for the years, the months before this month, and the day itself.
int dayNumber(string date) {
    int year = atoi(date.substr(0, 4).c_str());
    int month = atoi(date.substr(5, 2).c_str());
    int day = atoi(date.substr(8, 2).c_str());
    int past = year - 1;   // full years before this one, plus one extra day for each leap year
    int total = past * 365 + past / 4 - past / 100 + past / 400;
    for (int m = 1; m < month; m++) {
        total += daysInMonth(year, m);
    }
    return total + day;
}

// Creates a new Pending leave request
// Inputs: array, count (grows by 1), employee, dates, reason, error
// Returns: true if created
// VIVA: I validate the dates, count the days between them, give it the next ID and set status to Pending.
bool createLeave(LeaveRequest list[], int &count, string empId, string fromDate,
                 string toDate, string reason, string &error) {
    if (count >= MAX_LEAVES) { error = "Leave list is full"; return false; }
    if (!isValidDate(fromDate) || !isValidDate(toDate)) {
        error = "Dates must be real dates like YYYY-MM-DD";
        return false;
    }
    int days = dayNumber(toDate) - dayNumber(fromDate) + 1;  // both days count
    if (days < 1) { error = "End date must be on or after the start date"; return false; }
    if (days > 30) { error = "A single leave cannot be longer than 30 days"; return false; }
    if (reason == "") { error = "Please give a reason"; return false; }

    int biggestId = 0;  // find the next free ID
    for (int i = 0; i < count; i++) {
        if (list[i].id > biggestId) biggestId = list[i].id;
    }
    list[count].id = biggestId + 1;
    list[count].empId = empId;
    list[count].fromDate = fromDate;
    list[count].toDate = toDate;
    list[count].days = days;
    list[count].reason = reason;
    list[count].status = "Pending";
    count++;
    return true;
}

// Approves or rejects a Pending leave request
// Returns: true if changed
// VIVA: I find the request by ID, check it is still Pending, then change its status.
bool updateLeaveStatus(LeaveRequest list[], int count, int id, string status, string &error) {
    if (status != "Approved" && status != "Rejected") {
        error = "Status must be Approved or Rejected";
        return false;
    }
    for (int i = 0; i < count; i++) {
        if (list[i].id == id) {
            if (list[i].status != "Pending") {
                error = "This request was already " + list[i].status;
                return false;
            }
            list[i].status = status;
            return true;
        }
    }
    error = "Leave request not found";
    return false;
}

// Copies one employee's leave requests into result[]
// VIVA: A loop keeps only the requests whose empId matches the logged-in employee.
void getLeavesForEmployee(LeaveRequest list[], int count, string empId, LeaveRequest result[], int &resultCount) {
    resultCount = 0;
    for (int i = 0; i < count; i++) {
        if (list[i].empId == empId) {
            result[resultCount] = list[i];
            resultCount++;
        }
    }
}

// Counts how many requests are still waiting for a decision
// VIVA: A counter goes up by one for every request with status Pending.
int countPendingLeaves(LeaveRequest list[], int count) {
    int pending = 0;
    for (int i = 0; i < count; i++) {
        if (list[i].status == "Pending") pending++;
    }
    return pending;
}
