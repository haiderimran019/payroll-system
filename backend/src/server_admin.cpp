// =============================================================
// File: server_admin.cpp
// What it does: Admin routes for the dashboard, employees,
//               attendance and leave requests.
// Owner: Haider
// PF concepts: functions, arrays, loops, calling teammates' code
// =============================================================
#include "server.h"
#include "storage.h"
#include "employee.h"
#include "attendance.h"
#include "leave.h"
#include "payroll.h"
#include "anomaly.h"
#include "auth.h"

Employee tempList[MAX_EMPLOYEES];   // working copies for search/filter/sort
Employee tempList2[MAX_EMPLOYEES];
Flag dashFlags[MAX_FLAGS];

// Reads employee fields sent by the page into a struct
// VIVA: Copies each JSON field into the matching struct field so Muzammil's functions can check it.
Employee employeeFromBody(json &body) {
    Employee e;
    e.id = "";
    e.name = getText(body, "name");
    e.department = getText(body, "department");
    e.designation = getText(body, "designation");
    e.basicSalary = getNumber(body, "basicSalary");
    e.phone = getText(body, "phone");
    e.joinDate = getText(body, "joinDate");
    e.active = true;
    return e;
}

// Builds the admin dashboard numbers
// VIVA: I loop over the arrays to add up totals, and call Fahad's anomaly check for the newest month.
json buildDashboard() {
    json d;
    int active = 0;
    for (int i = 0; i < empCount; i++) if (employees[i].active) active++;
    string currentMonth = latestAttendanceMonth(attendance, attCount);
    string payrollMonth = "";
    for (int i = 0; i < payCount; i++) if (payslips[i].month > payrollMonth) payrollMonth = payslips[i].month;

    double overtime = 0;
    for (int i = 0; i < attCount; i++) if (attendance[i].month == currentMonth) overtime += attendance[i].overtimeHours;

    // Total cost per department and per month (simple parallel arrays)
    string depts[5] = {"Engineering", "Sales", "Operations", "Finance", "HR"};
    double deptCost[5] = {0, 0, 0, 0, 0};
    string months[50];
    double monthCost[50];
    int monthCount = 0;
    double lastCost = 0;
    for (int i = 0; i < payCount; i++) {
        int m = 0;
        while (m < monthCount && months[m] != payslips[i].month) m++;  // linear search
        if (m == monthCount && monthCount < 50) { months[m] = payslips[i].month; monthCost[m] = 0; monthCount++; }
        if (m < 50) monthCost[m] += payslips[i].gross;
        if (payslips[i].month == payrollMonth) {
            lastCost += payslips[i].gross;
            int e = findEmployeeIndex(employees, empCount, payslips[i].empId);
            for (int k = 0; k < 5; k++) if (e != -1 && employees[e].department == depts[k]) deptCost[k] += payslips[i].gross;
        }
    }
    // Bubble sort the months, so the chart is in date order even if an older month was run last
    for (int pass = 0; pass < monthCount - 1; pass++) {
        for (int m = 0; m < monthCount - 1 - pass; m++) {
            if (months[m] > months[m + 1]) {
                swap(months[m], months[m + 1]);
                swap(monthCost[m], monthCost[m + 1]);
            }
        }
    }
    int flagCount = 0;
    checkAnomalies(currentMonth, employees, empCount, attendance, attCount, payslips, payCount, dashFlags, flagCount);

    d["activeEmployees"] = active;
    d["currentMonth"] = currentMonth;
    d["payrollMonth"] = payrollMonth;
    d["lastPayrollCost"] = round2(lastCost);
    d["overtimeHours"] = overtime;
    d["pendingLeaves"] = countPendingLeaves(leaves, leaveCount);
    d["currentMonthLocked"] = isMonthLocked(payslips, payCount, currentMonth);
    d["costByDepartment"] = json::array();
    for (int k = 0; k < 5; k++) d["costByDepartment"].push_back({{"department", depts[k]}, {"total", round2(deptCost[k])}});
    d["monthTotals"] = json::array();
    for (int m = 0; m < monthCount; m++) d["monthTotals"].push_back({{"month", months[m]}, {"total", round2(monthCost[m])}});
    d["flags"] = json::array();
    for (int f = 0; f < flagCount; f++)
        d["flags"].push_back({{"empId", dashFlags[f].empId}, {"name", employeeName(dashFlags[f].empId)}, {"message", dashFlags[f].message}});
    return d;
}

