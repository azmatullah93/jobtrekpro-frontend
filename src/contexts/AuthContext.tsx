import axios from "@/lib/axios"; // Your axios instance
import { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName: string;
  lastName: string;
  phone: string;
  companySize: string;
  industry: string;
  businessName: string;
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
    phone: string,
    companySize: string,
    industry: string,
    businessName: string,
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
      const storedToken = localStorage.getItem("token");
      
      if (storedUser && storedUser !== "null" && storedUser !== "undefined") {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // If user is verified but no token, they need to log in again
        if (userData.emailVerified && !storedToken) {
          // Keep user data but don't consider them fully authenticated
          console.log("User verified but no token - needs to log in");
        }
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
      const res = await axios.post("/auth/login", { email, password });
      const userData = res.data.data.user;
      const accessToken = res.data.data.token;
      
      // If email is not verified, don't store token
      if (!userData.emailVerified) {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        return { error: "Please verify your email address before logging in." };
      }
      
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
    phone: string,
    companySize: string,
    industry: string,
    businessName: string,
    website?: string
  ) => {
    try {
      console.log("i am calling the signUp function");
      const res = await axios.post("/auth/signup", {
        email,
        password,
        firstName,
        lastName,
        businessName,
        phone,
        companySize,
        industry,
        website
      });
      
      // Store user data but NOT the token (user needs to verify email first)
      const userData = res.data.data.user;
      
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      // Don't store token until email is verified
      
      return { error: null };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  const signOut = async () => {
    try {
      await axios.post("/auth/logout");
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
