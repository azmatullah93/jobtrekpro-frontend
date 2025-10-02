import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/axios";
import { Camera, Loader2 } from "lucide-react";

const VAProfile: React.FC = () => {
  const { user, signOut, fetchUserProfile } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName || "");
    setLastName(user.lastName || "");
    setPhone(user.phone || "");
  }, [user]);

  const save = async () => {
    console.log('Save button clicked');
    console.log('Current values:', { firstName, lastName, phone });
    
    try {
      setSaving(true);
      console.log('Sending API request...');
      
      const response = await api.put("/va/me", {
        first_name: firstName,
        last_name: lastName,
        full_name: `${firstName} ${lastName}`.trim(),
        mobile_number: phone || "",
      });
      
      console.log('API response:', response.data);
      
      if (response.data.success) {
        console.log('Profile update successful, refreshing user profile...');
        // Refresh user profile to get updated data
        try { 
          await fetchUserProfile?.(); 
          console.log('Profile updated successfully');
          alert('Profile saved successfully!'); // Temporary feedback
        } catch (error) {
          console.error('Error refreshing profile:', error);
        }
      } else {
        console.error('API returned success: false', response.data);
        alert('Failed to save profile: ' + (response.data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Error saving profile: ' + (error.response?.data?.message || error.message || 'Unknown error'));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("avatar", file);
      await api.post("/va/upload-avatar", form, { headers: { "Content-Type": "multipart/form-data" } });
      try { await fetchUserProfile?.(); } catch (_) {}
    } finally {
      setUploading(false);
      e.currentTarget.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setUploading(true);
    try {
      await api.delete("/va/avatar");
      try { await fetchUserProfile?.(); } catch (_) {}
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>VA Profile</CardTitle>
              <CardDescription>Update your basic profile information</CardDescription>
            </div>
            <Button variant="secondary" onClick={signOut}>Logout</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Profile Photo</Label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="w-16 h-16 border">
                  <AvatarImage src={user?.picture || undefined} alt="Profile" />
                  {/* <AvatarFallback>{(firstName || "U").charAt(0)}</AvatarFallback> */}
                </Avatar>
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                    <Loader2 className="h-4 w-4 text-white animate-spin" />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Button type="button" variant="outline" className="bg-background" onClick={() => document.getElementById('va-avatar-upload')?.click()} disabled={uploading}>
                  <Camera className="h-4 w-4 mr-2" />
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                </Button>
                <input id="va-avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                {user?.picture && (
                  <Button type="button" variant="outline" className="bg-background text-red-600 hover:text-red-700" onClick={handleRemoveAvatar} disabled={uploading}>
                    Remove Photo
                  </Button>
                )}
                <div className="text-xs text-muted-foreground mt-1">Recommended size: 200x200px • Max 5MB</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first">First name</Label>
              <Input 
                id="first" 
                value={firstName} 
                onChange={(e) => {
                  const value = e.target.value.replace(/[^a-zA-Z\s'-]/g, '');
                  setFirstName(value);
                }}
                placeholder="Enter first name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last">Last name</Label>
              <Input 
                id="last" 
                value={lastName} 
                onChange={(e) => {
                  const value = e.target.value.replace(/[^a-zA-Z\s'-]/g, '');
                  setLastName(value);
                }}
                placeholder="Enter last name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input 
                id="phone" 
                type="tel"
                value={phone} 
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9+()\- ]/g, '');
                  setPhone(value);
                }}
                placeholder="Enter phone number"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button 
              onClick={() => {
                console.log('Test button clicked!');
                alert('Test button works!');
              }} 
              variant="outline"
            >
              Test
            </Button>
            <Button 
              onClick={() => {
                console.log('Save button clicked!');
                save();
              }} 
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VAProfile;


