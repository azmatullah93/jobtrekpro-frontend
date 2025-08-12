import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/axios';
import { useToast } from '@/hooks/use-toast';
import React, { useEffect, useState } from 'react';

const ContractorSettings: React.FC = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    homeBaseAddress: '',
    licenseNumber: '',
    licenseState: '',
    insuranceProvider: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    specializations: '' as string, // single value to match onboarding
    skillLevel: '' as 'beginner' | 'intermediate' | 'advanced' | 'expert' | '',
    yearsExperience: '' as number | string,
    hourlyRate: '' as number | string,
    serviceAreas: '' as string, // comma-separated
    serviceRadius: '' as number | string,
    hasVehicle: false,
    vehicleType: '',
    ownsTools: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/contractors/me');
        const c = res.data?.data;
        setForm({
          firstName: c?.first_name || '',
          lastName: c?.last_name || '',
          email: c?.email || '',
          phone: c?.phone || '',
          // Ensure HTML date input friendly format (YYYY-MM-DD)
          dateOfBirth: c?.date_of_birth ? String(c.date_of_birth).split('T')[0] : '',
          homeBaseAddress: c?.home_base_address || '',
          licenseNumber: c?.license_number || '',
          licenseState: c?.license_state || '',
          insuranceProvider: c?.insurance_provider || '',
          emergencyContactName: c?.emergency_contact_name || '',
          emergencyContactPhone: c?.emergency_contact_phone || '',
          specializations: (c?.specializations || [])[0] || '',
          skillLevel: c?.skill_level || '',
          yearsExperience: c?.years_experience ?? '',
          hourlyRate: c?.hourly_rate ?? '',
          serviceAreas: (c?.service_areas || []).join(', '),
          serviceRadius: c?.service_radius ?? '',
          hasVehicle: !!c?.has_vehicle,
          vehicleType: c?.vehicle_type || '',
          ownsTools: !!c?.owns_tools,
        });
      } catch (error: any) {
        const message = error?.response?.data?.message || 'Failed to load contractor settings';
        toast({ title: 'Error', description: message, variant: 'destructive' });
      }
    };
    load();
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/contractors/me', {
        firstName: form.firstName || undefined,
        lastName: form.lastName || undefined,
        phone: form.phone || undefined,
        // Send ISO date (YYYY-MM-DD) if present
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : undefined,
        homeBaseAddress: form.homeBaseAddress || undefined,
        licenseNumber: form.licenseNumber || undefined,
        licenseState: form.licenseState || undefined,
        insuranceProvider: form.insuranceProvider || undefined,
        emergencyContactName: form.emergencyContactName || undefined,
        emergencyContactPhone: form.emergencyContactPhone || undefined,
        specializations: form.specializations ? [form.specializations] : undefined,
        skillLevel: form.skillLevel || undefined,
        yearsExperience: form.yearsExperience === '' ? undefined : Number(form.yearsExperience),
        hourlyRate: form.hourlyRate === '' ? undefined : Number(form.hourlyRate),
        serviceAreas: form.serviceAreas
          ? form.serviceAreas.split(',').map(s => s.trim()).filter(Boolean)
          : undefined,
        serviceRadius: form.serviceRadius === '' ? undefined : Number(form.serviceRadius),
        hasVehicle: form.hasVehicle,
        vehicleType: form.vehicleType || undefined,
        ownsTools: form.ownsTools,
      });
      toast({ title: 'Saved', description: 'Settings updated successfully' });
    } catch (error: any) {
      const message = error?.response?.data?.message || 'Failed to update settings';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-6" onSubmit={onSave}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>First name</Label>
              <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div>
              <Label>Last name</Label>
              <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={form.email} disabled />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="md:col-span-2">
              <Label>Home base address</Label>
              <Input value={form.homeBaseAddress} onChange={(e) => setForm({ ...form, homeBaseAddress: e.target.value })} />
            </div>
            <div>
              <Label>License Number</Label>
              <Input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            </div>
            <div>
              <Label>License State</Label>
              <Input value={form.licenseState} onChange={(e) => setForm({ ...form, licenseState: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label>Insurance Provider</Label>
              <Input value={form.insuranceProvider} onChange={(e) => setForm({ ...form, insuranceProvider: e.target.value })} />
            </div>
            <div>
              <Label>Emergency Contact Name</Label>
              <Input value={form.emergencyContactName} onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })} />
            </div>
            <div>
              <Label>Emergency Contact Phone</Label>
              <Input value={form.emergencyContactPhone} onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })} />
            </div>
            <div>
              <Label>Specialization</Label>
              <Select value={form.specializations} onValueChange={(value) => setForm({ ...form, specializations: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select specialization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cleaning">Cleaning</SelectItem>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="hvac">HVAC</SelectItem>
                  <SelectItem value="landscaping">Landscaping</SelectItem>
                  <SelectItem value="painting">Painting</SelectItem>
                  <SelectItem value="carpentry">Carpentry</SelectItem>
                  <SelectItem value="roofing">Roofing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Skill Level</Label>
              <Select value={form.skillLevel} onValueChange={(value) => setForm({ ...form, skillLevel: value as any })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select skill level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Years Experience</Label>
              <Input type="number" value={form.yearsExperience} onChange={(e) => setForm({ ...form, yearsExperience: e.target.value })} />
            </div>
            <div>
              <Label>Hourly Rate</Label>
              <Input type="number" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <Label>Service Areas (comma separated)</Label>
              <Input value={form.serviceAreas} onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })} />
            </div>
            <div>
              <Label>Service Radius (miles)</Label>
              <Input type="number" value={form.serviceRadius} onChange={(e) => setForm({ ...form, serviceRadius: e.target.value })} />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="hasVehicle" checked={form.hasVehicle} onCheckedChange={(checked) => setForm({ ...form, hasVehicle: checked === true })} />
              <Label htmlFor="hasVehicle">Has Vehicle</Label>
            </div>
            <div>
              <Label>Vehicle Type</Label>
              <Select value={form.vehicleType} onValueChange={(value) => setForm({ ...form, vehicleType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vehicle type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="car">Car</SelectItem>
                  <SelectItem value="truck">Truck</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="ownsTools" checked={form.ownsTools} onCheckedChange={(checked) => setForm({ ...form, ownsTools: checked === true })} />
              <Label htmlFor="ownsTools">Owns Tools</Label>
            </div>
          </div>
          <Button type="submit" disabled={saving}>Save</Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ContractorSettings;


