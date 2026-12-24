// =============================================================
// File: server_main.cpp
// What it does: Starts the web server, loads the CSV files,
//               handles login/logout and holds helper functions
//               used by every route.
// Owner: Haider
// PF concepts: connecting C++ to the web, functions, structs
// Flow: React page -> api.js -> this server -> teammate's C++
//       function -> CSV file -> JSON answer -> page updates
// =============================================================
#include "server.h"
#include "storage.h"
#include "auth.h"
#include "employee.h"
#include <iostream>
#include <cstdlib>
#include <ctime>

// ---------- The data (one copy for the whole server) ----------
Employee employees[MAX_EMPLOYEES];     int empCount = 0;
Attendance attendance[MAX_ATTENDANCE]; int attCount = 0;
Payslip payslips[MAX_PAYSLIPS];        int payCount = 0;
LeaveRequest leaves[MAX_LEAVES];       int leaveCount = 0;
User users[MAX_USERS];                 int userCount = 0;
map<string, Session> sessions;
mutex dataLock;

// Sends a JSON answer with status 200
// VIVA: dump() turns the JSON object into text that the browser can read.
void sendJson(httplib::Response &res, json data) {
    res.set_content(data.dump(), "application/json");
}

// Sends an error like { "error": "Name cannot be empty" }
// VIVA: The page shows this message next to the form, and the status code says what kind of error it is.
void sendError(httplib::Response &res, int status, string message) {
    res.status = status;
    json data;
    data["error"] = message;
    res.set_content(data.dump(), "application/json");
}

// Turns the request body text into JSON. Sends 400 if it is not valid JSON.
// VIVA: parse with "false" means no crash on bad input, we just check is_discarded.
bool readBody(const httplib::Request &req, httplib::Response &res, json &body) {
    body = json::parse(req.body, nullptr, false);
    if (body.is_discarded() || !body.is_object()) {
        sendError(res, 400, "Request body must be JSON");
        return false;
    }
    return true;
}

// Reads a text field from JSON safely ("" if missing)
// VIVA: I check the field exists and is text before reading it, so bad input cannot crash the server.
string getText(json &body, string key) {
    if (body.contains(key) && body[key].is_string()) return body[key].get<string>();
    return "";
}

// Reads a number field from JSON safely (-1 if missing)
// VIVA: -1 is an impossible value, so the teammate's validation will reject it with a clear message.
double getNumber(json &body, string key) {
    if (body.contains(key) && body[key].is_number()) return body[key].get<double>();
    return -1;
}

// Finds the logged-in user from the "Authorization: Bearer <token>" header
// Returns false (and sends 401) if the token is missing or unknown
// VIVA: Every protected route calls this first, so nobody can use the API without logging in.
bool getSession(const httplib::Request &req, httplib::Response &res, Session &session) {
    string header = req.get_header_value("Authorization");
    string token = header.length() > 7 ? header.substr(7) : "";  // remove "Bearer "
    if (sessions.count(token) == 0) {
        sendError(res, 401, "Please log in again");
        return false;
    }
    session = sessions[token];
    return true;
}

// Only lets admins continue, others get 403 Forbidden
// VIVA: 403 means "we know who you are, but you are not allowed here".
bool requireAdmin(const httplib::Request &req, httplib::Response &res, Session &session) {
    if (!getSession(req, res, session)) return false;
    if (session.role != "admin") { sendError(res, 403, "Admins only"); return false; }
    return true;
}

// Only lets employees continue
// VIVA: Employee routes use the empId saved in the session, never an ID sent by the browser.
bool requireEmployee(const httplib::Request &req, httplib::Response &res, Session &session) {
    if (!getSession(req, res, session)) return false;
    if (session.role != "employee") { sendError(res, 403, "Employees only"); return false; }
    return true;
}

// Logs one employee out everywhere
// VIVA: I loop over the session map and erase every token that belongs to this employee.
void endSessions(string empId) {
    for (auto it = sessions.begin(); it != sessions.end();) {
        if (it->second.empId == empId) it = sessions.erase(it);
        else ++it;
    }
}

// Gives an employee's name from their ID
// VIVA: Uses Muzammil's linear search to find the employee.
string employeeName(string empId) {
    int i = findEmployeeIndex(employees, empCount, empId);
    return i == -1 ? empId : employees[i].name;
}

// Converts an Employee struct into JSON for the page
// VIVA: Each struct field becomes a JSON key with the same name.
json employeeToJson(Employee e) {
    json j;
    j["id"] = e.id; j["name"] = e.name; j["department"] = e.department;
    j["designation"] = e.designation; j["basicSalary"] = e.basicSalary;
    j["phone"] = e.phone; j["joinDate"] = e.joinDate; j["active"] = e.active;
    return j;
}

