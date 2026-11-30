// =============================================================
// File: storage.cpp
// What it does: Reads the CSV files into arrays when the program
//               starts, and writes the arrays back after changes.
// Owner: Daud
// PF concepts: file handling (fstream), string parsing
//              (stringstream), loops, arrays, pass-by-reference
// =============================================================
#include "storage.h"
#include <fstream>
#include <sstream>
#include <iomanip>
#include <cstdlib>

// Splits one CSV line like "a,b,c" into parts[0]="a", parts[1]="b"...
// Inputs: the line, an array to fill, the size of that array
// Returns: how many parts were found
// VIVA: I put the line in a stringstream and use getline with a comma to cut it into pieces.
int splitLine(string line, string parts[], int maxParts) {
    stringstream ss(line);
    string piece;
    int count = 0;
    while (getline(ss, piece, ',') && count < maxParts) {
        parts[count] = piece;
        count++;
    }
    return count;
}

// Replaces commas with spaces so text never breaks the CSV columns
// Input: any text  Returns: the same text without commas
// VIVA: A comma inside a name would create an extra column, so I swap it for a space.
string cleanText(string text) {
    for (int i = 0; i < (int)text.length(); i++) {
        if (text[i] == ',' || text[i] == '\n' || text[i] == '\r') {
            text[i] = ' ';
        }
    }
    return text;
}

// Turns a string into a number, or 0 if the text is empty
// VIVA: atof converts text like "120.50" into the number 120.50.
double toNumber(string text) {
    return atof(text.c_str());
}

// Loads employees.csv into the array
// Inputs: file path, array to fill, count (set by this function)
// Returns: true if the file opened, false if it is missing
// VIVA: I skip the header row, then read each line, split it and copy the parts into a struct.
bool loadEmployees(string path, Employee list[], int &count) {
    count = 0;
    ifstream file(path);
    if (!file.is_open()) {
        return false;   // file missing: start with an empty list
    }
    string line;
    getline(file, line);  // skip header row
    while (getline(file, line) && count < MAX_EMPLOYEES) {
        string p[8];
        if (splitLine(line, p, 8) < 8) continue;  // skip broken lines
        list[count].id = p[0];
        list[count].name = p[1];
        list[count].department = p[2];
        list[count].designation = p[3];
        list[count].basicSalary = toNumber(p[4]);
        list[count].phone = p[5];
        list[count].joinDate = p[6];
        list[count].active = (p[7] == "1");
        count++;
    }
    return true;
}

// Saves the employee array to employees.csv
// Returns: true if the file could be written
// VIVA: I open the file with ofstream, write the header, then one line per employee.
bool saveEmployees(string path, Employee list[], int count) {
    ofstream file(path);
    if (!file.is_open()) return false;
    file << fixed << setprecision(2);  // money always has 2 decimals
    file << "id,name,department,designation,basicSalary,phone,joinDate,active\n";
    for (int i = 0; i < count; i++) {
        file << list[i].id << "," << cleanText(list[i].name) << ","
             << cleanText(list[i].department) << "," << cleanText(list[i].designation) << ","
             << list[i].basicSalary << "," << cleanText(list[i].phone) << ","
             << list[i].joinDate << "," << (list[i].active ? 1 : 0) << "\n";
    }
    return true;
}

// Loads attendance.csv into the array
// VIVA: Same idea as employees: skip header, split each line, convert numbers with atoi/atof.
bool loadAttendance(string path, Attendance list[], int &count) {
    count = 0;
    ifstream file(path);
    if (!file.is_open()) return false;
    string line;
    getline(file, line);  // skip header row
    while (getline(file, line) && count < MAX_ATTENDANCE) {
        string p[7];
        if (splitLine(line, p, 7) < 7) continue;
        list[count].empId = p[0];
        list[count].month = p[1];
        list[count].presentDays = atoi(p[2].c_str());
        list[count].absentDays = atoi(p[3].c_str());
        list[count].leaveDays = atoi(p[4].c_str());
        list[count].overtimeHours = toNumber(p[5]);
        list[count].bonus = toNumber(p[6]);
        count++;
    }
    return true;
}

// Saves the attendance array to attendance.csv
// VIVA: One line per record, numbers written with 2 decimals.
bool saveAttendance(string path, Attendance list[], int count) {
    ofstream file(path);
    if (!file.is_open()) return false;
    file << fixed << setprecision(2);
    file << "empId,month,presentDays,absentDays,leaveDays,overtimeHours,bonus\n";
    for (int i = 0; i < count; i++) {
        file << list[i].empId << "," << list[i].month << "," << list[i].presentDays << ","
             << list[i].absentDays << "," << list[i].leaveDays << ","
             << list[i].overtimeHours << "," << list[i].bonus << "\n";
    }
    return true;
}

