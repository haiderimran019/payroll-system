// =============================================================
// File: test_attendance.cpp
// What it does: Tests attendance (26-day rule) and leave requests.
// Owner: Bilal
// PF concepts: arrays, structs, functions
// Build: g++ -std=c++17 -Iinclude tests/test_attendance.cpp src/attendance.cpp src/leave.cpp -o tests/attendance_test
// =============================================================
#include "attendance.h"
#include "leave.h"
#include <iostream>

int passed = 0, failed = 0;

// Prints PASS or FAIL for one check
// VIVA: Each test calls check with a true/false result and a name, so we can see what broke.
void check(bool ok, string name) {
    if (ok) { cout << "PASS: " << name << endl; passed++; }
    else    { cout << "FAIL: " << name << endl; failed++; }
}

Attendance records[MAX_ATTENDANCE];
LeaveRequest leaves[MAX_LEAVES];
LeaveRequest mine[MAX_LEAVES];

// Runs all attendance and leave tests
// VIVA: I check the 26-day rule, add-or-update logic and the leave approval flow.
int main() {
    int count = 0;
    string error;
    Attendance a = {"EMP001", "2026-11", 24, 1, 1, 5, 0};
    check(saveAttendanceRecord(records, count, a, error), "valid attendance saved");
    a.presentDays = 25;  // now 25 + 1 + 1 = 27
    check(!saveAttendanceRecord(records, count, a, error), "27 days refused");
    a.presentDays = 23; a.absentDays = 2;
    check(saveAttendanceRecord(records, count, a, error) && count == 1, "same month updates, not adds");
    check(records[0].absentDays == 2, "update stored");
    a.month = "2026-13";
    check(!saveAttendanceRecord(records, count, a, error), "invalid month refused");
    check(isValidMonth("2026-09") && !isValidMonth("2026/09"), "month format check");
    check(findAttendanceIndex(records, count, "EMP001", "2026-11") == 0, "find record");
    check(latestAttendanceMonth(records, count) == "2026-11", "latest month");

    check(isValidDate("2028-02-29") && !isValidDate("2027-02-29") && !isValidDate("2026-04-31"), "only real dates accepted");
    check(dayNumber("2028-01-01") - dayNumber("2027-12-31") == 1, "one day over new year in a leap year");
    check(dayNumber("2028-03-01") - dayNumber("2028-02-28") == 2, "29 February is counted");

    int lc = 0;
    check(createLeave(leaves, lc, "EMP001", "2026-12-01", "2026-12-03", "Trip", error), "leave created");
    check(leaves[0].days == 3 && leaves[0].status == "Pending", "3 days and Pending");
    check(!createLeave(leaves, lc, "EMP001", "2026-12-05", "2026-12-01", "Bad", error), "end before start refused");
    check(createLeave(leaves, lc, "EMP002", "2026-12-10", "2026-12-10", "Doctor", error), "second leave");
    check(countPendingLeaves(leaves, lc) == 2, "2 pending");
    check(updateLeaveStatus(leaves, lc, 1, "Approved", error), "approve works");
    check(!updateLeaveStatus(leaves, lc, 1, "Rejected", error), "cannot change after decision");
    int mc = 0;
    getLeavesForEmployee(leaves, lc, "EMP002", mine, mc);
    check(mc == 1 && mine[0].id == 2, "list by employee");

    cout << passed << " passed, " << failed << " failed" << endl;
    return failed == 0 ? 0 : 1;
}
