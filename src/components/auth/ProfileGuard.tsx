import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import ProfileCompletionModal from '@/components/profile/ProfileCompletionModal';

interface ProfileGuardProps {
  children: React.ReactNode;
}

const ProfileGuard: React.FC<ProfileGuardProps> = ({ children }) => {
  const { user, profileStatus, fetchUserProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);

  useEffect(() => {
    const checkProfile = async () => {
      if (user && user.emailVerified) {
        // Fetch fresh profile data
        await fetchUserProfile();
        setLoading(false);
      } else {
        setLoading(false);
      }
    };

    checkProfile();
  }, [user?.id, user?.emailVerified]); // Only depend on user ID and email verification status

  useEffect(() => {
      // Skip onboarding for VA users and admin users; otherwise enforce completion
  if (user?.role === 'va_admin' || user?.role === 'admin') {
    console.log("🔍 ProfileGuard: Skipping profile completion for", user?.role);
    setShowProfileCompletion(false);
    return;
  }
    if (profileStatus && !profileStatus.isComplete && user?.emailVerified) {
      console.log("🔍 ProfileGuard: Profile incomplete, showing completion modal");
      setShowProfileCompletion(true);
    }
  }, [profileStatus, user]);

  const handleProfileCompletion = async () => {
    // Refresh user data after profile completion
    await fetchUserProfile();
    setShowProfileCompletion(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  // If profile is incomplete, show modal and block access (skip for VA and admin users)
  if (user?.role !== 'va_admin' && user?.role !== 'admin' && profileStatus && !profileStatus.isComplete && user?.emailVerified) {
    console.log("🔍 ProfileGuard Debug:", {
      userRole: user?.role,
      isVA: user?.role === 'va_admin',
      isAdmin: user?.role === 'admin',
      profileStatus,
      isComplete: profileStatus?.isComplete,
      emailVerified: user?.emailVerified,
      willBlock: true
    });
    return (
      <>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-semibold">Complete Your Profile</h2>
            <p className="text-muted-foreground">
              Please complete your profile information to access the dashboard.
            </p>
          </div>
        </div>
        
        <ProfileCompletionModal
          open={showProfileCompletion}
          onComplete={handleProfileCompletion}
          missingFields={profileStatus.missingFields || []}
          currentProfile={user}
        />
      </>
    );
  }

  // Profile is complete, render protected content
  return <>{children}</>;
};

export default ProfileGuard;
