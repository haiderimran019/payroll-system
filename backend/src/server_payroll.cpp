// =============================================================
// File: server_payroll.cpp
// What it does: Admin routes for running payroll, viewing the
//               payroll register, anomaly flags and CSV export.
// Owner: Haider
// PF concepts: functions, loops, calling teammates' code
// =============================================================
#include "server.h"
#include "storage.h"
#include "attendance.h"
#include "payroll.h"
#include "anomaly.h"
#include <sstream>
#include <iomanip>

Flag routeFlags[MAX_FLAGS];

// Builds the flag list for one month as JSON
// VIVA: Calls Fahad's checkAnomalies and turns each Flag struct into JSON with the employee's name.
json flagsForMonth(string month) {
    int flagCount = 0;
    checkAnomalies(month, employees, empCount, attendance, attCount, payslips, payCount, routeFlags, flagCount);
    json list = json::array();
    for (int i = 0; i < flagCount; i++)
        list.push_back({{"empId", routeFlags[i].empId}, {"name", employeeName(routeFlags[i].empId)}, {"message", routeFlags[i].message}});
    return list;
}

// Builds the payroll register for one month: rows plus a totals row
// VIVA: I loop over payslips, keep the ones for this month and add their money into running totals.
json payrollForMonth(string month) {
    json rows = json::array();
    double gross = 0, deductions = 0, net = 0;
    for (int i = 0; i < payCount; i++) {
        if (payslips[i].month != month) continue;
        rows.push_back(payslipToJson(payslips[i]));
        gross += payslips[i].gross;
        deductions += payslips[i].totalDeductions;
        net += payslips[i].netPay;
    }
    json totals = {{"gross", round2(gross)}, {"deductions", round2(deductions)}, {"net", round2(net)}};
    return {{"month", month}, {"locked", isMonthLocked(payslips, payCount, month)}, {"rows", rows}, {"totals", totals}};
}

// Adds the payroll routes
// VIVA: Run payroll calls Fahad's runPayroll, saves payroll.csv and sends back the results and flags.
void addPayrollRoutes(httplib::Server &server) {
    // POST /api/admin/payroll/run: page sends {month} -> runPayroll (Fahad) -> saves CSV -> results + flags
    server.Post("/api/admin/payroll/run", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!requireAdmin(req, res, s) || !readBody(req, res, body)) return;
        string month = getText(body, "month");
        int created = 0;
        string error;
        if (!runPayroll(month, employees, empCount, attendance, attCount, payslips, payCount, created, error)) {
            sendError(res, 400, error);
            return;
        }
        savePayslips("data/payroll.csv", payslips, payCount);
        json answer = payrollForMonth(month);
        answer["created"] = created;
        answer["flags"] = flagsForMonth(month);
        sendJson(res, answer);
    });

    // GET /api/admin/payroll?month=: payroll register for one month
    server.Get("/api/admin/payroll", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        string month = req.get_param_value("month");
        if (!isValidMonth(month)) { sendError(res, 400, "Month must look like YYYY-MM"); return; }
        sendJson(res, payrollForMonth(month));
    });

    // GET /api/admin/flags?month=: anomaly flags for a month (checkAnomalies, Fahad)
    server.Get("/api/admin/flags", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        string month = req.get_param_value("month");
        if (!isValidMonth(month)) { sendError(res, 400, "Month must look like YYYY-MM"); return; }
        sendJson(res, flagsForMonth(month));
    });

    // GET /api/admin/export/payroll?month=: sends the month's payslips as a CSV file download
    server.Get("/api/admin/export/payroll", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        if (!requireAdmin(req, res, s)) return;
        string month = req.get_param_value("month");
        if (!isValidMonth(month)) { sendError(res, 400, "Month must look like YYYY-MM"); return; }
        stringstream csv;
        csv << fixed << setprecision(2);
        csv << "empId,name,month,basic,houseRent,medical,conveyance,overtimePay,bonus,gross,"
            << "absentDeduction,providentFund,tax,totalDeductions,netPay\n";
        for (int i = 0; i < payCount; i++) {
            Payslip &p = payslips[i];
            if (p.month != month) continue;
            csv << p.empId << "," << cleanText(employeeName(p.empId)) << "," << p.month << "," << p.basic << ","
                << p.houseRent << "," << p.medical << "," << p.conveyance << "," << p.overtimePay << ","
                << p.bonus << "," << p.gross << "," << p.absentDeduction << "," << p.providentFund << ","
                << p.tax << "," << p.totalDeductions << "," << p.netPay << "\n";
        }
        res.set_header("Content-Disposition", "attachment; filename=payroll-" + month + ".csv");
        res.set_content(csv.str(), "text/csv");
    });
}
