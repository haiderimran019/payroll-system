// =============================================================
// File: server.h
// What it does: Shared things for the 4 web server files
//               (server_main, server_admin, server_payroll, server_me):
//               the data arrays, the session list and helper functions.
// Owner: Haider
// PF concepts: header files, extern variables, structs
// Note: only Haider's server files include httplib.h and json.hpp.
// =============================================================
#ifndef SERVER_H
#define SERVER_H

#include "httplib.h"
#include "json.hpp"
#include "models.h"
#include <map>
#include <mutex>

using json = nlohmann::json;

// All the data, loaded from CSV once at startup (defined in server_main.cpp)
extern Employee employees[MAX_EMPLOYEES];     extern int empCount;
extern Attendance attendance[MAX_ATTENDANCE]; extern int attCount;
extern Payslip payslips[MAX_PAYSLIPS];        extern int payCount;
extern LeaveRequest leaves[MAX_LEAVES];       extern int leaveCount;
extern User users[MAX_USERS];                 extern int userCount;

// Who is logged in with a token
struct Session {
    string username;
    string role;     // "admin" or "employee"
    string empId;    // empty for admin
};
extern map<string, Session> sessions;  // token -> session
extern mutex dataLock;                 // only one request changes data at a time

// Helpers (written in server_main.cpp)
void sendJson(httplib::Response &res, json data);
void sendError(httplib::Response &res, int status, string message);
bool readBody(const httplib::Request &req, httplib::Response &res, json &body);
string getText(json &body, string key);
double getNumber(json &body, string key);
bool getSession(const httplib::Request &req, httplib::Response &res, Session &session);
bool requireAdmin(const httplib::Request &req, httplib::Response &res, Session &session);
bool requireEmployee(const httplib::Request &req, httplib::Response &res, Session &session);
void endSessions(string empId);
string employeeName(string empId);
json employeeToJson(Employee e);
json payslipToJson(Payslip s);
json leaveToJson(LeaveRequest l);

// Route groups
void addAdminRoutes(httplib::Server &server);
void addPayrollRoutes(httplib::Server &server);
void addEmployeeRoutes(httplib::Server &server);

#endif
