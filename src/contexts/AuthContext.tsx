import axios from "@/lib/axios"; // Your axios instance
import { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  companySize: string;
  industry: string;
  companyName: string;
  website?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    mobileNumber: string,
    companySize: string,
    industry: string,
    companyName: string,
    website?: string
  ) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser && storedUser !== "null" && storedUser !== "undefined") {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Error parsing stored user:", error);
      // Clear invalid data
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      const userData = res.data.data.user;
      const accessToken = res.data.data.accessToken;
      
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", accessToken);
      return { error: null };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    mobileNumber: string,
    companySize: string,
    industry: string,
    companyName: string,
    website?: string
  ) => {
    try {
      console.log("i am calling the signUp function");
      const res = await axios.post("/api/auth/register", {
        email,
        password,
        firstName,
        lastName,
        mobileNumber,
        companySize,
        industry,
        companyName,
        website
      });
      
      // Store user data and token
      const userData = res.data.data.user;
      const accessToken = res.data.data.accessToken;
      
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", accessToken);
      
      return { error: null };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  const signOut = async () => {
    try {
      await axios.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