// Loads payroll.csv (all payslips) into the array
// VIVA: A payslip has 14 columns, so I split into 14 parts and fill every field.
bool loadPayslips(string path, Payslip list[], int &count) {
    count = 0;
    ifstream file(path);
    if (!file.is_open()) return false;
    string line;
    getline(file, line);  // skip header row
    while (getline(file, line) && count < MAX_PAYSLIPS) {
        string p[14];
        if (splitLine(line, p, 14) < 14) continue;
        Payslip &s = list[count];  // short name for the current slot
        s.empId = p[0];
        s.month = p[1];
        s.basic = toNumber(p[2]);
        s.houseRent = toNumber(p[3]);
        s.medical = toNumber(p[4]);
        s.conveyance = toNumber(p[5]);
        s.overtimePay = toNumber(p[6]);
        s.bonus = toNumber(p[7]);
        s.gross = toNumber(p[8]);
        s.absentDeduction = toNumber(p[9]);
        s.providentFund = toNumber(p[10]);
        s.tax = toNumber(p[11]);
        s.totalDeductions = toNumber(p[12]);
        s.netPay = toNumber(p[13]);
        count++;
    }
    return true;
}

// Saves all payslips to payroll.csv
// VIVA: Writes every money field with exactly 2 decimal places.
bool savePayslips(string path, Payslip list[], int count) {
    ofstream file(path);
    if (!file.is_open()) return false;
    file << fixed << setprecision(2);
    file << "empId,month,basic,houseRent,medical,conveyance,overtimePay,bonus,gross,"
         << "absentDeduction,providentFund,tax,totalDeductions,netPay\n";
    for (int i = 0; i < count; i++) {
        Payslip &s = list[i];
        file << s.empId << "," << s.month << "," << s.basic << "," << s.houseRent << ","
             << s.medical << "," << s.conveyance << "," << s.overtimePay << "," << s.bonus << ","
             << s.gross << "," << s.absentDeduction << "," << s.providentFund << ","
             << s.tax << "," << s.totalDeductions << "," << s.netPay << "\n";
    }
    return true;
}

// Loads leaves.csv into the array
// VIVA: Reads id, employee, dates, days, reason and status for each leave request.
bool loadLeaves(string path, LeaveRequest list[], int &count) {
    count = 0;
    ifstream file(path);
    if (!file.is_open()) return false;
    string line;
    getline(file, line);  // skip header row
    while (getline(file, line) && count < MAX_LEAVES) {
        string p[7];
        if (splitLine(line, p, 7) < 7) continue;
        list[count].id = atoi(p[0].c_str());
        list[count].empId = p[1];
        list[count].fromDate = p[2];
        list[count].toDate = p[3];
        list[count].days = atoi(p[4].c_str());
        list[count].reason = p[5];
        list[count].status = p[6];
        count++;
    }
    return true;
}

// Saves leave requests to leaves.csv
// VIVA: cleanText removes commas from the reason so the columns stay correct.
bool saveLeaves(string path, LeaveRequest list[], int count) {
    ofstream file(path);
    if (!file.is_open()) return false;
    file << "id,empId,fromDate,toDate,days,reason,status\n";
    for (int i = 0; i < count; i++) {
        file << list[i].id << "," << list[i].empId << "," << list[i].fromDate << ","
             << list[i].toDate << "," << list[i].days << "," << cleanText(list[i].reason)
             << "," << list[i].status << "\n";
    }
    return true;
}

// Loads users.csv (logins) into the array
// VIVA: The admin has an empty empId, so a line can have only 3 parts.
bool loadUsers(string path, User list[], int &count) {
    count = 0;
    ifstream file(path);
    if (!file.is_open()) return false;
    string line;
    getline(file, line);  // skip header row
    while (getline(file, line) && count < MAX_USERS) {
        string p[4];
        int parts = splitLine(line, p, 4);
        if (parts < 3) continue;
        list[count].username = p[0];
        list[count].passwordHash = p[1];
        list[count].role = p[2];
        list[count].empId = (parts == 4) ? p[3] : "";
        count++;
    }
    return true;
}

// Saves logins to users.csv (only hashes, never plain passwords)
// VIVA: I only ever store the hash, so even if someone opens the file they don't see passwords.
bool saveUsers(string path, User list[], int count) {
    ofstream file(path);
    if (!file.is_open()) return false;
    file << "username,passwordHash,role,empId\n";
    for (int i = 0; i < count; i++) {
        file << list[i].username << "," << list[i].passwordHash << ","
             << list[i].role << "," << list[i].empId << "\n";
    }
    return true;
}
