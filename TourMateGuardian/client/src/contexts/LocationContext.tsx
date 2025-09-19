import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { geolocationService, requestLocationPermission, type LocationCoordinates, type LocationWithAddress } from '@/lib/geolocation';
import { useAuth } from './AuthContext';
import type { SafeZone } from '@shared/schema';

interface LocationContextType {
  currentLocation: LocationWithAddress | null;
  isTracking: boolean;
  hasLocationPermission: boolean;
  safeZones: SafeZone[];
  startTracking: () => Promise<void>;
  stopTracking: () => void;
  getCurrentLocation: () => Promise<LocationCoordinates>;
  checkSafeZones: () => void;
  isInAnySafeZone: boolean;
  nearbyDangerAreas: any[];
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

interface LocationProviderProps {
  children: ReactNode;
}

export function LocationProvider({ children }: LocationProviderProps) {
  const { user, isAuthenticated } = useAuth();
  const [currentLocation, setCurrentLocation] = useState<LocationWithAddress | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [isInAnySafeZone, setIsInAnySafeZone] = useState(false);

  // Fetch safe zones
  const { data: safeZonesData } = useQuery<{ safeZones: SafeZone[] }>({
    queryKey: ['/api/safe-zones'],
    enabled: isAuthenticated,
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const safeZones = safeZonesData?.safeZones || [];

  // Track location mutation
  const trackLocationMutation = useMutation({
    mutationFn: async (location: LocationCoordinates) => {
      const response = await apiRequest('POST', '/api/location/track', { location });
      return response.json();
    }
  });

  // Request location permission on mount
  useEffect(() => {
    const checkPermission = async () => {
      const hasPermission = await requestLocationPermission();
      setHasLocationPermission(hasPermission);
      
      if (hasPermission && isAuthenticated) {
        startTracking();
      }
    };
    
    checkPermission();
  }, [isAuthenticated]);

  // Location tracking handler
  const handleLocationUpdate = async (location: LocationCoordinates) => {
    try {
      // Get address for the location
      const address = await geolocationService.reverseGeocode(location.lat, location.lng);
      
      const locationWithAddress: LocationWithAddress = {
        ...location,
        address
      };
      
      setCurrentLocation(locationWithAddress);
      
      // Send location to server if authenticated
      if (isAuthenticated && user) {
        trackLocationMutation.mutate(location);
      }
      
      // Check safe zones
      checkSafeZones(location);
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  // Check if current location is in any safe zone
  const checkSafeZones = (location?: LocationCoordinates) => {
    const loc = location || currentLocation;
    if (!loc || !safeZones.length) {
      setIsInAnySafeZone(false);
      return;
    }

    const inSafeZone = safeZones.some((zone: SafeZone) => {
      const zoneLocation = zone.location as LocationCoordinates;
      return geolocationService.isInSafeZone(loc, zoneLocation, zone.radius / 1000); // Convert meters to km
    });

    setIsInAnySafeZone(inSafeZone);

    // Trigger notifications if leaving safe zone
    if (!inSafeZone && isTracking && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('TourMate Safety Alert', {
          body: 'You have left your safe zone. Stay alert!',
          icon: '/icon-192x192.png'
        });
      }
    }
  };

  // Start location tracking
  const startTracking = async (): Promise<void> => {
    if (!hasLocationPermission) {
      const permission = await requestLocationPermission();
      setHasLocationPermission(permission);
      
      if (!permission) {
        throw new Error('Location permission denied');
      }
    }

    if (!isTracking) {
      setIsTracking(true);
      geolocationService.startTracking(handleLocationUpdate);
      
      // Get initial location
      try {
        const initialLocation = await geolocationService.getCurrentPosition();
        handleLocationUpdate(initialLocation);
      } catch (error) {
        console.error('Error getting initial location:', error);
      }
    }
  };

  // Stop location tracking
  const stopTracking = (): void => {
    if (isTracking) {
      setIsTracking(false);
      geolocationService.stopTracking(handleLocationUpdate);
    }
  };

  // Get current location once
  const getCurrentLocation = async (): Promise<LocationCoordinates> => {
    if (!hasLocationPermission) {
      const permission = await requestLocationPermission();
      setHasLocationPermission(permission);
      
      if (!permission) {
        throw new Error('Location permission denied');
      }
    }

    return geolocationService.getCurrentPosition();
  };

  const value: LocationContextType = {
    currentLocation,
    isTracking,
    hasLocationPermission,
    safeZones,
    startTracking,
    stopTracking,
    getCurrentLocation,
    checkSafeZones: () => checkSafeZones(),
    isInAnySafeZone,
    nearbyDangerAreas: [] // TODO: Implement danger area detection
  };

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
