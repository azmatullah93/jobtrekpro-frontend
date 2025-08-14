import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/axios';
import React, { useEffect, useState } from 'react';

const ContractorDashboard: React.FC = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/contractors/');
        setProfile(res.data?.data || null);
      } catch {
        setProfile(null);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Contractor Dashboard</CardTitle>
          <CardDescription>Welcome{user?.firstName ? `, ${user.firstName}` : ''}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-md">
              <div className="text-sm text-muted-foreground">Name</div>
              <div className="font-medium">{profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() : '-'}</div>
            </div>
            <div className="p-4 border rounded-md">
              <div className="text-sm text-muted-foreground">Email</div>
              <div className="font-medium">{profile?.email || user?.email || '-'}</div>
            </div>
            <div className="p-4 border rounded-md">
              <div className="text-sm text-muted-foreground">Phone</div>
              <div className="font-medium">{profile?.phone || '-'}</div>
            </div>
            <div className="p-4 border rounded-md">
              <div className="text-sm text-muted-foreground">Home Base</div>
              <div className="font-medium">{profile?.home_base_address || '-'}</div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={signOut}>Logout</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorDashboard;


