import React, { useState } from 'react';
import { Header } from '../layout/Header';
import { GamesManager } from './GamesManager';
import { MembersManager } from './MembersManager';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { Card, CardContent } from '../ui/Card';
import { 
  GamepadIcon, 
  Users, 
  Target
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'games' | 'members' | 'analytics'>('analytics');

  const tabs = [
    { id: 'games', label: 'Games', icon: GamepadIcon },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: Target },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'games':
        return <GamesManager />;
      case 'members':
        return <MembersManager />;
      case 'analytics':
        return <AnalyticsDashboard />;
      default:
        return <AnalyticsDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-gray-900">
      <Header />
      
      <div className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <nav className="flex space-x-1 bg-gray-800/50 rounded-xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {renderContent()}
      </div>
    </div>
  );
};