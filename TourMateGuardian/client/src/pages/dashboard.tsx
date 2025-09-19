import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmergencyButton } from '@/components/Emergency/EmergencyButton';
import { LocationMap } from '@/components/Map/LocationMap';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from '@/contexts/LocationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Shield, 
  MapPin, 
  Calendar, 
  Compass, 
  Car,
  Bell,
  Users,
  Clock
} from 'lucide-react';
import { useLocation as useRouterLocation } from 'wouter';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { currentLocation, isTracking, isInAnySafeZone } = useLocation();
  const { t } = useLanguage();
  const [, navigate] = useRouterLocation();

  // Fetch recent bookings
  const { data: bookingsData } = useQuery<{ bookings: any[] }, Error, any[]>({
    queryKey: ['/api/bookings'],
    enabled: isAuthenticated,
    select: (data) => data.bookings?.slice(0, 3) || []
  });

  // Fetch recent incidents
  const { data: incidentsData } = useQuery<{ incidents: any[] }, Error, any[]>({
    queryKey: ['/api/incidents'],
    enabled: isAuthenticated,
    select: (data) => data.incidents?.slice(0, 2) || []
  });

  const recentBookings = bookingsData || [];
  const recentIncidents = incidentsData || [];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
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
      <div className="bg-gradient-to-r from-primary to-secondary text-primary-foreground p-6 pt-12">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold" data-testid="dashboard-greeting">
              {getGreeting()}, {user?.username || 'Tourist'}!
            </h1>
            <div className="flex items-center mt-1 text-primary-foreground/80">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm" data-testid="current-location">
                {currentLocation?.address || 'Location unavailable'}
              </span>
            </div>
          </div>
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-white/20"
              data-testid="notifications-button"
            >
              <Bell className="w-6 h-6" />
            </Button>
            {recentIncidents.length > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-destructive rounded-full flex items-center justify-center">
                <span className="text-xs text-white">{recentIncidents.length}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Safety Status */}
        <Card className="bg-white/15 backdrop-blur-sm border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  isTracking && isInAnySafeZone ? 'bg-secondary animate-pulse' : 'bg-accent'
                }`} />
                <span className="text-sm font-medium">
                  Safety Status: {isTracking ? (isInAnySafeZone ? 'Safe Zone' : 'Active') : 'Inactive'}
                </span>
              </div>
              <Badge variant="secondary" className="bg-white/20 text-primary-foreground border-white/20">
                {isTracking ? 'Live Tracking' : 'Tracking Off'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="p-6 space-y-6">
        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">{t('recentActivity')}</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <EmergencyButton
              variant="button" 
              className="h-16 text-lg font-bold"
            />
            
            <Button
              onClick={() => navigate('/safety')}
              className="h-16 bg-secondary hover:bg-secondary/90 text-secondary-foreground"
              data-testid="button-safe-zone"
            >
              <Shield className="w-6 h-6 mr-2" />
              {t('safeZone')}
            </Button>
            
            <Button
              onClick={() => navigate('/explore')}
              className="h-16 bg-accent hover:bg-accent/90 text-accent-foreground"
              data-testid="button-explore"
            >
              <Compass className="w-6 h-6 mr-2" />
              {t('explore')}
            </Button>
            
            <Button
              onClick={() => navigate('/booking')}
              className="h-16 bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-book-ride"
            >
              <Car className="w-6 h-6 mr-2" />
              {t('bookRide')}
            </Button>
          </div>
        </div>

        {/* Live Map Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Live Location</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/safety')}
              data-testid="view-full-map"
            >
              View Full Map
            </Button>
          </div>
          <LocationMap height="200px" className="border border-border" />
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">{t('recentActivity')}</h3>
          
          <div className="space-y-3">
            {/* Recent Bookings */}
            {recentBookings.map((booking: any) => (
              <Card key={booking.id} className="border border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center mr-3">
                        <Car className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {booking.vehicleType} • ₹{booking.estimatedFare}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {(booking.pickupLocation as any)?.address} → {(booking.dropLocation as any)?.address}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant={booking.status === 'completed' ? 'default' : 'secondary'}
                      className={booking.status === 'completed' ? 'bg-secondary text-secondary-foreground' : ''}
                    >
                      {booking.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Recent Safety Activities */}
            {recentIncidents.map((incident: any) => (
              <Card key={incident.id} className="border border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-destructive/10 rounded-full flex items-center justify-center mr-3">
                        <Shield className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{incident.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {incident.severity} • {formatTimestamp(incident.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      variant={incident.status === 'resolved' ? 'default' : 'destructive'}
                      className={incident.status === 'resolved' ? 'bg-secondary text-secondary-foreground' : ''}
                    >
                      {incident.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Default activity if no recent items */}
            {recentBookings.length === 0 && recentIncidents.length === 0 && (
              <Card className="border border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                        <MapPin className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Location Tracking Started</p>
                        <p className="text-sm text-muted-foreground">Your safety monitoring is now active</p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {isTracking ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Family sharing status */}
            <Card className="border border-border">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center mr-3">
                      <Users className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Family Sharing Active</p>
                      <p className="text-sm text-muted-foreground">2 contacts monitoring your location</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/safety')}
                    data-testid="manage-family-sharing"
                  >
                    Manage
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
