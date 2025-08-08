import axios from "@/lib/axios"; // Your axios instance
import { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  companySize?: string;
  industry?: string;
  businessName?: string;
  website?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  onboardingRequired: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; redirectTo?: string }>;
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  completeOnboarding: (profileData: {
    firstName: string;
    lastName: string;
    businessName: string;
    phone: string;
    companySize: string;
    industry: string;
    website?: string;
  }) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingRequired, setOnboardingRequired] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");

        if (storedUser && storedUser !== "null" && storedUser !== "undefined") {
          const userData = JSON.parse(storedUser);

                     // Set user if they are verified (with or without token)
           if (userData.emailVerified) {
             setUser(userData);
             
             // If they have a token, check onboarding status
             if (storedToken) {
               try {
                 const response = await axios.get("/profile", {
                   headers: { Authorization: `Bearer ${storedToken}` }
                 });
                 const profile = response.data.data.profile;
                 
                 console.log("Profile check result:", profile);
                 
                 // Check if profile exists and has required fields
                 if (profile && profile.first_name && profile.last_name && profile.business_name && 
                     profile.phone && profile.company_size && profile.industry) {
                   console.log("Profile complete, onboarding not required");
                   setOnboardingRequired(false);
                 } else {
                   console.log("Profile incomplete, onboarding required");
                   setOnboardingRequired(true);
                 }
               } catch (error) {
                 console.error("Error checking profile status:", error);
                 setOnboardingRequired(true);
               }
             } else {
               // No token but verified - they need onboarding
               console.log("Verified user without token, onboarding required");
               setOnboardingRequired(true);
             }
           } else {
             // User not verified - keep them but don't clear data
             setUser(userData);
             setOnboardingRequired(false);
           }
        }
      } catch (error) {
        console.error("Error parsing stored user:", error);
        // Clear invalid data
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
        setOnboardingRequired(false);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const res = await axios.post("/auth/login", { email, password });
      const userData = res.data.data.user;
      const accessToken = res.data.data.token;
      const onboardingRequired = res.data.data.onboardingRequired;
      const redirectTo = res.data.data.redirectTo;

      // Check if email is verified
      if (!userData.emailVerified) {
        // Store user data but not token for unverified users
        setUser(userData);
        setOnboardingRequired(false);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.removeItem("token"); // Ensure no token is stored
        return { error: "Please verify your email address before logging in." };
      }

      // User is verified, store both user and token
      localStorage.setItem("user", JSON.stringify(userData));
      localStorage.setItem("token", accessToken);

      // Set user state AFTER storing in localStorage to ensure consistency
      setUser(userData);
      setOnboardingRequired(onboardingRequired);

      return { error: null, redirectTo };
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
      const res = await axios.post("/auth/profile", {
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
      setOnboardingRequired(false);
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  };

  const completeOnboarding = async (profileData: {
    firstName: string;
    lastName: string;
    businessName: string;
    phone: string;
    companySize: string;
    industry: string;
    website?: string;
  }) => {
    try {
      // Use the existing profile API to update the profile
      const res = await axios.put("/profile", profileData);
      const userData = res.data.data.user;
      
      // Update user with profile data
      const updatedUser = {
        ...user,
        ...userData,
      };
      
      setUser(updatedUser);
      setOnboardingRequired(false);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      return { error: null };
    } catch (error: any) {
      console.error("Complete onboarding error:", error);
      const errorMessage = error.response?.data?.message || error.response?.data || error.message;
      return { error: errorMessage };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, onboardingRequired, signIn, signUp, signOut, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};