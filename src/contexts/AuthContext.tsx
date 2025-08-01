import axios from '@/lib/axios'; // Your axios instance
import { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  fullName: string;
  companyName: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, companyName: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const res = await axios.post('/login', { email, password });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      return { error: null };
    } catch (error: any) {
      return { error: error.response?.data || error.message };
    }
  };

  const signUp = async (email: string, password: string, fullName: string, companyName: string) => {
    try {
      const res = await axios.post('http://192.168.1.28:3001/profile', { email, password, fullName, companyName });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      return { error: null };
    } catch (error: any) {
      return { error: error.response?.data || error.message };
    }
  };

  const signOut = async () => {
    await axios.post('/logout');
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
