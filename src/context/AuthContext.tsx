import React, { createContext, useContext, useState, useEffect } from 'react';
import { Company } from '../types/company';
import { User, UserRole } from '../types/user';
import { TrustPayDatabase } from '../services/db';

interface AuthContextType {
  isAuthenticated: boolean;
  currentCompany: Company;
  currentUser: User;
  allCompanies: Company[];
  allUsers: User[];
  switchCompany: (companyId: string) => void;
  switchUser: (userId: string) => void;
  switchRole: (role: UserRole) => void;
  updateCompany: (updated: Company) => void;
  createCompany: (newCompany: Omit<Company, 'id'>) => void;
  loginWithEmail: (email: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  registerWithEmailOrGoogle: (data: { companyName: string; rnc: string; adminName: string; email: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allCompanies, setAllCompanies] = useState<Company[]>(TrustPayDatabase.getCompanies());
  const [allUsers, setAllUsers] = useState<User[]>(TrustPayDatabase.getUsers());
  
  const [activeCompanyId, setActiveCompanyId] = useState<string>(TrustPayDatabase.getActiveCompanyId());
  const [activeUserId, setActiveUserId] = useState<string>(TrustPayDatabase.getActiveUserId());
  
  // Auth state persisted in localStorage
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('trustpay_auth_session') === 'true';
  });

  const currentCompany = allCompanies.find(c => c.id === activeCompanyId) || allCompanies[0];
  const currentUser = allUsers.find(u => u.id === activeUserId) || allUsers[0];

  const switchCompany = (companyId: string) => {
    setActiveCompanyId(companyId);
    TrustPayDatabase.setActiveCompanyId(companyId);
  };

  const switchUser = (userId: string) => {
    setActiveUserId(userId);
    TrustPayDatabase.setActiveUserId(userId);
    const targetUser = allUsers.find(u => u.id === userId);
    if (targetUser && targetUser.companyId !== activeCompanyId) {
      switchCompany(targetUser.companyId);
    }
  };

  const switchRole = (role: UserRole) => {
    const matched = allUsers.find(u => u.role === role);
    if (matched) {
      switchUser(matched.id);
    } else {
      const updatedUser = { ...currentUser, role };
      const updatedList = allUsers.map(u => u.id === currentUser.id ? updatedUser : u);
      setAllUsers(updatedList);
      TrustPayDatabase.saveUsers(updatedList);
    }
  };

  const updateCompany = (updated: Company) => {
    const list = allCompanies.map(c => c.id === updated.id ? updated : c);
    setAllCompanies(list);
    TrustPayDatabase.saveCompanies(list);
  };

  const createCompany = (newCompany: Omit<Company, 'id'>) => {
    const id = 'comp_' + Date.now().toString(36);
    const fullCompany: Company = { ...newCompany, id };
    const list = [...allCompanies, fullCompany];
    setAllCompanies(list);
    TrustPayDatabase.saveCompanies(list);
    switchCompany(id);
  };

  const loginWithEmail = async (email: string): Promise<boolean> => {
    // Check if user exists with this email or link to primary user
    const matchedUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (matchedUser) {
      switchUser(matchedUser.id);
    }
    setIsAuthenticated(true);
    localStorage.setItem('trustpay_auth_session', 'true');
    return true;
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    // Quick Google OAuth simulation
    setIsAuthenticated(true);
    localStorage.setItem('trustpay_auth_session', 'true');
    return true;
  };

  const registerWithEmailOrGoogle = async (data: {
    companyName: string;
    rnc: string;
    adminName: string;
    email: string;
  }): Promise<void> => {
    const newCompId = 'comp_' + Date.now().toString(36);
    const newUserId = 'usr_' + Date.now().toString(36);

    const newCompany: Company = {
      id: newCompId,
      name: data.companyName,
      rnc: data.rnc,
      activity: 'Servicios Profesionales y Comerciales',
      tssId: 'RP-' + Math.floor(100000 + Math.random() * 900000),
      dgiiRegime: 'GENERAL',
      currency: 'DOP',
      fiscalYearStartMonth: 1,
      address: 'Santo Domingo, República Dominicana',
      city: 'Santo Domingo',
      phone: '(809) 555-0199',
      email: data.email,
      currentFiscalPeriod: '2026-08',
    };

    const newUser: User = {
      id: newUserId,
      name: data.adminName,
      email: data.email,
      role: 'COMPANY_ADMIN',
      companyId: newCompId,
      title: 'Administrador Principal',
    };

    const updatedCompanies = [...allCompanies, newCompany];
    const updatedUsers = [...allUsers, newUser];

    setAllCompanies(updatedCompanies);
    setAllUsers(updatedUsers);

    TrustPayDatabase.saveCompanies(updatedCompanies);
    TrustPayDatabase.saveUsers(updatedUsers);

    setActiveCompanyId(newCompId);
    setActiveUserId(newUserId);
    TrustPayDatabase.setActiveCompanyId(newCompId);
    TrustPayDatabase.setActiveUserId(newUserId);

    setIsAuthenticated(true);
    localStorage.setItem('trustpay_auth_session', 'true');
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('trustpay_auth_session');
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        currentCompany,
        currentUser,
        allCompanies,
        allUsers,
        switchCompany,
        switchUser,
        switchRole,
        updateCompany,
        createCompany,
        loginWithEmail,
        loginWithGoogle,
        registerWithEmailOrGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
