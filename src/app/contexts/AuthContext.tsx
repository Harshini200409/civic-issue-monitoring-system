import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'citizen' | 'admin' | 'department';
  phone?: string;
  departmentType?: 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, deptType?: 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general') => Promise<User>;
  logout: () => void;
  register: (name: string, email: string, password: string, phone: string) => Promise<void>;
  setDepartmentType: (departmentType: 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string, deptType?: 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general') => {
    // Mock login - in production, this would be a real API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let newUser;
    
    if (email.includes('admin')) {
      newUser = {
        id: 'admin-1',
        name: 'Admin User',
        email: email,
        role: 'admin' as const,
      };
    } else if (email.includes('dept') || email.includes('department')) {
      // Use provided department type or default to 'general'
      const department = deptType || 'general';
      
      newUser = {
        id: 'dept-1',
        name: `${department.charAt(0).toUpperCase() + department.slice(1)} Department`,
        email: email,
        role: 'department' as const,
        departmentType: department,
      };
    } else {
      newUser = {
        id: 'user-1',
        name: 'John Doe',
        email: email,
        role: 'citizen' as const,
      };
    }
    
    setUser(newUser);
    return newUser;
  };

  const register = async (name: string, email: string, password: string, phone: string) => {
    // Mock registration
    await new Promise(resolve => setTimeout(resolve, 500));
    setUser({
      id: 'user-' + Date.now(),
      name,
      email,
      role: 'citizen',
      phone,
    });
  };

  const logout = () => {
    setUser(null);
  };

  const setDepartmentType = (departmentType: 'roads' | 'sanitation' | 'water' | 'electricity' | 'drainage' | 'general') => {
    if (user && user.role === 'department') {
      setUser({
        ...user,
        departmentType,
        name: `${departmentType.charAt(0).toUpperCase() + departmentType.slice(1)} Department`,
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, setDepartmentType }}>
      {children}
    </AuthContext.Provider>
  );
};