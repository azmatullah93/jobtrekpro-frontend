import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProfileGuardProps {
  children: React.ReactNode;
}

const ProfileGuard: React.FC<ProfileGuardProps> = ({ children }) => {
  const { user, profileStatus, fetchUserProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isProfileChecked, setIsProfileChecked] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      if (user && user.emailVerified) {
        await fetchUserProfile();
      }
      setIsProfileChecked(true);
    };

    if (!authLoading) {
      checkProfile();
    }
  }, [user, authLoading, fetchUserProfile]);

  useEffect(() => {
    if (isProfileChecked && profileStatus && !profileStatus.isComplete && user?.emailVerified) {
      navigate("/profile-completion", { replace: true });
    }
  }, [isProfileChecked, profileStatus, user, navigate]);

  if (!isProfileChecked || (profileStatus && !profileStatus.isComplete)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Profile is complete, render protected content
  return <>{children}</>;
};

export default ProfileGuard;
