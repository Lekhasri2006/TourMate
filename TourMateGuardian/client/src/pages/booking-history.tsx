import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft,
  Calendar,
  Car,
  Bike,
  MapPin,
  Flag,
  Star,
  Download,
  RefreshCw,
  Phone,
  Filter,
  Search
} from 'lucide-react';
import type { Booking } from '@shared/schema';

const statusColors = {
  pending: 'bg-accent text-accent-foreground',
  confirmed: 'bg-primary text-primary-foreground',
  in_progress: 'bg-secondary text-secondary-foreground',
  completed: 'bg-secondary text-secondary-foreground',
  cancelled: 'bg-destructive text-destructive-foreground'
};

const vehicleIcons = {
  auto: Car,
  bike: Bike,
  car: Car
};

export default function BookingHistoryPage() {
  const [, navigate] = useRouterLocation();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  // Fetch bookings
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['/api/bookings'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Update booking mutation (for rating/review)
  const updateBookingMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Booking> }) => {
      const response = await apiRequest('PUT', `/api/bookings/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      setSelectedBooking(null);
      setRating(0);
      setReview('');
      toast({
        title: t('success'),
        description: 'Review submitted successfully'
      });
    }
  });

  const bookings = bookingsData?.bookings || [];

  // Filter bookings
  const filteredBookings = bookings.filter((booking: Booking) => {
    const statusMatch = filterStatus === 'all' || booking.status === filterStatus;
    const searchMatch = !searchQuery || 
      (booking.pickupLocation as any)?.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (booking.dropLocation as any)?.address?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return statusMatch && searchMatch;
  });

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'confirmed': return 'Confirmed';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const handleRateAndReview = () => {
    if (!selectedBooking) return;
    
    updateBookingMutation.mutate({
      id: selectedBooking.id,
      updates: {
        rating,
        review: review.trim() || undefined
      }
    });
  };

  const handleRebook = (booking: Booking) => {
    const pickup = (booking.pickupLocation as any)?.address || '';
    const drop = (booking.dropLocation as any)?.address || '';
    navigate(`/booking?pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}&vehicle=${booking.vehicleType}`);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-secondary to-primary text-white p-6 pt-12">
        <div className="flex items-center mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard')}
            className="text-white hover:bg-white/20 mr-3"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">{t('bookingHistory')}</h1>
            <p className="text-white/80 text-sm">Manage your trips</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search by location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-bookings"
            />
          </div>
          
          <div className="flex space-x-3">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32" data-testid="filter-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </Button>
          </div>
        </div>

        {/* Bookings List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-muted rounded-full" />
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-32" />
                        <div className="h-3 bg-muted rounded w-24" />
                      </div>
                    </div>
                    <div className="h-6 bg-muted rounded w-20" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking: Booking) => {
              const VehicleIcon = vehicleIcons[booking.vehicleType];
              const { date, time } = formatDateTime(booking.scheduledTime);
              const pickup = (booking.pickupLocation as any);
              const drop = (booking.dropLocation as any);
              
              return (
                <Card key={booking.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                          <VehicleIcon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-foreground capitalize">
                              {booking.vehicleType} • ₹{booking.actualFare || booking.estimatedFare}
                            </p>
                            <Badge className={statusColors[booking.status as keyof typeof statusColors]}>
                              {getStatusText(booking.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {date} at {time}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Route */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm">
                        <MapPin className="w-4 h-4 text-secondary mr-2" />
                        <span className="text-muted-foreground">From:</span>
                        <span className="ml-2 text-foreground truncate">
                          {pickup?.address || 'Pickup location'}
                        </span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Flag className="w-4 h-4 text-destructive mr-2" />
                        <span className="text-muted-foreground">To:</span>
                        <span className="ml-2 text-foreground truncate">
                          {drop?.address || 'Drop location'}
                        </span>
                      </div>
                    </div>

                    {/* Driver Info */}
                    {booking.driverInfo && (
                      <div className="bg-muted p-3 rounded-lg mb-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              Driver: {(booking.driverInfo as any).name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {(booking.driverInfo as any).vehicleNumber}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`tel:${(booking.driverInfo as any).phone}`)}
                            data-testid={`call-driver-${booking.id}`}
                          >
                            <Phone className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Rating */}
                    {booking.rating && (
                      <div className="flex items-center mb-3">
                        <span className="text-sm text-muted-foreground mr-2">Your rating:</span>
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-4 h-4 ${
                                star <= booking.rating! ? 'text-accent fill-current' : 'text-muted-foreground'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm text-foreground">{booking.rating}/5</span>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex space-x-2">
                      {booking.status === 'completed' && !booking.rating && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedBooking(booking)}
                              data-testid={`rate-booking-${booking.id}`}
                            >
                              <Star className="w-4 h-4 mr-1" />
                              Rate Trip
                            </Button>
                          </DialogTrigger>
                          <RatingDialog />
                        </Dialog>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRebook(booking)}
                        data-testid={`rebook-${booking.id}`}
                      >
                        <RefreshCw className="w-4 h-4 mr-1" />
                        Rebook
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // Generate receipt
                          const receipt = `Receipt - Booking #${booking.id}
Date: ${date} ${time}
Vehicle: ${booking.vehicleType}
From: ${pickup?.address}
To: ${drop?.address}
Fare: ₹${booking.actualFare || booking.estimatedFare}`;
                          
                          const blob = new Blob([receipt], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `receipt-${booking.id}.txt`;
                          a.click();
                        }}
                        data-testid={`download-receipt-${booking.id}`}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No bookings found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || filterStatus !== 'all' 
                ? 'No bookings match your search criteria'
                : "You haven't made any bookings yet"
              }
            </p>
            <Button onClick={() => navigate('/booking')} data-testid="create-booking">
              Book a Ride
            </Button>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );

  function RatingDialog() {
    return (
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rate Your Trip</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-3">How was your experience?</p>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1"
                  data-testid={`star-${star}`}
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= rating ? 'text-accent fill-current' : 'text-muted-foreground'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Review (Optional)
            </label>
            <Textarea
              placeholder="Share your experience..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
              className="min-h-[80px]"
              data-testid="review-text"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setSelectedBooking(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRateAndReview}
              disabled={rating === 0 || updateBookingMutation.isPending}
              className="flex-1"
              data-testid="submit-rating"
            >
              {updateBookingMutation.isPending ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </DialogContent>
    );
  }
}
