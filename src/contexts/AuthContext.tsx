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

interface ProfileStatus {
  isComplete: boolean;
  missingFields: string[];
  completionPercentage: number;
  requiresCompletion: boolean;
}

interface AuthContextType {
  user: User | null;
  profileStatus: ProfileStatus | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  fetchUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profileStatus, setProfileStatus] = useState<ProfileStatus | null>(null);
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
    } catch (error: unknown) {
      console.error("Sign in error:", error);
      const errorMessage = error instanceof Error ? error.message : 
        (error as any)?.response?.data?.message || 
        (error as any)?.response?.data || 
        'An error occurred during sign in';
      return { error: errorMessage };
    }
  };

  const signUp = async (
    email: string,
    password: string
  ) => {
    try {
      console.log("Calling signUp function");
      const res = await axios.post("/auth/signup", {
        email,
        password
      });

      const userData = res.data.data.user;

      // For signup, store user data but not token (needs email verification)
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.removeItem("token"); // Ensure no token is stored for unverified users

      return { error: null };
    } catch (error: unknown) {
      console.error("Sign up error:", error);
      const errorMessage = error instanceof Error ? error.message : 
        (error as any)?.response?.data?.message || 
        (error as any)?.response?.data || 
        'An error occurred during sign up';
      return { error: errorMessage };
    }
  };

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.success && res.data.data) {
        const { user: userData, profile, profileStatus: status } = res.data.data;
        
        // Merge user and profile data
        const userWithProfile = {
          id: userData.id,
          email: userData.email,
          emailVerified: userData.emailVerified,
          firstName: profile.firstName,
          lastName: profile.lastName,
          phone: profile.phone,
          companySize: profile.companySize,
          industry: profile.industry,
          businessName: profile.businessName,
          website: profile.website,
        };

        setUser(userWithProfile);
        setProfileStatus(status);
        localStorage.setItem("user", JSON.stringify(userWithProfile));
      }
    } catch (error: unknown) {
      console.error("Error fetching user profile:", error);
      // If token is invalid, clear auth state
      if ((error as any)?.response?.status === 401) {
        setUser(null);
        setProfileStatus(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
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
    } catch (error: unknown) {
      console.error("Logout error:", error);
      // Continue with logout even if API call fails
    } finally {
      // Always clear local state and storage
      setUser(null);
      setProfileStatus(null);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, profileStatus, loading, signIn, signUp, signOut, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};