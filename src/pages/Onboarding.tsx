import ProfileCompletionModal from '@/components/profile/ProfileCompletionModal'

const Onboarding = () => {
    // Mock profile data for demonstration - in real app this would come from context or API
    const mockProfile = {
        firstName: '',
        lastName: '',
        businessName: '',
        company_size: '',
        website: '',
        phone: '',
        industry: ''
    }

    const mockMissingFields = ['first_name', 'last_name', 'business_name', 'company_size', 'industry']

    const handleOnboardingComplete = () => {
        // This will be called when onboarding is completed
        // For now, we'll just redirect to dashboard or auth
        console.log('Onboarding completed - redirecting...')
        // In a real app, this would handle the completion logic
    }

    return (
        <div className="min-h-screen bg-background">
            <ProfileCompletionModal
                open={true}
                onComplete={handleOnboardingComplete}
                missingFields={mockMissingFields}
                currentProfile={mockProfile}
            />
        </div>
    )
}

export default Onboarding
