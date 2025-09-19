import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Plus, Users, Mail, Phone, DollarSign, GamepadIcon } from 'lucide-react';

interface Member {
  id: number;
  name: string;
  email: string;
  phoneno: number;
  balance: number;
  password: string;
  gamesPlayed?: any[];
}

export const MembersManager: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneno: '',
    balance: '',
    password: '',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAllMembers();
      setMembers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching members:', error);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFormLoading(true);

    try {
      await apiService.addMember({
        name: formData.name,
        email: formData.email,
        phoneno: parseInt(formData.phoneno),
        balance: parseInt(formData.balance),
        password: formData.password,
      });
      
      setFormData({ name: '', email: '', phoneno: '', balance: '', password: '' });
      setShowAddForm(false);
      await fetchMembers();
    } catch (error) {
      setError('Failed to add member. Please try again.');
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Members Management</h2>
          <p className="text-gray-400 mt-1">Manage your gaming community</p>
        </div>
        <Button 
          onClick={() => setShowAddForm(!showAddForm)} 
          icon={Plus}
          className="shadow-lg hover:shadow-purple-500/25"
        >
          Add New Member
        </Button>
      </div>

      {showAddForm && (
        <Card className="border-purple-500/20">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Add New Member</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddMember} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter email address"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Phone Number"
                  type="tel"
                  value={formData.phoneno}
                  onChange={(e) => setFormData({ ...formData, phoneno: e.target.value })}
                  placeholder="1234567890"
                  required
                />
                <Input
                  label="Initial Balance"
                  type="number"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                  placeholder="0"
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter password"
                  required
                />
              </div>
              
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <Button type="submit" loading={formLoading}>
                  Add Member
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <Card key={member.id} className="hover:border-purple-500/30 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-lg">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <span className="text-xs text-gray-500">ID: {member.id}</span>
              </div>
              
              <h3 className="text-lg font-semibold text-white mb-1">{member.name}</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-gray-400 text-sm">
                  <Mail className="h-4 w-4" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-400 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>{member.phoneno}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-400" />
                  <span className="text-green-400 font-semibold">{member.balance}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-3 border-t border-gray-700/50">
                <GamepadIcon className="h-4 w-4 text-purple-400" />
                <span className="text-sm text-gray-400">
                  {member.gamesPlayed?.length || 0} games played
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {members.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-400 mb-2">No members found</h3>
            <p className="text-gray-500">Add your first member to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};