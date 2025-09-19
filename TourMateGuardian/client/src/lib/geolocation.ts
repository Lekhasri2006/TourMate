export interface LocationCoordinates {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface LocationWithAddress extends LocationCoordinates {
  address?: string;
}

export class GeolocationService {
  private watchId: number | null = null;
  private callbacks: Set<(location: LocationCoordinates) => void> = new Set();

  constructor() {
    if (!this.isSupported()) {
      console.warn('Geolocation is not supported in this browser');
    }
  }

  isSupported(): boolean {
    return 'geolocation' in navigator;
  }

  async getCurrentPosition(): Promise<LocationCoordinates> {
    if (!this.isSupported()) {
      throw new Error('Geolocation is not supported');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          reject(this.handleGeolocationError(error));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000 // 1 minute cache
        }
      );
    });
  }

  startTracking(callback: (location: LocationCoordinates) => void): void {
    if (!this.isSupported()) {
      throw new Error('Geolocation is not supported');
    }

    this.callbacks.add(callback);

    if (!this.watchId) {
      this.watchId = navigator.geolocation.watchPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          };

          this.callbacks.forEach(cb => cb(location));
        },
        (error) => {
          console.error('Location tracking error:', this.handleGeolocationError(error));
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 30000 // 30 seconds cache
        }
      );
    }
  }

  stopTracking(callback?: (location: LocationCoordinates) => void): void {
    if (callback) {
      this.callbacks.delete(callback);
    } else {
      this.callbacks.clear();
    }

    if (this.callbacks.size === 0 && this.watchId) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  async reverseGeocode(lat: number, lng: number): Promise<string> {
    try {
      // Using a simple reverse geocoding service
      // In production, you might want to use Google Maps Geocoding API
      const response = await fetch(
        `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${
          import.meta.env.VITE_OPENCAGE_API_KEY || 'demo_key'
        }`
      );
      
      if (!response.ok) {
        throw new Error('Geocoding failed');
      }
      
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        return data.results[0].formatted;
      }
      
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  }

  calculateDistance(
    point1: LocationCoordinates,
    point2: LocationCoordinates
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(point2.lat - point1.lat);
    const dLon = this.toRad(point2.lng - point1.lng);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(point1.lat)) * Math.cos(this.toRad(point2.lat)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  isInSafeZone(
    currentLocation: LocationCoordinates,
    safeZoneCenter: LocationCoordinates,
    radiusInKm: number
  ): boolean {
    const distance = this.calculateDistance(currentLocation, safeZoneCenter);
    return distance <= radiusInKm;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private handleGeolocationError(error: GeolocationPositionError): Error {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return new Error('Location access denied by user');
      case error.POSITION_UNAVAILABLE:
        return new Error('Location information unavailable');
      case error.TIMEOUT:
        return new Error('Location request timed out');
      default:
        return new Error('Unknown location error');
    }
  }
}

export const geolocationService = new GeolocationService();

// Permission management
export async function requestLocationPermission(): Promise<boolean> {
  if (!('permissions' in navigator)) {
    // Fallback: try to get location and see if it works
    try {
      await geolocationService.getCurrentPosition();
      return true;
    } catch {
      return false;
    }
  }

  try {
    const permission = await navigator.permissions.query({ name: 'geolocation' });
    
    if (permission.state === 'granted') {
      return true;
    } else if (permission.state === 'prompt') {
      // Request permission by trying to get location
      await geolocationService.getCurrentPosition();
      return true;
    }
    
    return false;
  } catch {
    return false;
  }
}
