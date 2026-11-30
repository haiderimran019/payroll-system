// =============================================================
// File: leave.h
// What it does: Declares leave request functions.
// Owner: Bilal
// PF concepts: structs, arrays, loops
// =============================================================
#ifndef LEAVE_H
#define LEAVE_H

#include "models.h"

bool isValidDate(string date);
int dayNumber(string date);
bool createLeave(LeaveRequest list[], int &count, string empId, string fromDate,
                 string toDate, string reason, string &error);
bool updateLeaveStatus(LeaveRequest list[], int count, int id, string status, string &error);
void getLeavesForEmployee(LeaveRequest list[], int count, string empId, LeaveRequest result[], int &resultCount);
int countPendingLeaves(LeaveRequest list[], int count);

#endif
