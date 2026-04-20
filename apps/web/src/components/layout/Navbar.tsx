import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Activity, Bell, LayoutDashboard, Settings, User as UserIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors rounded-md',
      isActive
        ? 'bg-orange-50 text-orange-600'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    );

  return (
    <nav className="border-b bg-background sticky top-0 z-40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
            <img 
              src="https://decoded-studios-storage.s3.ap-southeast-2.amazonaws.com/documents/69322bc1d2f68d019fbcef57/3pm-contractor-no-bg-black-eb1303c8.png" 
              alt="Logo" 
              className="h-8 w-auto object-contain" 
            />
            <span className="font-bold text-xl tracking-tight hidden sm:inline-block">
              Trend<span className="text-orange-500">Pulse</span>
            </span>
          </Link>

          {user && (
            <div className="hidden md:flex items-center gap-2">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Feed
              </NavLink>
              <NavLink to="/monitors" className={navLinkClass}>
                <Activity className="w-4 h-4" />
                Monitors
              </NavLink>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Button variant="ghost" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button className="bg-orange-500 hover:bg-orange-600 text-white" asChild>
                <Link to="/signup">Sign up</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="icon" asChild>
                <Link to="/settings">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                </Link>
              </Button>
              <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-semibold cursor-pointer">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};