
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Load session from localStorage or sessionStorage
  const [user, setUser] = useState(() => {
    try {
      const local = localStorage.getItem('nexus_user');
      if (local) return JSON.parse(local);
      const session = sessionStorage.getItem('nexus_user');
      if (session) return JSON.parse(session);
      return null;
    } catch {
      return null;
    }
  });

  const isAuthenticated = Boolean(user);
  const isUniversityMember = Boolean(user?.isUniversityMember);

  // General Login function
  const login = (credentials = {}, rememberMe = true) => {
    const studentUser = {
      name: credentials.name || "Aarav Mehta",
      rollNo: credentials.rollNo || "2210990421",
      email: credentials.email || "aarav.cse@chitkara.edu.in",
      department: credentials.department || "Computer Science & Engineering",
      year: credentials.year || "3rd Year",
      role: credentials.role || "student",
      isUniversityMember: credentials.role !== 'guest',
      loggedInAt: new Date().toISOString()
    };

    setUser(studentUser);

    try {
      if (rememberMe) {
        localStorage.setItem('nexus_user', JSON.stringify(studentUser));
        sessionStorage.removeItem('nexus_user');
      } else {
        sessionStorage.setItem('nexus_user', JSON.stringify(studentUser));
        localStorage.removeItem('nexus_user');
      }
    } catch (err) {
      console.error("Auth storage error:", err);
    }

    return studentUser;
  };

  // Register a new student/member account
  const register = (accountData, rememberMe = true) => {
    const newUser = {
      name: accountData.name || "New Nexus Member",
      rollNo: accountData.rollNo || `ID-${Math.floor(100000 + Math.random() * 900000)}`,
      email: accountData.email,
      department: accountData.department || "General Sciences",
      year: accountData.year || "1st Year",
      role: accountData.role || "student",
      isUniversityMember: accountData.role !== 'guest',
      registeredAt: new Date().toISOString(),
      loggedInAt: new Date().toISOString()
    };

    // Save to registered users registry
    try {
      const usersRegistry = JSON.parse(localStorage.getItem('nexus_registered_users') || '[]');
      usersRegistry.push(newUser);
      localStorage.setItem('nexus_registered_users', JSON.stringify(usersRegistry));
    } catch (err) {
      console.error("Failed to update user registry:", err);
    }

    return login(newUser, rememberMe);
  };

  // 1-Click Demo Login for fast evaluations
  const demoLogin = (persona = 'student') => {
    if (persona === 'student') {
      return login({
        name: "Aarav Mehta",
        rollNo: "2210990421",
        email: "aarav.cse@chitkara.edu.in",
        department: "Computer Science & Engineering",
        year: "3rd Year",
        role: "student"
      });
    } else if (persona === 'faculty') {
      return login({
        name: "Dr. Rohini Verma",
        rollNo: "FAC-9014",
        email: "r.verma@chitkara.edu.in",
        department: "School of Applied Sciences",
        year: "Faculty Head",
        role: "faculty"
      });
    } else {
      return login({
        name: "Kabir Roy",
        rollNo: "GUEST-2026",
        email: "kabir.roy@gmail.com",
        department: "Public Attendee",
        year: "Alumni / Guest",
        role: "guest"
      });
    }
  };

  // University verification specifically for the on-campus portal gate
  const verifyUniversityCredentials = (rollOrEmail, password) => {
    const isChitkara = rollOrEmail.toLowerCase().includes('chitkara') || /^\d{10}$/.test(rollOrEmail.trim());
    const student = {
      name: isChitkara ? "Aarav Mehta" : "Campus Scholar",
      rollNo: /^\d{10}$/.test(rollOrEmail.trim()) ? rollOrEmail.trim() : "2210990421",
      email: rollOrEmail.includes('@') ? rollOrEmail : `${rollOrEmail}@chitkara.edu.in`,
      department: "Computer Science & Engineering",
      year: "3rd Year",
      role: "student",
      isUniversityMember: true
    };
    return login(student, true);
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('nexus_user');
      sessionStorage.removeItem('nexus_user');
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isUniversityMember,
      login,
      register,
      demoLogin,
      verifyUniversityCredentials,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
