import React from 'react';
import { useParams } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  Users, 
  MapPin, 
  Navigation,
  Camera,
  Share,
  Heart,
  Calendar
} from 'lucide-react';
import type { Destination } from '@shared/schema';

export default function PlaceDetailsPage() {
  const { id } = useParams();
  const [, navigate] = useRouterLocation();
  const { t } = useLanguage();

  // Fetch destination details
  const { data: destinationData, isLoading, error } = useQuery({
    queryKey: ['/api/destinations', id],
    queryFn: async () => {
      const response = await fetch(`/api/destinations/${id}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Destination not found');
      }
      
      return response.json();
    },
    enabled: !!id
  });

  const destination = destinationData?.destination as Destination;

  const formatRating = (rating: string | null) => {
    if (!rating) return '0.0';
    return parseFloat(rating).toFixed(1);
  };

  const getCrowdLevelForTime = (time: 'morning' | 'afternoon' | 'evening') => {
    if (!destination?.crowdLevels) return 'low';
    const levels = destination.crowdLevels as any;
    return levels[time] || 'low';
  };

  const getCrowdColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-secondary';
      case 'moderate': return 'bg-accent';
      case 'high': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  const getOpeningStatus = () => {
    if (!destination?.openingHours) return { isOpen: true, status: 'Open 24 hours' };
    
    const today = new Date().getDay();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = days[today];
    const hours = (destination.openingHours as any)[dayName];
    
    if (!hours) return { isOpen: false, status: 'Closed today' };
    
    const now = new Date();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    const openTime = parseInt(hours.open?.replace(':', '') || '0000');
    const closeTime = parseInt(hours.close?.replace(':', '') || '2359');
    
    const isOpen = currentTime >= openTime && currentTime <= closeTime;
    return {
      isOpen,
      status: isOpen ? `Open until ${hours.close}` : `Closed • Opens at ${hours.open}`
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="animate-pulse">
          <div className="h-64 bg-muted" />
          <div className="p-6 space-y-4">
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/2" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="min-h-screen bg-background pb-20 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Destination not found</h2>
          <p className="text-muted-foreground mb-4">The destination you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/explore')} data-testid="back-to-explore">
            Back to Explore
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const images = destination.images as string[] || [];
  const openingStatus = getOpeningStatus();

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="relative">
        {/* Hero Image */}
        {images.length > 0 ? (
          <img
            src={images[0]}
            alt={destination.name}
            className="w-full h-64 object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = `https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&h=300&fit=crop&crop=center`;
            }}
          />
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
            <Camera className="w-16 h-16 text-muted-foreground" />
          </div>
        )}
        
        {/* Header Controls */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/explore')}
            className="bg-black/20 backdrop-blur-sm text-white hover:bg-black/40"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/20 backdrop-blur-sm text-white hover:bg-black/40"
              data-testid="share-destination"
            >
              <Share className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="bg-black/20 backdrop-blur-sm text-white hover:bg-black/40"
              data-testid="save-destination"
            >
              <Heart className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Basic Info */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">{destination.name}</h1>
              <p className="text-muted-foreground capitalize">
                {destination.category} • {(destination.location as any)?.address || 'Location'}
              </p>
            </div>
            <div className="flex items-center ml-4">
              <Star className="w-5 h-5 text-accent mr-1 fill-current" />
              <span className="text-lg font-semibold text-foreground">
                {formatRating(destination.ratings)}
              </span>
              {destination.reviewCount && (
                <span className="text-sm text-muted-foreground ml-1">
                  ({destination.reviewCount.toLocaleString()} reviews)
                </span>
              )}
            </div>
          </div>
          
          {/* Status Indicators */}
          <div className="flex items-center space-x-4 text-sm">
            <div className={`flex items-center ${openingStatus.isOpen ? 'text-secondary' : 'text-destructive'}`}>
              <Clock className="w-4 h-4 mr-1" />
              <span>{openingStatus.status}</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              <span>2.5 km away</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button
            onClick={() => navigate(`/booking?destination=${destination.id}`)}
            className="flex-1"
            data-testid="book-transport"
          >
            <Calendar className="w-5 h-5 mr-2" />
            {t('bookRide')}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              const location = destination.location as any;
              if (location?.lat && location?.lng) {
                window.open(`https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`, '_blank');
              }
            }}
            data-testid="get-directions"
          >
            <Navigation className="w-5 h-5" />
          </Button>
        </div>

        {/* Crowd Levels */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3">Crowd Levels Today</h3>
            <div className="space-y-3">
              {[
                { time: 'Morning (6-12 PM)', key: 'morning' },
                { time: 'Afternoon (12-6 PM)', key: 'afternoon' },
                { time: 'Evening (6-10 PM)', key: 'evening' }
              ].map(({ time, key }): React.ReactElement => {
                const level = getCrowdLevelForTime(key as any);
                const percentage = level === 'low' ? 25 : level === 'moderate' ? 60 : 90;
                
                return (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{time}</span>
                    <div className="flex items-center flex-1 mx-4">
                      <div className="w-20 h-2 bg-muted rounded-full mr-2">
                        <div 
                          className={`h-2 ${getCrowdColor(level)} rounded-full transition-all`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <Badge 
                        variant="secondary"
                        className={`${getCrowdColor(level)} text-white text-xs capitalize`}
                      >
                        {level}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {destination.bestVisitTime && (
              <div className="mt-4 p-3 bg-secondary/10 rounded-lg">
                <p className="text-sm text-secondary font-medium">
                  💡 Best time to visit: {destination.bestVisitTime}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Description */}
        {destination.description && (
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground mb-3">About This Place</h3>
              <p className="text-muted-foreground leading-relaxed">
                {destination.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Photo Gallery */}
        {images.length > 1 && (
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground mb-3">Photo Gallery</h3>
              <div className="grid grid-cols-2 gap-2">
                {images.slice(1, 5).map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${destination.name} ${index + 2}`}
                    className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => {
                      // TODO: Open image gallery
                    }}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = `https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=200&h=100&fit=crop&crop=center`;
                    }}
                  />
                ))}
              </div>
              {images.length > 5 && (
                <Button variant="ghost" className="w-full mt-2" size="sm">
                  View all {images.length} photos
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Opening Hours */}
        {destination.openingHours && (
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground mb-3">Opening Hours</h3>
              <div className="space-y-2">
                {Object.entries(destination.openingHours as any).map(([day, hours]: [string, any]) => (
                  <div key={day} className="flex justify-between text-sm">
                    <span className="capitalize text-muted-foreground">{day}</span>
                    <span className="text-foreground">
                      {hours ? `${hours.open} - ${hours.close}` : 'Closed'}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 mx-auto mb-2 text-accent" />
              <p className="text-2xl font-bold text-foreground">{formatRating(destination.ratings)}</p>
              <p className="text-sm text-muted-foreground">Rating</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-2xl font-bold text-foreground">
                {destination.reviewCount?.toLocaleString() || '0'}
              </p>
              <p className="text-sm text-muted-foreground">Reviews</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
