import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginApi, registerApi, fetchMeApi } from '../services/api';
import { Candidate } from '../types';

export interface UserSession {
  id: string;
  email: string;
  candidate: Candidate;
  token: string;
}

interface AuthContextType {
  user: UserSession | null;
  candidate: Candidate | null;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  setCandidateProfile: (c: Candidate) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('ai_interviewer_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(() => {
    return user?.candidate || null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('ai_interviewer_user', JSON.stringify(user));
      if (user.candidate) {
        setActiveCandidate(user.candidate);
      }
    } else {
      localStorage.removeItem('ai_interviewer_user');
    }
  }, [user]);

  const login = async (email: string, pass: string) => {
    const res = await loginApi(email, pass);
    if (res.success && res.data) {
      const session: UserSession = {
        id: res.data.user.id,
        email: res.data.user.email,
        candidate: res.data.user.candidate,
        token: res.data.token
      };
      setUser(session);
      setActiveCandidate(session.candidate);
    } else {
      throw new Error(res.error?.message || 'Login failed.');
    }
  };

  const register = async (data: any) => {
    const res = await registerApi(data);
    if (res.success && res.data) {
      const session: UserSession = {
        id: res.data.user.id,
        email: res.data.user.email,
        candidate: res.data.user.candidate,
        token: res.data.token
      };
      setUser(session);
      setActiveCandidate(session.candidate);
    } else {
      throw new Error(res.error?.message || 'Registration failed.');
    }
  };

  const logout = () => {
    setUser(null);
    setActiveCandidate(null);
    localStorage.removeItem('ai_interviewer_user');
  };

  const setCandidateProfile = (c: Candidate) => {
    setActiveCandidate(c);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        candidate: activeCandidate,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        setCandidateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
