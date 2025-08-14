import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/axios';
import React, { useEffect, useState } from 'react';

const ContractorHome: React.FC = () => {
  const [profile, setProfile] = useState<any | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/contractors/me');
        setProfile(res.data?.data || null);
      } catch {
        setProfile(null);
      }
    };
    load();
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Contractor Details</CardTitle>
          <CardDescription>Provided at registration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div><span className="text-muted-foreground">First Name:</span> {profile?.first_name || '-'}</div>
            <div><span className="text-muted-foreground">Last Name:</span> {profile?.last_name || '-'}</div>
            <div><span className="text-muted-foreground">Email:</span> {profile?.email || '-'}</div>
            <div><span className="text-muted-foreground">Phone:</span> {profile?.phone || '-'}</div>
            <div><span className="text-muted-foreground">Date of Birth:</span> {profile?.date_of_birth || '-'}</div>
            <div><span className="text-muted-foreground">Home Base Address:</span> {profile?.home_base_address || '-'}</div>
            <div><span className="text-muted-foreground">License Number:</span> {profile?.license_number || '-'}</div>
            <div><span className="text-muted-foreground">License State:</span> {profile?.license_state || '-'}</div>
            <div><span className="text-muted-foreground">Insurance Provider:</span> {profile?.insurance_provider || '-'}</div>
            <div><span className="text-muted-foreground">Emergency Contact Name:</span> {profile?.emergency_contact_name || '-'}</div>
            <div><span className="text-muted-foreground">Emergency Contact Phone:</span> {profile?.emergency_contact_phone || '-'}</div>
            <div><span className="text-muted-foreground">Specializations:</span> {(profile?.specializations || []).join(', ') || '-'}</div>
            <div><span className="text-muted-foreground">Skill Level:</span> {profile?.skill_level || '-'}</div>
            <div><span className="text-muted-foreground">Years Experience:</span> {profile?.years_experience ?? '-'}</div>
            <div><span className="text-muted-foreground">Hourly Rate:</span> {profile?.hourly_rate ?? '-'}</div>
            <div><span className="text-muted-foreground">Service Areas:</span> {(profile?.service_areas || []).join(', ') || '-'}</div>
            <div><span className="text-muted-foreground">Service Radius:</span> {profile?.service_radius ?? '-'}</div>
            <div><span className="text-muted-foreground">Has Vehicle:</span> {profile?.has_vehicle ? 'Yes' : 'No'}</div>
            <div><span className="text-muted-foreground">Vehicle Type:</span> {profile?.vehicle_type || '-'}</div>
            <div><span className="text-muted-foreground">Owns Tools:</span> {profile?.owns_tools ? 'Yes' : 'No'}</div>
            <div><span className="text-muted-foreground">Status:</span> {profile?.status || 'pending'}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorHome;


