import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { LogOut, GamepadIcon } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, userType, logout } = useAuth();

  return (
    <header className="bg-gray-800/90 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-lg">
              <GamepadIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                BigGamingThings
              </h1>
              <p className="text-sm text-gray-400 capitalize">{userType} Dashboard</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-300">Welcome back,</p>
              <p className="font-medium text-white">
                {user?.user?.name || user?.email || 'User'}
              </p>
            </div>
            <Button variant="ghost" onClick={logout} icon={LogOut}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};