import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { AlertTriangle, Phone, Camera, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useLocation } from '@/contexts/LocationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import type { InsertIncident } from '@shared/schema';

interface EmergencyButtonProps {
  className?: string;
  variant?: 'button' | 'floating';
}

export function EmergencyButton({ className, variant = 'button' }: EmergencyButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  
  const { currentLocation } = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();

  // Emergency incident mutation
  const createIncidentMutation = useMutation({
    mutationFn: async (incidentData: FormData) => {
      const response = await fetch('/api/incidents', {
        method: 'POST',
        body: incidentData,
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to create incident');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t('success'),
        description: 'Emergency alert sent successfully. Your emergency contacts have been notified.',
      });
      setIsDialogOpen(false);
      resetForm();
      
      // Trigger browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('TourMate Emergency', {
          body: 'Emergency alert sent. Help is on the way.',
          icon: '/icon-192x192.png',
          badge: '/icon-192x192.png'
        });
      }
    },
    onError: (error) => {
      toast({
        title: t('error'),
        description: 'Failed to send emergency alert. Please try again.',
        variant: 'destructive'
      });
      console.error('Emergency alert error:', error);
    }
  });

  const resetForm = () => {
    setSeverity('high');
    setDescription('');
    setPhotos([]);
  };

  const handleEmergencyClick = () => {
    if (!currentLocation) {
      toast({
        title: 'Location Required',
        description: 'Please enable location access to send emergency alerts.',
        variant: 'destructive'
      });
      return;
    }
    
    setIsDialogOpen(true);
    
    // Request notification permission if not already granted
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const handleSubmitEmergency = async () => {
    if (!currentLocation) {
      toast({
        title: 'Location Required',
        description: 'Location is required to send emergency alerts.',
        variant: 'destructive'
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', 'Emergency Alert');
      formData.append('description', description || 'Emergency situation reported');
      formData.append('severity', severity);
      formData.append('location', JSON.stringify(currentLocation));

      // Add photos if any
      photos.forEach((photo, index) => {
        formData.append('photos', photo);
      });

      await createIncidentMutation.mutateAsync(formData);
    } catch (error) {
      console.error('Error creating emergency incident:', error);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setPhotos(prev => [...prev, ...files].slice(0, 3)); // Max 3 photos
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (variant === 'floating') {
    return (
      <>
        <button
          onClick={handleEmergencyClick}
          className={cn(
            "fixed bottom-24 right-4 w-16 h-16 bg-destructive text-destructive-foreground rounded-full shadow-lg flex items-center justify-center z-40 animate-pulse hover:animate-none hover:scale-105 transition-transform",
            className
          )}
          data-testid="emergency-button-floating"
        >
          <AlertTriangle className="w-8 h-8" />
        </button>
        <EmergencyDialog />
      </>
    );
  }

  return (
    <>
      <Button
        onClick={handleEmergencyClick}
        variant="destructive"
        size="lg"
        className={cn(
          "w-full h-16 text-lg font-bold animate-pulse hover:animate-none",
          className
        )}
        data-testid="emergency-button"
      >
        <AlertTriangle className="w-6 h-6 mr-2" />
        {t('emergencyAlert')}
      </Button>
      <EmergencyDialog />
    </>
  );

  function EmergencyDialog() {
    return (
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md mx-auto" data-testid="emergency-dialog">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center">
              <AlertTriangle className="w-6 h-6 mr-2" />
              Emergency Alert
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="bg-destructive/10 p-4 rounded-lg">
              <div className="flex items-center text-destructive mb-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">Current Location</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {currentLocation?.address || `${currentLocation?.lat.toFixed(4)}, ${currentLocation?.lng.toFixed(4)}`}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Severity Level</label>
              <Select value={severity} onValueChange={(value: any) => setSeverity(value)}>
                <SelectTrigger data-testid="severity-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical - Life Threatening</SelectItem>
                  <SelectItem value="high">High - Immediate Help Needed</SelectItem>
                  <SelectItem value="medium">Medium - Assistance Required</SelectItem>
                  <SelectItem value="low">Low - General Safety Concern</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Description (Optional)</label>
              <Textarea
                placeholder="Briefly describe the situation..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[80px]"
                data-testid="emergency-description"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Add Photos (Optional)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
                id="emergency-photos"
              />
              <label
                htmlFor="emergency-photos"
                className="flex items-center justify-center w-full p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary"
              >
                <Camera className="w-5 h-5 mr-2 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Add photos ({photos.length}/3)
                </span>
              </label>
              
              {photos.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Emergency photo ${index + 1}`}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removePhoto(index)}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">
                <Phone className="w-3 h-3 inline mr-1" />
                Your emergency contacts will be automatically notified with your location.
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="flex-1"
                disabled={createIncidentMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleSubmitEmergency}
                className="flex-1"
                disabled={createIncidentMutation.isPending}
                data-testid="send-emergency-alert"
              >
                {createIncidentMutation.isPending ? 'Sending...' : 'Send Alert'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
}
