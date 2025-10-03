import ProfileCompletionModal from '@/components/profile/ProfileCompletionModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import axios from '@/lib/axios';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';


const VerifyEmail = () => {
    const { user, profileStatus, fetchUserProfile } = useAuth();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [verifying, setVerifying] = useState(false);
    const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
    const [showProfileCompletion, setShowProfileCompletion] = useState(false);
    const [profileData, setProfileData] = useState<any>(null);
    const [verificationProfileStatus, setVerificationProfileStatus] = useState<any>(null);
    const [resending, setResending] = useState(false);
    const [resendSuccess, setResendSuccess] = useState(false);
    const [pendingEmail, setPendingEmail] = useState<string | null>(null);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [canResend, setCanResend] = useState(true);

    const token = searchParams.get('token');

    useEffect(() => {
        if (token) {
            verifyEmail(token);
        }
    }, [token]);

    useEffect(() => {
        // Get pending email from localStorage
        const storedEmail = localStorage.getItem('pendingVerificationEmail');
        if (storedEmail) {
            setPendingEmail(storedEmail);
        }

        // Check for initial signup cooldown
        const signupTimestamp = localStorage.getItem('signupTimestamp');
        if (signupTimestamp) {
            const timeSinceSignup = Date.now() - parseInt(signupTimestamp);
            const remainingCooldown = Math.max(0, 60000 - timeSinceSignup); // 60 seconds = 1 minute

            if (remainingCooldown > 0) {
                setCanResend(false);
                setResendCooldown(Math.ceil(remainingCooldown / 1000));
            }
        }
    }, []);

    // Cooldown timer effect
    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (resendCooldown > 0) {
            interval = setInterval(() => {
                setResendCooldown((prev) => {
                    if (prev <= 1) {
                        setCanResend(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (interval) {
                clearInterval(interval);
            }
        };
    }, [resendCooldown]);

    const verifyEmail = async (verificationToken: string) => {
        console.log('🔄 Starting email verification with token:', verificationToken);
        setVerifying(true);
        try {
            console.log('📤 Sending verification request to /auth/verify');
            const response = await axios.post('/auth/verify', {
                token: verificationToken
            });

            console.log('📥 Verification response:', response.data);

            if (response.data.success) {
                console.log("Verification successful");
                setVerificationStatus('success');

                // Clean up pending email and signup timestamp from localStorage
                localStorage.removeItem('pendingVerificationEmail');
                localStorage.removeItem('signupTimestamp');

                // Update user data from verification response
                if (response.data.data && response.data.data.user) {
                    const verifiedUser = response.data.data.user;
                    const profile = response.data.data.profile;
                    const profileStatus = response.data.data.profileStatus;

                    // Store the token from the response
                    if (response.data.data.token) {
                        localStorage.setItem("token", response.data.data.token);
                        console.log("Token stored from verification response");
                    }

                    // Merge user and profile data
                    const userWithProfile = {
                        ...verifiedUser,
                        firstName: profile.firstName,
                        lastName: profile.lastName,
                        phone: profile.phone,
                        companySize: profile.companySize,
                        industry: profile.industry,
                        businessName: profile.businessName,
                        website: profile.website,
                        role: profile.role,
                    };

                    localStorage.setItem("user", JSON.stringify(userWithProfile));
                    console.log("User data updated:", userWithProfile);

                    // Check if profile needs completion
                    if (profileStatus && !profileStatus.isComplete) {
                        console.log("Profile incomplete, showing completion modal");
                        setProfileData(profile);
                        setVerificationProfileStatus(profileStatus);
                        setShowProfileCompletion(true);
                    } else {
                        // Profile is complete, navigate to dashboard
                        console.log("Profile complete, navigating based on role...");
                        setTimeout(() => {
                            const isContractor = (profile.role === 'contractor');
                            window.location.href = isContractor ? '/contractor' : '/dashboard';
                        }, 2000);
                    }
                } else if (user) {
                    // Fallback: update existing user state
                    const updatedUser = { ...user, emailVerified: true };
                    localStorage.setItem("user", JSON.stringify(updatedUser));
                    console.log("Updated existing user:", updatedUser);

                    // Navigate based on role as fallback
                    setTimeout(() => {
                        const stored = localStorage.getItem('user');
                        const u = stored ? JSON.parse(stored) : null;
                        const isContractor = u?.role === 'contractor';
                        window.location.href = isContractor ? '/contractor' : '/dashboard';
                    }, 2000);
                }
            }
        } catch (error: any) {
            console.error('❌ Verification error:', error);
            console.error('❌ Error response:', error.response?.data);
            setVerificationStatus('error');
            const errorMessage = error.response?.data?.message || 'Verification failed';
            console.log('🚨 Error message:', errorMessage);
            toast({
                title: "Verification failed",
                description: errorMessage,
                variant: "destructive",
            });
        } finally {
            setVerifying(false);
        }
    };

    const handleProfileCompletion = async () => {
        // Refresh user data after profile completion
        await fetchUserProfile();
        setShowProfileCompletion(false);
    };

    const resendVerificationEmail = async () => {
        const emailToUse = user?.email || pendingEmail;

        if (!emailToUse) {
            toast({
                title: 'Error',
                description: 'No email address found',
                variant: 'destructive'
            });
            return;
        }

        setResending(true);
        try {
            const response = await axios.post('/auth/resend-verification', {
                email: emailToUse
            });

            if (response.data.success) {
                setResendSuccess(true);
                setCanResend(false);
                setResendCooldown(60); // 60 seconds = 1 minute
                toast({
                    title: 'Verification email sent',
                    description: 'Please check your email for the verification link.'
                });
            }
        } catch (error: any) {
            console.error('Resend verification error:', error);
            const errorMessage = error.response?.data?.message || 'Failed to resend verification email';
            toast({
                title: 'Error',
                description: errorMessage,
                variant: 'destructive'
            });
        } finally {
            setResending(false);
        }
    };


    // If user is not logged in but has a token, show verification UI
    if (!user && token) {
        if (verifying) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-background">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                        <p className="text-muted-foreground">Verifying your email...</p>
                    </div>
                </div>
            );
        }

        if (verificationStatus === 'success') {
            return (
                <div className="min-h-screen flex items-center justify-center bg-background">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2 text-green-600">
                                <CheckCircle className="h-6 w-6" />
                                Email Verified!
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-4">
                            <p className="text-muted-foreground">
                                {showProfileCompletion ? 'Please complete onboarding to continue.' : 'Your email has been successfully verified. Redirecting you to the dashboard...'}
                            </p>
                            {!showProfileCompletion && <Loader2 className="h-4 w-4 animate-spin mx-auto" />}
                            <div className="pt-4">
                                <Button
                                    onClick={() => window.location.href = '/dashboard'}
                                    variant="outline"
                                    size="sm"
                                >
                                    {showProfileCompletion ? 'Go to Dashboard' : 'Continue to Dashboard'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {showProfileCompletion && profileData && (
                        <ProfileCompletionModal
                            open={showProfileCompletion}
                            onComplete={handleProfileCompletion}
                            missingFields={verificationProfileStatus?.missingFields || []}
                            currentProfile={profileData}
                        />
                    )}
                </div>
            );
        }

        if (verificationStatus === 'error') {
            return (
                <div className="min-h-screen flex items-center justify-center bg-background">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-center gap-2 text-red-600">
                                <XCircle className="h-6 w-6" />
                                Verification Failed
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-4">
                            <p className="text-muted-foreground">
                                The verification link is invalid or has expired. Please try signing up again or contact support.
                            </p>
                            <Button onClick={() => navigate('/auth')} className="w-full">
                                Back to Sign Up
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            );
        }

        // Default loading state when token exists but verification hasn't started yet
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Preparing verification...</p>
                </div>
            </div>
        );
    }

    // If user is not logged in and no token, show verification waiting page with email input
    if (!user && !token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2">
                            Verify Your Email
                        </CardTitle>
                        <CardDescription className='text-center'>
                            Please verify your email address to access the dashboard
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center space-y-4">
                            <p className="text-muted-foreground">
                                We've sent a verification link to:
                                <br />
                                <span className="font-medium text-foreground">{pendingEmail || 'your email address'}</span>
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Click the link in the email to verify your account. If you don't see the email, check your spam folder.
                            </p>

                            {resendSuccess && (
                                <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                                    <p className="text-sm text-green-800">
                                        ✅ Verification email sent successfully! Please check your email.
                                    </p>
                                </div>
                            )}

                            <div className="space-y-3">
                                <Button
                                    onClick={resendVerificationEmail}
                                    disabled={resending || !canResend}
                                    variant="outline"
                                    className="w-full"
                                >
                                    {resending ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Sending...
                                        </>
                                    ) : !canResend ? (
                                        `Resend in ${resendCooldown}s`
                                    ) : (
                                        'Resend Verification Email'
                                    )}
                                </Button>

                                <Button
                                    onClick={() => navigate('/auth')}
                                    variant="default"
                                    className="w-full"
                                >
                                    Back to Login
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // If user is already verified and no token, redirect to dashboard
    if (user && user.emailVerified && !token) {
        return <Navigate to="/dashboard" replace />;
    }

    // Show verification status for users with session
    if (token && user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p className="text-muted-foreground">Verifying your email...</p>
                </div>
            </div>
        );
    }

    // Show waiting for verification page
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2">
                        Verify Your Email
                    </CardTitle>
                    <CardDescription className='text-center'>
                        Please verify your email address to access the dashboard
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="text-center space-y-4">
                        <p className="text-muted-foreground">
                            We've sent a verification link to:
                            <br />
                            <span className="font-medium text-foreground">{user.email}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Click the link in the email to verify your account. If you don't see the email, check your spam folder.
                        </p>

                        {resendSuccess && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                                <p className="text-sm text-green-800">
                                    ✅ Verification email sent successfully! Please check your email.
                                </p>
                            </div>
                        )}

                        <div className="space-y-3">
                            <Button
                                onClick={resendVerificationEmail}
                                disabled={resending || !canResend}
                                variant="outline"
                                className="w-full"
                            >
                                {resending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : !canResend ? (
                                    `Resend in ${resendCooldown}s`
                                ) : (
                                    'Resend Verification Email'
                                )}
                            </Button>

                            <Button
                                onClick={() => navigate('/auth')}
                                variant="default"
                                className="w-full"
                            >
                                Back to Login
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Profile Completion Modal */}
            {showProfileCompletion && profileData && profileStatus && (
                <ProfileCompletionModal
                    open={showProfileCompletion}
                    onComplete={handleProfileCompletion}
                    missingFields={profileStatus.missingFields || []}
                    currentProfile={profileData}
                />
            )}
        </div>
    );
};

export default VerifyEmail;