// Converts a Payslip into JSON, adding the employee's details for printing
// VIVA: The payslip page needs the name and department too, so I look them up and add them.
json payslipToJson(Payslip s) {
    json j;
    j["empId"] = s.empId; j["month"] = s.month; j["basic"] = s.basic;
    j["houseRent"] = s.houseRent; j["medical"] = s.medical; j["conveyance"] = s.conveyance;
    j["overtimePay"] = s.overtimePay; j["bonus"] = s.bonus; j["gross"] = s.gross;
    j["absentDeduction"] = s.absentDeduction; j["providentFund"] = s.providentFund;
    j["tax"] = s.tax; j["totalDeductions"] = s.totalDeductions; j["netPay"] = s.netPay;
    int i = findEmployeeIndex(employees, empCount, s.empId);
    if (i != -1) {
        j["name"] = employees[i].name;
        j["department"] = employees[i].department;
        j["designation"] = employees[i].designation;
    }
    return j;
}

// Converts a LeaveRequest into JSON
// VIVA: Same idea as the other converters: one key per struct field, plus the employee's name.
json leaveToJson(LeaveRequest l) {
    json j;
    j["id"] = l.id; j["empId"] = l.empId; j["name"] = employeeName(l.empId);
    j["fromDate"] = l.fromDate; j["toDate"] = l.toDate; j["days"] = l.days;
    j["reason"] = l.reason; j["status"] = l.status;
    return j;
}

// Adds the public and "any logged-in user" routes
// VIVA: These are login, logout, change password and the health check.
void addPublicRoutes(httplib::Server &server) {
    // GET /api/health: Render calls this to check the server is alive -> sends "ok"
    server.Get("/api/health", [](const httplib::Request &, httplib::Response &res) {
        res.set_content("ok", "text/plain");
    });

    // POST /api/login: page sends {username, password} -> checkLogin (Daud) -> sends {token, role, empId, name}
    server.Post("/api/login", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        json body;
        if (!readBody(req, res, body)) return;
        int index = -1;
        if (!checkLogin(users, userCount, getText(body, "username"), getText(body, "password"), index)) {
            sendError(res, 401, "Wrong username or password");  // never say which one was wrong
            return;
        }
        if (!isActiveUser(users[index], employees, empCount)) {
            sendError(res, 403, "This account is no longer active");
            return;
        }
        string token = makeToken();
        Session s = {users[index].username, users[index].role, users[index].empId};
        sessions[token] = s;
        json answer;
        answer["token"] = token;
        answer["role"] = s.role;
        answer["empId"] = s.empId;
        answer["name"] = (s.role == "admin") ? "Administrator" : employeeName(s.empId);
        sendJson(res, answer);
    });

    // POST /api/logout: page sends its token -> token is deleted -> sends {ok}
    server.Post("/api/logout", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        string header = req.get_header_value("Authorization");
        if (header.length() > 7) sessions.erase(header.substr(7));
        sendJson(res, {{"ok", true}});
    });

    // POST /api/change-password: page sends {oldPassword, newPassword} -> changePassword (Daud) -> saves users.csv
    server.Post("/api/change-password", [](const httplib::Request &req, httplib::Response &res) {
        lock_guard<mutex> guard(dataLock);
        Session s;
        json body;
        if (!getSession(req, res, s) || !readBody(req, res, body)) return;
        string error;
        if (!changePassword(users, userCount, s.username, getText(body, "oldPassword"),
                            getText(body, "newPassword"), error)) {
            sendError(res, 400, error);
            return;
        }
        saveUsers("data/users.csv", users, userCount);
        sendJson(res, {{"ok", true}});
    });
}

// Program start: load data, set up CORS, add routes, listen on PORT
// VIVA: main loads every CSV once, tells the server which routes exist, then waits for requests.
int main() {
    srand(time(0));  // seed random numbers once, for session tokens
    loadEmployees("data/employees.csv", employees, empCount);
    loadAttendance("data/attendance.csv", attendance, attCount);
    loadPayslips("data/payroll.csv", payslips, payCount);
    loadLeaves("data/leaves.csv", leaves, leaveCount);
    loadUsers("data/users.csv", users, userCount);

    const char *portText = getenv("PORT");
    int port = portText ? atoi(portText) : 8080;
    const char *frontendText = getenv("FRONTEND_URL");
    string allowedOrigin = frontendText ? frontendText : "*";

    httplib::Server server;
    // CORS: lets the React site (on another address) call this API
    server.set_default_headers({
        {"Access-Control-Allow-Origin", allowedOrigin},
        {"Access-Control-Allow-Headers", "Content-Type, Authorization"},
        {"Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"},
        {"Access-Control-Expose-Headers", "Content-Disposition"}});
    // The browser sends OPTIONS first ("preflight") to ask if it may call us
    server.Options(".*", [](const httplib::Request &, httplib::Response &res) { res.status = 204; });

    addPublicRoutes(server);
    addAdminRoutes(server);
    addPayrollRoutes(server);
    addEmployeeRoutes(server);

    cout << "Loaded " << empCount << " employees. Server running on port " << port << endl;
    if (!server.listen("0.0.0.0", port)) {
        cerr << "Could not listen on port " << port << ". Is another program using it?" << endl;
        return 1;
    }
    return 0;
}
