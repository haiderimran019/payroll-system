// =============================================================
// File: anomaly.h
// What it does: Declares the anomaly (warning flag) checks.
// Owner: Fahad
// PF concepts: conditionals, loops, nested loops
// =============================================================
#ifndef ANOMALY_H
#define ANOMALY_H

#include "models.h"

string previousMonth(string month);
void checkAnomalies(string month, Employee employees[], int empCount, Attendance attendance[],
                    int attCount, Payslip payslips[], int payCount, Flag flags[], int &flagCount);

#endif
