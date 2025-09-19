import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage, type Language } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { languages } from '@/lib/i18n';
import { 
  User,
  Phone,
  Globe,
  Bell,
  MapPin,
  FileDown,
  Shield,
  HelpCircle,
  Info,
  LogOut,
  Edit,
  Camera,
  AlertTriangle,
  Download,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import type { User as UserType, UserPreferences } from '@shared/schema';

interface ProfileItemProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  onClick?: () => void;
  testId?: string;
}

function ProfileItem({ icon: Icon, title, subtitle, action, onClick, testId }: ProfileItemProps) {
  return (
    <div
      className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer"
      onClick={onClick}
      data-testid={testId}
    >
      <div className="flex items-center">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="font-medium text-foreground">{title}</p>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center">
        {action}
        {onClick && <ChevronRight className="w-5 h-5 text-muted-foreground ml-2" />}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [, navigate] = useRouterLocation();
  const { user, logout, updateProfile } = useAuth();
  const { currentLanguage, setLanguage, t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [showPersonalInfoDialog, setShowPersonalInfoDialog] = useState(false);
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);
  const [editedUser, setEditedUser] = useState<Partial<UserType>>({});

  // Fetch user preferences
  const { data: preferencesData } = useQuery({
    queryKey: ['/api/preferences']
  });

  // Fetch emergency contacts
  const { data: contactsData } = useQuery({
    queryKey: ['/api/emergency-contacts']
  });

  // Fetch recent incidents
  const { data: incidentsData } = useQuery({
    queryKey: ['/api/incidents'],
    select: (data) => data.incidents?.slice(0, 5) || []
  });

  const preferences = preferencesData?.preferences as UserPreferences;
  const emergencyContacts = contactsData?.contacts || [];
  const recentIncidents = incidentsData || [];

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: Partial<UserPreferences>) => {
      const response = await apiRequest('PUT', '/api/preferences', updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/preferences'] });
      toast({
        title: t('success'),
        description: 'Settings updated successfully'
      });
    }
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates: Partial<UserType>) => {
      await updateProfile(updates);
    },
    onSuccess: () => {
      setShowPersonalInfoDialog(false);
      setEditedUser({});
      toast({
        title: t('success'),
        description: 'Profile updated successfully'
      });
    }
  });

  const handlePreferenceToggle = (key: keyof UserPreferences, value: boolean) => {
    updatePreferencesMutation.mutate({ [key]: value });
  };

  const handleLanguageChange = async (language: Language) => {
    await setLanguage(language);
    setShowLanguageDialog(false);
    
    // Update user preference
    if (user) {
      updateProfile({ preferredLanguage: language });
    }
  };

  const handleExportData = async (format: 'json' | 'csv') => {
    try {
      const response = await fetch(`/api/export/incidents?format=${format}`, {
        credentials: 'include'
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      if (format === 'csv') {
        const text = await response.text();
        const blob = new Blob([text], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tourmate-data.csv';
        a.click();
      } else {
        const data = await response.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tourmate-data.json';
        a.click();
      }
      
      toast({
        title: t('success'),
        description: 'Data exported successfully'
      });
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Failed to export data',
        variant: 'destructive'
      });
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: t('success'),
        description: 'Logged out successfully'
      });
      navigate('/login');
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Failed to logout',
        variant: 'destructive'
      });
    }
  };

  const getUserInitials = () => {
    if (!user?.username) return 'U';
    return user.username.slice(0, 2).toUpperCase();
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-6 pt-12">
        <div className="flex items-center space-x-4">
          <Avatar className="w-16 h-16 border-4 border-white/20">
            <AvatarImage src={user?.profileImage || ''} alt={user?.username} />
            <AvatarFallback className="bg-white/20 text-white text-lg font-semibold">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h1 className="text-xl font-semibold" data-testid="profile-username">
              {user?.username || 'Tourist'}
            </h1>
            <p className="text-white/80 text-sm" data-testid="profile-email">
              {user?.email || user?.phone || 'No contact info'}
            </p>
            <div className="flex items-center mt-1">
              <div className={`w-2 h-2 rounded-full mr-2 ${
                user?.isEmailVerified || user?.isPhoneVerified ? 'bg-secondary' : 'bg-accent'
              }`} />
              <span className="text-xs text-white/60">
                {user?.isEmailVerified || user?.isPhoneVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowPersonalInfoDialog(true)}
            className="text-white hover:bg-white/20"
            data-testid="edit-profile"
          >
            <Edit className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-3 text-center">
              <Phone className="w-6 h-6 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold text-foreground">{emergencyContacts.length}</p>
              <p className="text-xs text-muted-foreground">Contacts</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <AlertTriangle className="w-6 h-6 mx-auto mb-1 text-accent" />
              <p className="text-lg font-bold text-foreground">{recentIncidents.length}</p>
              <p className="text-xs text-muted-foreground">Incidents</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <Shield className="w-6 h-6 mx-auto mb-1 text-secondary" />
              <p className="text-lg font-bold text-foreground">
                {preferences?.enableLocationSharing ? 'ON' : 'OFF'}
              </p>
              <p className="text-xs text-muted-foreground">Tracking</p>
            </CardContent>
          </Card>
        </div>

        {/* Personal Settings */}
        <Card>
          <CardContent className="p-0">
            <ProfileItem
              icon={User}
              title={t('personalInfo')}
              subtitle="Update your details"
              onClick={() => setShowPersonalInfoDialog(true)}
              testId="personal-info"
            />
            <div className="border-t border-border">
              <ProfileItem
                icon={Phone}
                title={t('emergencyContacts')}
                subtitle={`${emergencyContacts.length} contacts`}
                onClick={() => navigate('/safety')}
                testId="emergency-contacts"
              />
            </div>
            <div className="border-t border-border">
              <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
                <DialogTrigger asChild>
                  <div>
                    <ProfileItem
                      icon={Globe}
                      title={t('language')}
                      subtitle={languages.find(l => l.code === currentLanguage)?.nativeName}
                      testId="language-settings"
                    />
                  </div>
                </DialogTrigger>
                <LanguageDialog />
              </Dialog>
            </div>
          </CardContent>
        </Card>

        {/* App Settings */}
        <Card>
          <CardContent className="p-0">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mr-3">
                    <Bell className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{t('notifications')}</p>
                    <p className="text-sm text-muted-foreground">Push notifications</p>
                  </div>
                </div>
                <Switch
                  checked={preferences?.enablePushNotifications ?? true}
                  onCheckedChange={(checked) => handlePreferenceToggle('enablePushNotifications', checked)}
                  disabled={updatePreferencesMutation.isPending}
                  data-testid="notifications-toggle"
                />
              </div>
            </div>
            <div className="border-t border-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{t('locationSharing')}</p>
                    <p className="text-sm text-muted-foreground">Share with family</p>
                  </div>
                </div>
                <Switch
                  checked={preferences?.enableLocationSharing ?? true}
                  onCheckedChange={(checked) => handlePreferenceToggle('enableLocationSharing', checked)}
                  disabled={updatePreferencesMutation.isPending}
                  data-testid="location-sharing-toggle"
                />
              </div>
            </div>
            <div className="border-t border-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mr-3">
                    <Shield className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Safe Zone Alerts</p>
                    <p className="text-sm text-muted-foreground">Zone entry/exit notifications</p>
                  </div>
                </div>
                <Switch
                  checked={preferences?.enableSafeZoneAlerts ?? true}
                  onCheckedChange={(checked) => handlePreferenceToggle('enableSafeZoneAlerts', checked)}
                  disabled={updatePreferencesMutation.isPending}
                  data-testid="safe-zone-alerts-toggle"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data & Privacy */}
        <Card>
          <CardContent className="p-0">
            <ProfileItem
              icon={FileDown}
              title="Export Data"
              subtitle="Download your data"
              action={
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleExportData('json')}
                    data-testid="export-json"
                  >
                    JSON
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleExportData('csv')}
                    data-testid="export-csv"
                  >
                    CSV
                  </Button>
                </div>
              }
            />
            <div className="border-t border-border">
              <ProfileItem
                icon={Shield}
                title="Privacy & Security"
                subtitle="Data protection settings"
                onClick={() => {
                  toast({
                    title: 'Coming Soon',
                    description: 'Privacy settings will be available in the next update'
                  });
                }}
                testId="privacy-security"
              />
            </div>
          </CardContent>
        </Card>

        {/* Support & Info */}
        <Card>
          <CardContent className="p-0">
            <ProfileItem
              icon={HelpCircle}
              title={t('helpSupport')}
              subtitle="Get help and support"
              onClick={() => {
                window.open('mailto:support@tourmate.app', '_blank');
              }}
              testId="help-support"
            />
            <div className="border-t border-border">
              <ProfileItem
                icon={Info}
                title={t('about')}
                subtitle="App version 1.0.0"
                onClick={() => navigate('/about')}
                testId="about-app"
              />
            </div>
          </CardContent>
        </Card>

        {/* Recent Incidents */}
        {recentIncidents.length > 0 && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">Recent Safety Activity</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/incidents')}
                  data-testid="view-all-incidents"
                >
                  View All
                </Button>
              </div>
              <div className="space-y-3">
                {recentIncidents.slice(0, 3).map((incident: any) => (
                  <div key={incident.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                        incident.severity === 'critical' ? 'bg-destructive/10' :
                        incident.severity === 'high' ? 'bg-accent/10' : 'bg-secondary/10'
                      }`}>
                        <AlertTriangle className={`w-4 h-4 ${
                          incident.severity === 'critical' ? 'text-destructive' :
                          incident.severity === 'high' ? 'text-accent' : 'text-secondary'
                        }`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{incident.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {incident.severity} • {formatTimestamp(incident.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      incident.status === 'resolved' ? 'bg-secondary/10 text-secondary' :
                      incident.status === 'investigating' ? 'bg-accent/10 text-accent' :
                      'bg-destructive/10 text-destructive'
                    }`}>
                      {incident.status}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Logout */}
        <Card className="border-destructive/20">
          <CardContent className="p-0">
            <div
              className="flex items-center justify-between p-4 hover:bg-destructive/5 transition-colors cursor-pointer"
              onClick={handleLogout}
              data-testid="logout-button"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center mr-3">
                  <LogOut className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="font-medium text-destructive">{t('logout')}</p>
                  <p className="text-sm text-muted-foreground">Sign out from TourMate</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );

  function PersonalInfoDialog() {
    const handleSave = () => {
      const updates = Object.fromEntries(
        Object.entries(editedUser).filter(([_, value]) => value !== undefined && value !== '')
      );
      
      if (Object.keys(updates).length > 0) {
        updateProfileMutation.mutate(updates);
      } else {
        setShowPersonalInfoDialog(false);
      }
    };

    return (
      <Dialog open={showPersonalInfoDialog} onOpenChange={setShowPersonalInfoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Personal Information</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Username</label>
              <Input
                placeholder="Your name"
                value={editedUser.username ?? user?.username ?? ''}
                onChange={(e) => setEditedUser(prev => ({ ...prev, username: e.target.value }))}
                data-testid="edit-username"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Email</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={editedUser.email ?? user?.email ?? ''}
                onChange={(e) => setEditedUser(prev => ({ ...prev, email: e.target.value }))}
                data-testid="edit-email"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Phone</label>
              <Input
                type="tel"
                placeholder="+91 98765 43210"
                value={editedUser.phone ?? user?.phone ?? ''}
                onChange={(e) => setEditedUser(prev => ({ ...prev, phone: e.target.value }))}
                data-testid="edit-phone"
              />
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setShowPersonalInfoDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateProfileMutation.isPending}
                className="flex-1"
                data-testid="save-profile"
              >
                {updateProfileMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  function LanguageDialog() {
    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose Language</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`w-full p-3 text-left rounded-lg border transition-colors ${
                currentLanguage === language.code
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:bg-muted'
              }`}
              data-testid={`language-${language.code}`}
            >
              <p className="font-medium text-foreground">{language.nativeName}</p>
              <p className="text-sm text-muted-foreground">{language.name}</p>
            </button>
          ))}
        </div>
      </DialogContent>
    );
  }
}
