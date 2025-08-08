import axios from "@/lib/axios"; // Your axios instance
import { createContext, useContext, useEffect, useState } from "react";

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
    // firstName: string,
    // lastName: string,
    // phone: string,
    // companySize: string,
    // industry: string,
    // businessName: string,
    // website?: string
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

        // Only set user if they are verified AND have a token
        if (userData.emailVerified && storedToken) {
          setUser(userData);
        } else {
          // Clear invalid/incomplete auth state
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          setUser(null);
        }
      }
    } catch (error) {
      console.error("Error parsing stored user:", error);
      // Clear invalid data
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const res = await axios.post("/auth/login", { email, password });
      const userData = res.data.data.user;
      const accessToken = res.data.data.token;

      // Check if email is verified
      if (!userData.emailVerified) {
        // Store user data but not token for unverified users
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.removeItem("token"); // Ensure no token is stored
        return { error: "Please verify your email address before logging in." };
      }

      // User is verified, store both user and token
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", accessToken);

      // Set user state AFTER storing in localStorage to ensure consistency
      setUser(userData);

      return { error: null };
    } catch (error: any) {
      console.error("Sign in error:", error);
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    // firstName: string,
    // lastName: string,
    // phone: string,
    // companySize: string,
    // industry: string,
    // businessName: string,
    // website?: string
  ) => {
    try {
      console.log("Calling signUp function");
      const res = await axios.post("/profile", {
        email,
        password,
        // firstName,
        // lastName,
        // businessName,
        // phone,
        // companySize,
        // industry,
        // website
      });

      const userData = res.data.data.user;

      // For signup, store user data but not token (needs email verification)
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.removeItem("token"); // Ensure no token is stored for unverified users

      return { error: null };
    } catch (error: any) {
      console.error("Sign up error:", error);
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  const signOut = async () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        // Include auth header for logout request
        await axios.post("/auth/logout", {}, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch (error) {
      console.error("Logout error:", error);
      // Continue with logout even if API call fails
    } finally {
      // Always clear local state and storage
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