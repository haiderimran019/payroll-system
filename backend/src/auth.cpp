// =============================================================
// File: auth.cpp
// What it does: Hashes passwords, checks logins, changes
//               passwords and makes random session tokens.
// Owner: Daud
// PF concepts: strings, loops, arithmetic (hashing), rand()
// =============================================================
#include "auth.h"
#include <cstdlib>

// A fixed "salt" mixed into every password before hashing
const string SALT = "pf-payroll-salt-2026";

// Turns a password into a hash (a long number written as text)
// We use the classic "djb2" hash written by hand: start at 5381 and for
// every character do hash = hash * 33 + character.
// We do it by hand (instead of std::hash) so the result is the same on
// Windows, Mac and Linux, which keeps users.csv working everywhere.
// NOTE: this is a simple DEMO hash. Real apps use bcrypt or argon2,
// which are slow on purpose so passwords are hard to crack.
// VIVA: I add a salt to the password and run a loop that mixes every character into one big number.
string hashPassword(string password) {
    string text = SALT + password;
    unsigned long long hash = 5381;
    for (int i = 0; i < (int)text.length(); i++) {
        hash = hash * 33 + (unsigned char)text[i];
    }
    return to_string(hash);
}

// Linear search for a user by username
// Returns: index, or -1 if not found
// VIVA: I check each user one by one until the username matches.
int findUserIndex(User users[], int count, string username) {
    for (int i = 0; i < count; i++) {
        if (users[i].username == username) return i;
    }
    return -1;
}

// Checks a username and password
// Output: userIndex = position of the user if login is correct
// Returns: true if correct
// VIVA: I hash the typed password and compare it with the stored hash; plain passwords are never compared.
bool checkLogin(User users[], int count, string username, string password, int &userIndex) {
    userIndex = findUserIndex(users, count, username);
    if (userIndex == -1) return false;
    return users[userIndex].passwordHash == hashPassword(password);
}

// Changes a password after checking the old one
// Returns: true if changed, otherwise fills error
// VIVA: The old password must be correct and the new one at least 6 characters before I store its hash.
bool changePassword(User users[], int count, string username, string oldPassword,
                    string newPassword, string &error) {
    int index = -1;
    if (!checkLogin(users, count, username, oldPassword, index)) {
        error = "Old password is wrong";
        return false;
    }
    if (newPassword.length() < 6) {
        error = "New password must be at least 6 characters";
        return false;
    }
    users[index].passwordHash = hashPassword(newPassword);
    return true;
}

// Creates a new login account
// VIVA: I make sure the username is free, then store the username, the password hash and the role.
bool addUser(User users[], int &count, string username, string password, string role,
             string empId, string &error) {
    if (count >= MAX_USERS) { error = "User list is full"; return false; }
    if (findUserIndex(users, count, username) != -1) {
        error = "Username already exists";
        return false;
    }
    users[count].username = username;
    users[count].passwordHash = hashPassword(password);
    users[count].role = role;
    users[count].empId = empId;
    count++;
    return true;
}

// Makes a random 32-character session token, e.g. "a8F3k..."
// srand(time(0)) must be called once at program start.
// VIVA: I pick 32 random characters from a list of letters and digits using rand().
string makeToken() {
    string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    string token = "";
    for (int i = 0; i < 32; i++) {
        token += chars[rand() % chars.length()];
    }
    return token;
}
