// =============================================================
// File: attendance.h
// What it does: Declares attendance functions.
// Owner: Bilal
// PF concepts: structs, arrays, loops
// =============================================================
#ifndef ATTENDANCE_H
#define ATTENDANCE_H

#include "models.h"

bool isValidMonth(string month);
bool validateAttendance(Attendance a, string &error);
int findAttendanceIndex(Attendance list[], int count, string empId, string month);
bool saveAttendanceRecord(Attendance list[], int &count, Attendance a, string &error);
void getAttendanceByMonth(Attendance list[], int count, string month, Attendance result[], int &resultCount);
string latestAttendanceMonth(Attendance list[], int count);

#endif