// Adds all admin routes for dashboard, employees, attendance and leaves
// VIVA: Each route checks the admin token first, then calls one teammate function and sends JSON back.
void addAdminRoutes(httplib::Server &server) {
    // GET /api/admin/dashboard: page asks for totals -> loops + checkAnomalies -> sends dashboard JSON
    server.Get("/api/admin/dashboard", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        sendJson(res, buildDashboard());
    });

    // GET /api/admin/employees?search=&dept=&sort=: filterByDepartment + searchByName + sortEmployees -> list
    server.Get("/api/admin/employees", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        int filtered = 0, found = 0;
        filterByDepartment(employees, empCount, req.get_param_value("dept"), tempList, filtered);
        searchByName(tempList, filtered, req.get_param_value("search"), tempList2, found);
        string sortBy = req.get_param_value("sort");
        sortEmployees(tempList2, found, sortBy == "" ? "name" : sortBy);
        json list = json::array();
        for (int i = 0; i < found; i++) list.push_back(employeeToJson(tempList2[i]));
        sendJson(res, list);
    });

    // POST /api/admin/employees: page sends the form -> addEmployee (Muzammil) + addUser (Daud) -> new employee
    server.Post("/api/admin/employees", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireAdmin(req, res, s) || !readBody(req, res, body)) return;
        Employee e = employeeFromBody(body);
        e.id = nextEmployeeId(employees, empCount);
        string error;
        if (!addEmployee(employees, empCount, e, error)) { sendError(res, 400, error); return; }
        addUser(users, userCount, toLowerText(e.id), "pass123", "employee", e.id, error);  // login for the new employee
        saveEmployees("data/employees.csv", employees, empCount);
        saveUsers("data/users.csv", users, userCount);
        sendJson(res, employeeToJson(e));
    });

    // PUT /api/admin/employees/:id: page sends edited form -> editEmployee (Muzammil) -> updated employee
    server.Put("/api/admin/employees/:id", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireAdmin(req, res, s) || !readBody(req, res, body)) return;
        string id = req.path_params.at("id");
        string error;
        if (!editEmployee(employees, empCount, id, employeeFromBody(body), error)) { sendError(res, 400, error); return; }
        saveEmployees("data/employees.csv", employees, empCount);
        sendJson(res, employeeToJson(employees[findEmployeeIndex(employees, empCount, id)]));
    });

    // DELETE /api/admin/employees/:id: soft delete -> deactivateEmployee (Muzammil) -> {ok}
    server.Delete("/api/admin/employees/:id", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        string error;
        if (!deactivateEmployee(employees, empCount, req.path_params.at("id"), error)) { sendError(res, 400, error); return; }
        saveEmployees("data/employees.csv", employees, empCount);
        endSessions(req.path_params.at("id"));   // log them out straight away
        sendJson(res, {{"ok", true}});
    });

    // GET /api/admin/attendance?month=: one row per active employee with that month's attendance (or defaults)
    server.Get("/api/admin/attendance", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        string month = req.get_param_value("month");
        if (!isValidMonth(month)) { sendError(res, 400, "Month must look like YYYY-MM"); return; }
        json rows = json::array();
        for (int i = 0; i < empCount; i++) {
            if (!employees[i].active) continue;
            int a = findAttendanceIndex(attendance, attCount, employees[i].id, month);
            json row = {{"empId", employees[i].id}, {"name", employees[i].name},
                        {"department", employees[i].department}, {"hasRecord", a != -1}};
            row["presentDays"] = a == -1 ? WORKING_DAYS : attendance[a].presentDays;
            row["absentDays"] = a == -1 ? 0 : attendance[a].absentDays;
            row["leaveDays"] = a == -1 ? 0 : attendance[a].leaveDays;
            row["overtimeHours"] = a == -1 ? 0.0 : attendance[a].overtimeHours;
            row["bonus"] = a == -1 ? 0.0 : attendance[a].bonus;
            rows.push_back(row);
        }
        sendJson(res, {{"month", month}, {"locked", isMonthLocked(payslips, payCount, month)}, {"rows", rows}});
    });

    // POST /api/admin/attendance: page sends one row -> saveAttendanceRecord (Bilal) -> {ok}
    server.Post("/api/admin/attendance", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireAdmin(req, res, s) || !readBody(req, res, body)) return;
        Attendance a;
        a.empId = getText(body, "empId");
        a.month = getText(body, "month");
        a.presentDays = (int)getNumber(body, "presentDays");
        a.absentDays = (int)getNumber(body, "absentDays");
        a.leaveDays = (int)getNumber(body, "leaveDays");
        a.overtimeHours = getNumber(body, "overtimeHours");
        a.bonus = getNumber(body, "bonus");
        if (findEmployeeIndex(employees, empCount, a.empId) == -1) { sendError(res, 400, "Employee not found"); return; }
        if (isMonthLocked(payslips, payCount, a.month)) { sendError(res, 400, "Payroll for this month is already processed"); return; }
        string error;
        if (!saveAttendanceRecord(attendance, attCount, a, error)) { sendError(res, 400, error); return; }
        saveAttendance("data/attendance.csv", attendance, attCount);
        sendJson(res, {{"ok", true}});
    });

    // GET /api/admin/leaves: all leave requests, newest first
    server.Get("/api/admin/leaves", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        json list = json::array();
        for (int i = leaveCount - 1; i >= 0; i--) list.push_back(leaveToJson(leaves[i]));
        sendJson(res, list);
    });

    // PUT /api/admin/leaves/:id: page sends {status} -> updateLeaveStatus (Bilal) -> {ok}
    server.Put("/api/admin/leaves/:id", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireAdmin(req, res, s) || !readBody(req, res, body)) return;
        string error;
        int id = atoi(req.path_params.at("id").c_str());
        if (!updateLeaveStatus(leaves, leaveCount, id, getText(body, "status"), error)) { sendError(res, 400, error); return; }
        saveLeaves("data/leaves.csv", leaves, leaveCount);
        sendJson(res, {{"ok", true}});
    });
}
