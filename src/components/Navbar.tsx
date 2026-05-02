import React from 'react';
import { useAuth } from '../lib/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { Button } from './ui';
import { LogOut, Heart, User, Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import { cn } from '../lib/utils';

export default function Navbar() {
  const { profile } = useAuth();
  const location = useLocation();

  if (!profile) return null;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">MedVault</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-6 mr-6">
             {profile.role === 'patient' && (
               <>
                 <Link to="/patient/dashboard" className={cn("text-sm font-medium", location.pathname === '/patient/dashboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900')}>Dashboard</Link>
                 <Link to="/patient/upload" className={cn("text-sm font-medium", location.pathname === '/patient/upload' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900')}>Upload</Link>
                 <Link to="/patient/timeline" className={cn("text-sm font-medium", location.pathname === '/patient/timeline' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900')}>Timeline</Link>
               </>
             )}
          </div>
          
          <div className="flex items-center gap-2 border-l pl-4 border-gray-100">
            <span className="hidden sm:block text-sm font-medium text-gray-700">{profile.name}</span>
            <Button variant="secondary" size="icon" onClick={() => signOut(auth)} className="h-9 w-9">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
