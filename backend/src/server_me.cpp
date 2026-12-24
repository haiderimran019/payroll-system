// =============================================================
// File: server_me.cpp
// What it does: Employee self-service routes. Every route uses the
//               empId saved in the session, never one from the browser.
// Owner: Haider
// PF concepts: functions, loops, calling teammates' code
// =============================================================
#include "server.h"
#include "storage.h"
#include "employee.h"
#include "attendance.h"
#include "leave.h"
#include "payroll.h"

const int ANNUAL_LEAVE_DAYS = 20;   // paid leave allowed per year

LeaveRequest myLeaves[MAX_LEAVES];   // working copy for one employee's leaves

// Builds the list of one employee's payslips, newest month first
// VIVA: I put each payslip in front of the first older month (insertion sort), so the order is always right.
json payslipsNewestFirst(string empId) {
    json list = json::array();
    for (int i = 0; i < payCount; i++) {
        if (payslips[i].empId != empId) continue;
        int place = 0;
        while (place < (int)list.size() && list[place]["month"].get<string>() > payslips[i].month) place++;
        list.insert(list.begin() + place, payslipToJson(payslips[i]));
    }
    return list;
}

// Adds all employee routes
// VIVA: Each route first checks the token belongs to an employee, then only reads that employee's records.
void addEmployeeRoutes(httplib::Server &server) {
    // GET /api/me: own profile -> findEmployeeIndex (Muzammil) -> employee JSON
    server.Get("/api/me", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireEmployee(req, res, s)) return;
        int i = findEmployeeIndex(employees, empCount, s.empId);
        if (i == -1) { sendError(res, 404, "Employee not found"); return; }
        json me = employeeToJson(employees[i]);
        me["username"] = s.username;
        sendJson(res, me);
    });

    // GET /api/me/dashboard: latest payslip, this month's attendance, leave summary, last 3 payslips
    server.Get("/api/me/dashboard", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireEmployee(req, res, s)) return;
        json d;
        d["name"] = employeeName(s.empId);
        d["recentPayslips"] = payslipsNewestFirst(s.empId);
        while (d["recentPayslips"].size() > 3) d["recentPayslips"].erase(3);
        string month = latestAttendanceMonth(attendance, attCount);
        int a = findAttendanceIndex(attendance, attCount, s.empId, month);
        d["attendanceMonth"] = month;
        d["attendance"] = nullptr;
        if (a != -1) {
            d["attendance"] = {{"presentDays", attendance[a].presentDays}, {"absentDays", attendance[a].absentDays},
                               {"leaveDays", attendance[a].leaveDays}, {"overtimeHours", attendance[a].overtimeHours}};
        }
        int approvedDays = 0, pending = 0;
        for (int i = 0; i < leaveCount; i++) {
            if (leaves[i].empId != s.empId) continue;
            if (leaves[i].status == "Approved") approvedDays += leaves[i].days;
            if (leaves[i].status == "Pending") pending++;
        }
        d["leave"] = {{"allowed", ANNUAL_LEAVE_DAYS}, {"used", approvedDays},
                      {"balance", ANNUAL_LEAVE_DAYS - approvedDays}, {"pending", pending}};
        sendJson(res, d);
    });

    // GET /api/me/payslips: all my payslips, newest first
    server.Get("/api/me/payslips", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireEmployee(req, res, s)) return;
        sendJson(res, payslipsNewestFirst(s.empId));
    });

    // GET /api/me/payslips/:month: one of my payslips -> findPayslip (Fahad)
    server.Get("/api/me/payslips/:month", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireEmployee(req, res, s)) return;
        int p = findPayslip(payslips, payCount, s.empId, req.path_params.at("month"));
        if (p == -1) { sendError(res, 404, "Payslip not found"); return; }
        sendJson(res, payslipToJson(payslips[p]));
    });

    // GET /api/me/leaves: my leave requests -> getLeavesForEmployee (Bilal)
    server.Get("/api/me/leaves", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireEmployee(req, res, s)) return;
        int count = 0;
        getLeavesForEmployee(leaves, leaveCount, s.empId, myLeaves, count);
        json list = json::array();
        for (int i = count - 1; i >= 0; i--) list.push_back(leaveToJson(myLeaves[i]));  // newest first
        sendJson(res, list);
    });

    // POST /api/me/leaves: page sends {fromDate, toDate, reason} -> createLeave (Bilal) -> saves leaves.csv
    server.Post("/api/me/leaves", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireEmployee(req, res, s) || !readBody(req, res, body)) return;
        string error;
        if (!createLeave(leaves, leaveCount, s.empId, getText(body, "fromDate"), getText(body, "toDate"),
                         getText(body, "reason"), error)) {
            sendError(res, 400, error);
            return;
        }
        saveLeaves("data/leaves.csv", leaves, leaveCount);
        sendJson(res, leaveToJson(leaves[leaveCount - 1]));
    });
}
