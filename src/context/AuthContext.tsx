import React, { createContext, useContext, useState, useEffect } from 'react';
import { Company } from '../types/company';
import { User, UserRole } from '../types/user';
import { TrustPayDatabase } from '../services/db';

interface AuthContextType {
  currentCompany: Company;
  currentUser: User;
  allCompanies: Company[];
  allUsers: User[];
  switchCompany: (companyId: string) => void;
  switchUser: (userId: string) => void;
  switchRole: (role: UserRole) => void;
  updateCompany: (updated: Company) => void;
  createCompany: (newCompany: Omit<Company, 'id'>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allCompanies, setAllCompanies] = useState<Company[]>(TrustPayDatabase.getCompanies());
  const [allUsers, setAllUsers] = useState<User[]>(TrustPayDatabase.getUsers());
  
  const [activeCompanyId, setActiveCompanyId] = useState<string>(TrustPayDatabase.getActiveCompanyId());
  const [activeUserId, setActiveUserId] = useState<string>(TrustPayDatabase.getActiveUserId());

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
    // Find matching seed user with that role
    const matched = allUsers.find(u => u.role === role);
    if (matched) {
      switchUser(matched.id);
    } else {
      // Modify current user role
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

  return (
    <AuthContext.Provider
      value={{
        currentCompany,
        currentUser,
        allCompanies,
        allUsers,
        switchCompany,
        switchUser,
        switchRole,
        updateCompany,
        createCompany,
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
