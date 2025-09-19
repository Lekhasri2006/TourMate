import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { EmergencyButton } from '@/components/Emergency/EmergencyButton';
import { LocationMap, FullScreenMap } from '@/components/Map/LocationMap';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLocation } from '@/contexts/LocationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Shield, 
  MapPin, 
  Users, 
  Phone, 
  Plus, 
  Edit, 
  Trash2,
  Map,
  AlertTriangle,
  Copy,
  Share
} from 'lucide-react';
import type { SafeZone, EmergencyContact, UserPreferences } from '@shared/schema';

export default function SafetyPage() {
  const { isAuthenticated } = useAuth();
  const { currentLocation, isTracking, isInAnySafeZone, safeZones } = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showFullMap, setShowFullMap] = useState(false);
  const [showSafeZoneDialog, setShowSafeZoneDialog] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);

  // Fetch emergency contacts
  const { data: contactsData } = useQuery<{ contacts: EmergencyContact[] }>({
    queryKey: ['/api/emergency-contacts'],
    enabled: isAuthenticated
  });

  // Fetch user preferences
  const { data: preferencesData } = useQuery<{ preferences: UserPreferences }>({
    queryKey: ['/api/preferences'],
    enabled: isAuthenticated
  });

  const emergencyContacts = contactsData?.contacts || [];
  const preferences = preferencesData?.preferences;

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
        description: 'Preferences updated successfully'
      });
    }
  });

  // Create safe zone mutation
  const createSafeZoneMutation = useMutation({
    mutationFn: async (safeZone: { name: string; location: any; radius: number }) => {
      const response = await apiRequest('POST', '/api/safe-zones', safeZone);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/safe-zones'] });
      setShowSafeZoneDialog(false);
      toast({
        title: t('success'),
        description: 'Safe zone created successfully'
      });
    }
  });

  // Create emergency contact mutation
  const createContactMutation = useMutation({
    mutationFn: async (contact: { name: string; phone: string; relationship?: string }) => {
      const response = await apiRequest('POST', '/api/emergency-contacts', contact);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/emergency-contacts'] });
      setShowContactDialog(false);
      toast({
        title: t('success'),
        description: 'Emergency contact added successfully'
      });
    }
  });

  const handleLocationSharingToggle = (enabled: boolean) => {
    updatePreferencesMutation.mutate({ enableLocationSharing: enabled });
  };

  const handleCopyTrackingCode = () => {
    if (preferences?.shareTrackingCode) {
      navigator.clipboard.writeText(preferences.shareTrackingCode);
      toast({
        title: t('success'),
        description: 'Tracking code copied to clipboard'
      });
    }
  };

  const handleShareLocation = () => {
    if (preferences?.shareTrackingCode && currentLocation) {
      const shareText = `Track my location on TourMate: ${preferences.shareTrackingCode}\n${currentLocation.address}`;
      
      if (navigator.share) {
        navigator.share({
          title: 'TourMate Location Sharing',
          text: shareText
        });
      } else {
        navigator.clipboard.writeText(shareText);
        toast({
          title: t('success'),
          description: 'Location sharing link copied to clipboard'
        });
      }
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-destructive to-accent text-white p-6 pt-12">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold">{t('safetyCenter')}</h1>
            <p className="text-white/80 text-sm">Real-time protection & monitoring</p>
          </div>
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-2 ${
              isTracking ? 'bg-secondary animate-pulse' : 'bg-white/50'
            }`} />
            <span className="text-sm">{isTracking ? t('active') : 'Inactive'}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Live Map */}
        <Card>
          <CardContent className="p-0">
            <LocationMap height="250px" className="rounded-lg" />
            <div className="p-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{t('currentLocation')}</h3>
                  <p className="text-sm text-muted-foreground" data-testid="current-address">
                    {currentLocation?.address || 'Location unavailable'}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowFullMap(true)}
                  data-testid="full-map-button"
                >
                  <Map className="w-4 h-4 mr-2" />
                  Full Map
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Button */}
        <EmergencyButton className="w-full h-20 text-xl" />

        {/* Location Sharing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Location Sharing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Share with family</p>
                <p className="text-sm text-muted-foreground">
                  Allow family members to track your location
                </p>
              </div>
              <Switch
                checked={preferences?.enableLocationSharing ?? true}
                onCheckedChange={handleLocationSharingToggle}
                disabled={updatePreferencesMutation.isPending}
                data-testid="location-sharing-toggle"
              />
            </div>
            
            {preferences?.enableLocationSharing && preferences?.shareTrackingCode && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm font-medium text-foreground mb-2">Tracking Code:</p>
                <div className="flex items-center justify-between bg-background p-2 rounded border">
                  <code className="text-sm font-mono" data-testid="tracking-code">
                    {preferences.shareTrackingCode}
                  </code>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopyTrackingCode}
                      data-testid="copy-tracking-code"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShareLocation}
                      data-testid="share-location"
                    >
                      <Share className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Safe Zones */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                {t('safeZones')}
              </CardTitle>
              <Dialog open={showSafeZoneDialog} onOpenChange={setShowSafeZoneDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="add-safe-zone">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Zone
                  </Button>
                </DialogTrigger>
                <SafeZoneDialog />
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {safeZones.length > 0 ? (
              safeZones.map((zone) => (
                <div key={zone.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-foreground">{zone.name}</p>
                    <p className="text-sm text-muted-foreground">{zone.radius}m radius</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={zone.isActive ? 'default' : 'secondary'}>
                      {zone.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <Shield className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No safe zones created</p>
                <p className="text-xs text-muted-foreground">Add a safe zone to get notified when you leave</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Contacts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center">
                <Phone className="w-5 h-5 mr-2" />
                {t('emergencyContacts')}
              </CardTitle>
              <Dialog open={showContactDialog} onOpenChange={setShowContactDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="add-emergency-contact">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Contact
                  </Button>
                </DialogTrigger>
                <EmergencyContactDialog />
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map((contact: EmergencyContact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {contact.phone} • {contact.relationship || 'Contact'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`tel:${contact.phone}`)}
                    data-testid={`call-contact-${contact.id}`}
                  >
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <Phone className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No emergency contacts added</p>
                <p className="text-xs text-muted-foreground">Add contacts to notify in emergencies</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Safety Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Safety Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-secondary rounded-full mr-3" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {isInAnySafeZone ? 'Entered safe zone' : 'Location tracking active'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {currentLocation?.address || 'Current location'}
                  </p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">Now</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Screen Map */}
      {showFullMap && (
        <FullScreenMap onClose={() => setShowFullMap(false)} />
      )}

      <BottomNavigation />
    </div>
  );

  function SafeZoneDialog() {
    const [name, setName] = useState('');
    const [radius, setRadius] = useState(500);

    const handleCreate = () => {
      if (!currentLocation) {
        toast({
          title: t('error'),
          description: 'Current location is required to create a safe zone',
          variant: 'destructive'
        });
        return;
      }

      createSafeZoneMutation.mutate({
        name: name || 'Safe Zone',
        location: { lat: currentLocation.lat, lng: currentLocation.lng },
        radius
      });
    };

    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Safe Zone</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Zone Name</label>
            <Input
              placeholder="e.g., Hotel, Home"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="safe-zone-name"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Radius (meters)</label>
            <Input
              type="number"
              min="50"
              max="5000"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value) || 500)}
              data-testid="safe-zone-radius"
            />
          </div>
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 inline mr-1" />
              Zone will be created at your current location
            </p>
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowSafeZoneDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createSafeZoneMutation.isPending}
              className="flex-1"
              data-testid="create-safe-zone"
            >
              {createSafeZoneMutation.isPending ? 'Creating...' : 'Create Zone'}
            </Button>
          </div>
        </div>
      </DialogContent>
    );
  }

  function EmergencyContactDialog() {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [relationship, setRelationship] = useState('');

    const handleCreate = () => {
      if (!name.trim() || !phone.trim()) {
        toast({
          title: t('error'),
          description: 'Name and phone number are required',
          variant: 'destructive'
        });
        return;
      }

      createContactMutation.mutate({
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship.trim() || undefined
      });
    };

    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Emergency Contact</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Name</label>
            <Input
              placeholder="Contact name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="contact-name"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Phone Number</label>
            <Input
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              data-testid="contact-phone"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Relationship (Optional)</label>
            <Input
              placeholder="e.g., Mother, Father, Friend"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              data-testid="contact-relationship"
            />
          </div>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowContactDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createContactMutation.isPending}
              className="flex-1"
              data-testid="add-contact"
            >
              {createContactMutation.isPending ? 'Adding...' : 'Add Contact'}
            </Button>
          </div>
        </div>
      </DialogContent>
    );
  }
}
