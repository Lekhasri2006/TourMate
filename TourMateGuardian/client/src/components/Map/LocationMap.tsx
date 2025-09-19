import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Shield, AlertTriangle } from 'lucide-react';
import { useLocation } from '@/contexts/LocationContext';
import type { LocationCoordinates } from '@/lib/geolocation';
import type { SafeZone } from '@shared/schema';

interface LocationMapProps {
  height?: string;
  showSafeZones?: boolean;
  showDangerAreas?: boolean;
  interactive?: boolean;
  className?: string;
}

// Simple map component using CSS and positioning
// In production, you would integrate with Google Maps or similar service
export function LocationMap({
  height = "200px",
  showSafeZones = true,
  showDangerAreas = true,
  interactive = true,
  className = ""
}: LocationMapProps) {
  const { currentLocation, safeZones, isInAnySafeZone } = useLocation();
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapCenter, setMapCenter] = useState<LocationCoordinates | null>(null);

  // Set map center to current location when available
  useEffect(() => {
    if (currentLocation && !mapCenter) {
      setMapCenter({
        lat: currentLocation.lat,
        lng: currentLocation.lng
      });
    }
  }, [currentLocation, mapCenter]);

  // Simplified coordinate to pixel conversion
  const coordToPixel = (coord: LocationCoordinates, center: LocationCoordinates) => {
    const scale = 1000; // Rough scale factor
    const x = (coord.lng - center.lng) * scale + 200; // Center in 400px width
    const y = (center.lat - coord.lat) * scale + 100; // Center in 200px height
    return { x, y };
  };

  if (!mapCenter) {
    return (
      <div
        className={`bg-gradient-to-br from-blue-100 to-green-100 rounded-lg flex items-center justify-center ${className}`}
        style={{ height }}
        data-testid="location-map-loading"
      >
        <div className="text-center">
          <MapPin className="w-8 h-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className={`bg-gradient-to-br from-blue-100 to-green-100 rounded-lg relative overflow-hidden ${className}`}
      style={{ height }}
      data-testid="location-map"
    >
      {/* Current location marker */}
      {currentLocation && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
          style={{
            left: '50%',
            top: '50%'
          }}
        >
          <div className={`w-8 h-8 rounded-full border-4 border-white shadow-lg flex items-center justify-center ${
            isInAnySafeZone ? 'bg-secondary' : 'bg-primary'
          }`}>
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 text-xs font-medium text-center whitespace-nowrap bg-white px-2 py-1 rounded shadow">
            You are here
          </div>
        </div>
      )}

      {/* Safe zones */}
      {showSafeZones && safeZones.map((zone, index) => {
        const zoneLocation = zone.location as LocationCoordinates;
        const pixel = coordToPixel(zoneLocation, mapCenter);
        const radiusPixels = (zone.radius / 1000) * 50; // Rough conversion

        return (
          <div key={zone.id}>
            {/* Safe zone circle */}
            <div
              className="absolute border-2 border-secondary border-dashed rounded-full bg-secondary/10"
              style={{
                left: pixel.x - radiusPixels,
                top: pixel.y - radiusPixels,
                width: radiusPixels * 2,
                height: radiusPixels * 2
              }}
            />
            {/* Safe zone marker */}
            <div
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
              style={{
                left: pixel.x,
                top: pixel.y
              }}
            >
              <div className="w-6 h-6 bg-secondary rounded-full border-2 border-white shadow-md flex items-center justify-center">
                <Shield className="w-3 h-3 text-white" />
              </div>
            </div>
          </div>
        );
      })}

      {/* Danger areas (mock data) */}
      {showDangerAreas && (
        <div className="absolute top-4 right-4 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-medium">
          <AlertTriangle className="w-3 h-3 inline mr-1" />
          High Crime Area
        </div>
      )}

      {/* Map controls */}
      {interactive && (
        <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
          <button
            className="w-8 h-8 bg-white shadow-md rounded-md flex items-center justify-center text-sm font-bold hover:bg-gray-50"
            onClick={() => {
              // Zoom in logic
            }}
            data-testid="map-zoom-in"
          >
            +
          </button>
          <button
            className="w-8 h-8 bg-white shadow-md rounded-md flex items-center justify-center text-sm font-bold hover:bg-gray-50"
            onClick={() => {
              // Zoom out logic
            }}
            data-testid="map-zoom-out"
          >
            −
          </button>
        </div>
      )}

      {/* Status indicator */}
      <div className="absolute top-4 left-4">
        <div className={`flex items-center px-3 py-1 rounded-full text-xs font-medium ${
          isInAnySafeZone
            ? 'bg-secondary/20 text-secondary'
            : 'bg-accent/20 text-accent'
        }`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${
            isInAnySafeZone ? 'bg-secondary' : 'bg-accent'
          }`} />
          {isInAnySafeZone ? 'Safe Zone' : 'Outside Safe Zone'}
        </div>
      </div>

      {/* Mock compass */}
      <div className="absolute bottom-4 left-4 w-12 h-12 bg-white/80 rounded-full flex items-center justify-center text-xs font-bold">
        N
      </div>
    </div>
  );
}

interface FullScreenMapProps {
  onClose?: () => void;
}

export function FullScreenMap({ onClose }: FullScreenMapProps) {
  return (
    <div className="fixed inset-0 bg-background z-50">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-lg font-semibold">Live Location Map</h1>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted"
            data-testid="close-fullscreen-map"
          >
            ×
          </button>
        )}
      </div>
      
      <LocationMap
        height="calc(100vh - 80px)"
        className="rounded-none"
        interactive={true}
      />
      
      {/* Map layers toggle */}
      <div className="absolute top-20 right-4 bg-card border border-border rounded-lg p-2 shadow-lg">
        <div className="space-y-2 text-sm">
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span>Safe Zones</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <span>Danger Areas</span>
          </label>
          <label className="flex items-center space-x-2">
            <input type="checkbox" className="w-4 h-4" />
            <span>Traffic</span>
          </label>
        </div>
      </div>
    </div>
  );
}
