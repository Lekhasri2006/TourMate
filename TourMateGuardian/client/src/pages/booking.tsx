import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLocation } from '@/contexts/LocationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft,
  MapPin, 
  Flag, 
  Car, 
  Bike,
  Calendar,
  Clock,
  CreditCard,
  Navigation
} from 'lucide-react';
import type { InsertBooking } from '@shared/schema';

const vehicleTypes = [
  {
    id: 'auto',
    name: 'Auto Rickshaw',
    icon: Car,
    capacity: '3 seats',
    description: 'Quick and affordable for short distances',
    baseRate: 15, // per km
    minFare: 50
  },
  {
    id: 'bike',
    name: 'Bike Taxi',
    icon: Bike,
    capacity: '1 passenger',
    description: 'Fastest option for solo travel',
    baseRate: 8, // per km
    minFare: 30
  },
  {
    id: 'car',
    name: 'Taxi',
    icon: Car,
    capacity: '4 seats',
    description: 'Comfortable ride with air conditioning',
    baseRate: 25, // per km
    minFare: 100
  }
];

export default function BookingPage() {
  const [, navigate] = useRouterLocation();
  const { currentLocation } = useLocation();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('auto');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [estimatedDistance] = useState(5.2); // Mock distance in km

  // Get URL params for destination
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const destinationId = urlParams.get('destination');
    
    if (destinationId) {
      // Fetch destination details to set drop location
      fetch(`/api/destinations/${destinationId}`)
        .then(res => res.json())
        .then(data => {
          if (data.destination) {
            setDropLocation(data.destination.name);
          }
        })
        .catch(console.error);
    }

    // Set current location as pickup
    if (currentLocation?.address) {
      setPickupLocation(currentLocation.address);
    }

    // Set default date and time
    const now = new Date();
    setScheduledDate(now.toISOString().split('T')[0]);
    
    const hour = now.getHours() + 1; // 1 hour from now
    const time = `${hour.toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setScheduledTime(time);
  }, [currentLocation]);

  // Create booking mutation
  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: InsertBooking) => {
      const response = await apiRequest('POST', '/api/bookings', bookingData);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      toast({
        title: t('success'),
        description: 'Booking confirmed successfully!'
      });
      navigate(`/booking-history`);
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to create booking. Please try again.',
        variant: 'destructive'
      });
    }
  });

  const calculateFare = (vehicleId: string) => {
    const vehicle = vehicleTypes.find(v => v.id === vehicleId);
    if (!vehicle) return 0;
    
    const fare = Math.max(
      vehicle.minFare,
      Math.round(estimatedDistance * vehicle.baseRate)
    );
    
    return fare;
  };

  const selectedVehicleData = vehicleTypes.find(v => v.id === selectedVehicle);
  const estimatedFare = calculateFare(selectedVehicle);

  const handleBooking = () => {
    if (!pickupLocation.trim() || !dropLocation.trim()) {
      toast({
        title: t('error'),
        description: 'Please enter both pickup and drop locations',
        variant: 'destructive'
      });
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      toast({
        title: t('error'),
        description: 'Please select date and time',
        variant: 'destructive'
      });
      return;
    }

    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    
    const bookingData: InsertBooking = {
      userId: user!.id,
      vehicleType: selectedVehicle as any,
      pickupLocation: {
        lat: currentLocation?.lat || 0,
        lng: currentLocation?.lng || 0,
        address: pickupLocation
      },
      dropLocation: {
        lat: 0, // Would be geocoded in production
        lng: 0,
        address: dropLocation
      },
      scheduledTime: scheduledDateTime,
      estimatedFare: estimatedFare.toString(),
      specialInstructions: specialInstructions || undefined
    };

    createBookingMutation.mutate(bookingData);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-secondary to-primary text-white p-6 pt-12">
        <div className="flex items-center mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/explore')}
            className="text-white hover:bg-white/20 mr-3"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">{t('vehicleBooking')}</h1>
            <p className="text-white/80 text-sm">Safe & reliable transportation</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Booking Form */}
        <Card>
          <CardHeader>
            <CardTitle>Book Your Ride</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Pickup Location */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('pickupLocation')}
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-secondary" />
                <Input
                  placeholder="Enter pickup location"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="pl-10"
                  data-testid="pickup-location"
                />
              </div>
            </div>

            {/* Drop Location */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('destination')}
              </label>
              <div className="relative">
                <Flag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-destructive" />
                <Input
                  placeholder="Where to?"
                  value={dropLocation}
                  onChange={(e) => setDropLocation(e.target.value)}
                  className="pl-10"
                  data-testid="drop-location"
                />
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="pl-10"
                    min={new Date().toISOString().split('T')[0]}
                    data-testid="booking-date"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="pl-10"
                    data-testid="booking-time"
                  />
                </div>
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Special Instructions (Optional)
              </label>
              <Textarea
                placeholder="Any special requirements or instructions..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="min-h-[60px]"
                data-testid="special-instructions"
              />
            </div>
          </CardContent>
        </Card>

        {/* Vehicle Selection */}
        <Card>
          <CardHeader>
            <CardTitle>{t('chooseVehicle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {vehicleTypes.map((vehicle) => {
              const fare = calculateFare(vehicle.id);
              const isSelected = selectedVehicle === vehicle.id;
              const Icon = vehicle.icon;
              
              return (
                <div
                  key={vehicle.id}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                    isSelected 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedVehicle(vehicle.id)}
                  data-testid={`vehicle-${vehicle.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mr-3 ${
                        isSelected ? 'bg-primary/10' : 'bg-muted'
                      }`}>
                        <Icon className={`w-6 h-6 ${
                          isSelected ? 'text-primary' : 'text-muted-foreground'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{vehicle.name}</p>
                        <p className="text-sm text-muted-foreground">{vehicle.capacity}</p>
                        <p className="text-xs text-muted-foreground">{vehicle.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">₹{fare}</p>
                      <p className="text-xs text-muted-foreground">
                        Est. {Math.ceil(estimatedDistance * (vehicle.id === 'bike' ? 8 : 15))} mins
                      </p>
                      {isSelected && (
                        <Badge variant="default" className="mt-1">Selected</Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Trip Summary */}
        <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Trip Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Distance</span>
              <span className="text-foreground">{estimatedDistance} km</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Vehicle</span>
              <span className="text-foreground">{selectedVehicleData?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Base Fare</span>
              <span className="text-foreground">₹{calculateFare(selectedVehicle) - 20}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Platform Fee</span>
              <span className="text-foreground">₹20</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between font-semibold">
              <span className="text-foreground">Total Fare</span>
              <span className="text-primary">₹{estimatedFare}</span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Info */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center text-sm text-muted-foreground">
              <CreditCard className="w-4 h-4 mr-2" />
              <span>Payment will be collected after trip completion</span>
            </div>
          </CardContent>
        </Card>

        {/* Confirm Booking Button */}
        <Button
          onClick={handleBooking}
          className="w-full h-12 text-lg font-semibold"
          disabled={createBookingMutation.isPending}
          data-testid="confirm-booking"
        >
          {createBookingMutation.isPending ? 'Booking...' : t('confirmBooking')}
        </Button>

        {/* Route Preview */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Navigation className="w-5 h-5 text-primary mr-2" />
                <span className="text-sm font-medium text-foreground">Route Preview</span>
              </div>
              <Button variant="ghost" size="sm">
                View on Map
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex items-center text-sm">
                <div className="w-3 h-3 bg-secondary rounded-full mr-3" />
                <span className="text-muted-foreground truncate">{pickupLocation || 'Pickup location'}</span>
              </div>
              <div className="ml-1.5 w-0.5 h-4 bg-border" />
              <div className="flex items-center text-sm">
                <div className="w-3 h-3 bg-destructive rounded-full mr-3" />
                <span className="text-muted-foreground truncate">{dropLocation || 'Drop location'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}
