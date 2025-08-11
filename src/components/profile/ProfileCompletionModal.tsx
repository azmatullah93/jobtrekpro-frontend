import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import axios from '@/lib/axios';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

interface ProfileCompletionData {
  firstName: string;
  lastName: string;
  businessName: string;
  phone: string;
  companySize: string;
  industry: string;
  website?: string;
  businessAddress?: string;
  businessEmail?: string;
  businessPhone?: string;
  businessWebsite?: string;
  businessDescription?: string;
  businessType?: string;
  licenseNumber?: string;
  taxId?: string;
  logoUrl?: string;
}


interface ProfileCompletionModalProps {
  open: boolean;
  onComplete: () => void;
  missingFields: string[];
  currentProfile: any;
}

const COMPANY_SIZES = [
  { value: '1-5', label: '1-5 employees' },
  { value: '6-20', label: '6-20 employees' },
  { value: '21-50', label: '21-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '200+', label: '200+ employees' },
];

const INDUSTRIES = [
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'pool-service', label: 'Pool Service' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'cleaning', label: 'Cleaning Services' },
  { value: 'pest-control', label: 'Pest Control' },
  { value: 'handyman', label: 'Handyman Services' },
  { value: 'home-security', label: 'Home Security' },
  { value: 'other', label: 'Other' },
];

const ProfileCompletionModal: React.FC<ProfileCompletionModalProps> = ({
  open,
  onComplete,
  missingFields,
  currentProfile
}) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<ProfileCompletionData>({
    defaultValues: {
      firstName: currentProfile?.firstName || '',
      lastName: currentProfile?.lastName || '',
      businessName: currentProfile?.businessName || '',
      phone: currentProfile?.phone || '',
      companySize: currentProfile?.companySize || '',
      industry: currentProfile?.industry || '',
      website: currentProfile?.website || '',
    }
  });

  const onSubmit = async (data: ProfileCompletionData) => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      // Update profile via API
      const response = await axios.put('/profile/', {
        first_name: data.firstName,
        last_name: data.lastName,
        full_name: `${data.firstName} ${data.lastName}`,
        business_name: data.businessName,
        phone: data.phone,
        company_size: data.companySize,
        industry: data.industry,
        website: data.website || null,
        business_address: data.businessAddress || null,
        business_email: data.businessEmail || null,
        business_phone: data.businessPhone || null,
        business_website: data.businessWebsite || null,
        business_description: data.businessDescription || null,
        business_type: data.businessType || null,
        license_number: data.licenseNumber || null,
        tax_id: data.taxId || null,
        logo_url: data.logoUrl || null,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });


      if (response.data.success) {
        toast({
          title: "Profile Updated",
          description: "Your profile has been completed successfully!",
          variant: "default",
        });

        onComplete();
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFieldMissing = (fieldName: string) => {
    const fieldMapping: Record<string, string> = {
      firstName: 'first_name',
      lastName: 'last_name',
      businessName: 'business_name',
      phone: 'phone',
      companySize: 'company_size',
      industry: 'industry'
    };

    return missingFields.includes(fieldMapping[fieldName]);
  };

  return (
    <Dialog open={open} onOpenChange={() => { }}>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Complete Your Profile
          </DialogTitle>
          <DialogDescription>
            Please complete the missing information in your profile to access the dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className={isFieldMissing('firstName') ? 'text-red-500' : ''}>
                First Name {isFieldMissing('firstName') && '*'}
              </Label>
              <Input
                id="firstName"
                {...register('firstName', { required: 'First name is required' })}
                className={isFieldMissing('firstName') ? 'border-red-300' : ''}
              />
              {errors.firstName && (
                <p className="text-sm text-red-500">{errors.firstName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName" className={isFieldMissing('lastName') ? 'text-red-500' : ''}>
                Last Name {isFieldMissing('lastName') && '*'}
              </Label>
              <Input
                id="lastName"
                {...register('lastName', { required: 'Last name is required' })}
                className={isFieldMissing('lastName') ? 'border-red-300' : ''}
              />
              {errors.lastName && (
                <p className="text-sm text-red-500">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessName" className={isFieldMissing('businessName') ? 'text-red-500' : ''}>
              Business Name {isFieldMissing('businessName') && '*'}
            </Label>
            <Input
              id="businessName"
              {...register('businessName', { required: 'Business name is required' })}
              className={isFieldMissing('businessName') ? 'border-red-300' : ''}
            />
            {errors.businessName && (
              <p className="text-sm text-red-500">{errors.businessName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className={isFieldMissing('phone') ? 'text-red-500' : ''}>
              Phone Number {isFieldMissing('phone') && '*'}
            </Label>
            <Input
              id="phone"
              type="tel"
              {...register('phone', { required: 'Phone number is required' })}
              className={isFieldMissing('phone') ? 'border-red-300' : ''}
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="companySize" className={isFieldMissing('companySize') ? 'text-red-500' : ''}>
              Company Size {isFieldMissing('companySize') && '*'}
            </Label>
            <Select
              value={watch('companySize')}
              onValueChange={(value) => setValue('companySize', value)}
            >
              <SelectTrigger className={isFieldMissing('companySize') ? 'border-red-300' : ''}>
                <SelectValue placeholder="Select company size" />
              </SelectTrigger>
              <SelectContent>
                {COMPANY_SIZES.map((size) => (
                  <SelectItem key={size.value} value={size.value}>
                    {size.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.companySize && (
              <p className="text-sm text-red-500">{errors.companySize.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry" className={isFieldMissing('industry') ? 'text-red-500' : ''}>
              Industry {isFieldMissing('industry') && '*'}
            </Label>
            <Select
              value={watch('industry')}
              onValueChange={(value) => setValue('industry', value)}
            >
              <SelectTrigger className={isFieldMissing('industry') ? 'border-red-300' : ''}>
                <SelectValue placeholder="Select your industry" />
              </SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((industry) => (
                  <SelectItem key={industry.value} value={industry.value}>
                    {industry.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.industry && (
              <p className="text-sm text-red-500">{errors.industry.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website (Optional)</Label>
            <Input
              id="website"
              type="url"
              placeholder="https://your-website.com"
              {...register('website')}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="businessAddress">Business Address</Label>
            <Input id="businessAddress" {...register('businessAddress')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessEmail">Business Email</Label>
            <Input id="businessEmail" type="email" {...register('businessEmail')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessPhone">Business Phone</Label>
            <Input id="businessPhone" {...register('businessPhone')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessWebsite">Business Website</Label>
            <Input id="businessWebsite" type="url" {...register('businessWebsite')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessDescription">Business Description</Label>
            <Input id="businessDescription" {...register('businessDescription')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessType">Business Type</Label>
            <Input id="businessType" {...register('businessType')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="licenseNumber">License Number</Label>
            <Input id="licenseNumber" {...register('licenseNumber')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taxId">Tax ID</Label>
            <Input id="taxId" {...register('taxId')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input id="logoUrl" type="url" {...register('logoUrl')} />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Complete Profile
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileCompletionModal;
