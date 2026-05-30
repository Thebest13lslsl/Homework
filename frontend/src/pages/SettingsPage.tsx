import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { toggleTheme } from '../store/slices/uiSlice';
import { Settings, Bell, Shield, Palette, Database } from 'lucide-react';

const SettingsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { theme } = useAppSelector((state) => state.ui);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'integrations' | 'theme'>('profile');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-slate-400">Manage your account and preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700">
        {[
          { id: 'profile', label: 'Profile', icon: Settings },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'theme', label: 'Theme', icon: Palette },
          { id: 'integrations', label: 'Integrations', icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4">Profile Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">Name</label>
              <input
                type="text"
                defaultValue={user?.name}
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-white focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">Email</label>
              <input
                type="email"
                defaultValue={user?.email}
                disabled
                className="w-full px-3 py-2 rounded-lg bg-slate-700/50 border border-slate-600/50 text-slate-400 cursor-not-allowed"
              />
            </div>
            <Button variant="primary">Save Changes</Button>
          </div>
        </Card>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4">Notification Preferences</h2>
          <div className="space-y-4">
            {[
              { label: 'Email Notifications', desc: 'Receive updates via email' },
              { label: 'Deadline Reminders', desc: 'Get notified about upcoming deadlines' },
              { label: 'Grade Updates', desc: 'Be notified when grades are posted' },
              { label: 'Study Recommendations', desc: 'Receive personalized study suggestions' },
            ].map((item) => (
              <div key={item.label} className="flex items-start justify-between p-3 rounded-lg bg-slate-700/20">
                <div>
                  <p className="font-medium text-white">{item.label}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="mt-1 w-4 h-4"
                />
              </div>
            ))}
            <Button variant="primary">Save Preferences</Button>
          </div>
        </Card>
      )}

      {/* Theme Settings */}
      {activeTab === 'theme' && (
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4">Theme</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <button
                onClick={() => dispatch(toggleTheme())}
                className={`flex-1 p-4 rounded-lg border transition-colors ${
                  theme === 'dark'
                    ? 'bg-blue-500/20 border-blue-500/50'
                    : 'border-slate-600/50 hover:bg-slate-700/30'
                }`}
              >
                <p className="font-medium text-white">Dark Mode</p>
              </button>
              <button
                onClick={() => dispatch(toggleTheme())}
                className={`flex-1 p-4 rounded-lg border transition-colors ${
                  theme === 'light'
                    ? 'bg-blue-500/20 border-blue-500/50'
                    : 'border-slate-600/50 hover:bg-slate-700/30'
                }`}
              >
                <p className="font-medium text-white">Light Mode</p>
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* Integration Settings */}
      {activeTab === 'integrations' && (
        <Card variant="glass">
          <h2 className="text-lg font-semibold text-white mb-4">Connected Services</h2>
          <div className="space-y-3">
            {[
              { name: 'Google Classroom', connected: true },
              { name: 'Google Drive', connected: true },
              { name: 'Gmail', connected: false },
              { name: 'Canvas', connected: false },
            ].map((service) => (
              <div key={service.name} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/20 border border-slate-600/20">
                <p className="font-medium text-white">{service.name}</p>
                <Button
                  variant={service.connected ? 'secondary' : 'primary'}
                  size="sm"
                >
                  {service.connected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SettingsPage;
