// =============================================================
// File: auth.h
// What it does: Declares login and password functions.
// Owner: Daud
// PF concepts: strings, loops, simple hashing
// =============================================================
#ifndef AUTH_H
#define AUTH_H

#include "models.h"

string hashPassword(string password);
int findUserIndex(User users[], int count, string username);
bool checkLogin(User users[], int count, string username, string password, int &userIndex);
bool changePassword(User users[], int count, string username, string oldPassword,
                    string newPassword, string &error);
bool addUser(User users[], int &count, string username, string password, string role,
             string empId, string &error);
string makeToken();

#endif
