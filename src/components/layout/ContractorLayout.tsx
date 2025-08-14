import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/axios';

const linkBase = "px-3 py-2 rounded-md text-sm font-medium";
const active = "bg-primary text-white";
const inactive = "text-foreground hover:bg-muted";

const ContractorLayout: React.FC = () => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  useEffect(() => {
    setEmail(user?.email || '');
    // Try to fetch contractor profile for first/last name
    const load = async () => {
      try {
        const res = await api.get('/contractors/me');
        const c = res.data?.data;
        if (c) {
          const first = c.first_name || '';
          const last = c.last_name || '';
          const full = `${first} ${last}`.trim();
          setDisplayName(full || user?.email || '');
          if (!email && c.email) setEmail(c.email);
        }
      } catch {
        setDisplayName(user?.email || '');
      }
    };
    load();
  }, [user, email]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="font-bold text-xl">Contractor</div>
            <nav className="flex items-center gap-2">
              {/* Dashboard link removed; only Settings remains */}
              <NavLink
                to="/contractor/settings"
                className={({ isActive }) => `${linkBase} ${isActive ? active : inactive}`}
              >
                Settings
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium leading-tight">{displayName || user?.email}</div>
              {email && <div className="text-xs text-muted-foreground">{email}</div>}
            </div>
            <Button variant="secondary" onClick={signOut}>Logout</Button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default ContractorLayout;


