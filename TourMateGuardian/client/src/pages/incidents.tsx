import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLocation } from '@/contexts/LocationContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  ArrowLeft,
  AlertTriangle, 
  Plus,
  Camera,
  MapPin,
  Clock,
  FileText,
  Download,
  Filter,
  Search,
  Phone,
  Shield,
  Eye,
  X
} from 'lucide-react';
import type { Incident, InsertIncident } from '@shared/schema';

const severityColors = {
  low: 'bg-secondary text-secondary-foreground',
  medium: 'bg-accent text-accent-foreground',
  high: 'bg-accent text-accent-foreground',
  critical: 'bg-destructive text-destructive-foreground'
};

const statusColors = {
  reported: 'bg-accent text-accent-foreground',
  investigating: 'bg-primary text-primary-foreground',
  resolved: 'bg-secondary text-secondary-foreground',
  false_alarm: 'bg-muted text-muted-foreground'
};

export default function IncidentsPage() {
  const [, navigate] = useRouterLocation();
  const { currentLocation } = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [showReportDialog, setShowReportDialog] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  // Form state for new incident
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [photos, setPhotos] = useState<File[]>([]);

  // Fetch incidents
  const { data: incidentsData, isLoading } = useQuery({
    queryKey: ['/api/incidents']
  });

  // Create incident mutation
  const createIncidentMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch('/api/incidents', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to create incident');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/incidents'] });
      setShowReportDialog(false);
      resetForm();
      toast({
        title: t('success'),
        description: 'Incident reported successfully'
      });
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to report incident',
        variant: 'destructive'
      });
    }
  });

  const incidents = incidentsData?.incidents || [];

  // Filter incidents
  const filteredIncidents = incidents.filter((incident: Incident) => {
    const severityMatch = filterSeverity === 'all' || incident.severity === filterSeverity;
    const statusMatch = filterStatus === 'all' || incident.status === filterStatus;
    const searchMatch = !searchQuery || 
      incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return severityMatch && statusMatch && searchMatch;
  });

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSeverity('medium');
    setPhotos([]);
  };

  const handleSubmitIncident = async () => {
    if (!title.trim()) {
      toast({
        title: t('error'),
        description: 'Please enter a title for the incident',
        variant: 'destructive'
      });
      return;
    }

    if (!currentLocation) {
      toast({
        title: t('error'),
        description: 'Current location is required to report incident',
        variant: 'destructive'
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description || '');
      formData.append('severity', severity);
      formData.append('location', JSON.stringify(currentLocation));

      // Add photos
      photos.forEach((photo) => {
        formData.append('photos', photo);
      });

      await createIncidentMutation.mutateAsync(formData);
    } catch (error) {
      console.error('Error creating incident:', error);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setPhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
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

  const getSeverityText = (sev: string) => {
    switch (sev) {
      case 'low': return 'Low Priority';
      case 'medium': return 'Medium Priority';
      case 'high': return 'High Priority';
      case 'critical': return 'Critical';
      default: return sev;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'reported': return 'Reported';
      case 'investigating': return 'Investigating';
      case 'resolved': return 'Resolved';
      case 'false_alarm': return 'False Alarm';
      default: return status;
    }
  };

  const handleExportIncidents = async () => {
    try {
      const response = await fetch('/api/export/incidents?format=csv', {
        credentials: 'include'
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const text = await response.text();
      const blob = new Blob([text], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'incidents-export.csv';
      a.click();
      
      toast({
        title: t('success'),
        description: 'Incidents exported successfully'
      });
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Failed to export incidents',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-destructive to-accent text-white p-6 pt-12">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/safety')}
              className="text-white hover:bg-white/20 mr-3"
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold">Incident Management</h1>
              <p className="text-white/80 text-sm">Safety reports and history</p>
            </div>
          </div>
          <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
            <DialogTrigger asChild>
              <Button
                variant="secondary"
                size="sm"
                data-testid="report-incident"
              >
                <Plus className="w-4 h-4 mr-2" />
                Report
              </Button>
            </DialogTrigger>
            <ReportIncidentDialog />
          </Dialog>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search incidents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-incidents"
            />
          </div>
          
          <div className="flex space-x-3">
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-40" data-testid="filter-severity">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40" data-testid="filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="reported">Reported</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="false_alarm">False Alarm</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportIncidents}
              data-testid="export-incidents"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Incidents List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="space-y-2">
                      <div className="h-4 bg-muted rounded w-32" />
                      <div className="h-3 bg-muted rounded w-24" />
                    </div>
                    <div className="h-6 bg-muted rounded w-20" />
                  </div>
                  <div className="h-3 bg-muted rounded w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredIncidents.length > 0 ? (
          <div className="space-y-4">
            {filteredIncidents.map((incident: Incident) => (
              <Card 
                key={incident.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedIncident(incident)}
                data-testid={`incident-${incident.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertTriangle className={`w-5 h-5 ${
                          incident.severity === 'critical' ? 'text-destructive' :
                          incident.severity === 'high' ? 'text-accent' :
                          incident.severity === 'medium' ? 'text-accent' :
                          'text-secondary'
                        }`} />
                        <h3 className="font-semibold text-foreground">{incident.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {incident.description || 'No description provided'}
                      </p>
                      <div className="flex items-center text-xs text-muted-foreground space-x-4">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          <span>{formatTimestamp(incident.createdAt!)}</span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          <span>{(incident.location as any)?.address || 'Location unavailable'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col space-y-2 ml-4">
                      <Badge className={severityColors[incident.severity]}>
                        {getSeverityText(incident.severity)}
                      </Badge>
                      <Badge className={statusColors[incident.status]}>
                        {getStatusText(incident.status)}
                      </Badge>
                    </div>
                  </div>

                  {/* Photos preview */}
                  {incident.photos && (incident.photos as string[]).length > 0 && (
                    <div className="flex space-x-2 mb-3">
                      {(incident.photos as string[]).slice(0, 3).map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`Incident photo ${index + 1}`}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ))}
                      {(incident.photos as string[]).length > 3 && (
                        <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center text-xs text-muted-foreground">
                          +{(incident.photos as string[]).length - 3}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Emergency contacts notified */}
                  {incident.notifiedContacts && (incident.notifiedContacts as string[]).length > 0 && (
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Phone className="w-3 h-3 mr-1" />
                      <span>{(incident.notifiedContacts as string[]).length} contacts notified</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No incidents found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery || filterSeverity !== 'all' || filterStatus !== 'all'
                ? 'No incidents match your search criteria'
                : "You haven't reported any incidents yet"
              }
            </p>
            <Button onClick={() => setShowReportDialog(true)} data-testid="report-first-incident">
              Report an Incident
            </Button>
          </div>
        )}
      </div>

      {/* Incident Detail Dialog */}
      {selectedIncident && (
        <Dialog open={!!selectedIncident} onOpenChange={() => setSelectedIncident(null)}>
          <DialogContent className="max-w-md mx-auto" data-testid="incident-details">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-destructive" />
                {selectedIncident.title}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex space-x-2">
                <Badge className={severityColors[selectedIncident.severity]}>
                  {getSeverityText(selectedIncident.severity)}
                </Badge>
                <Badge className={statusColors[selectedIncident.status]}>
                  {getStatusText(selectedIncident.status)}
                </Badge>
              </div>

              {selectedIncident.description && (
                <div>
                  <h4 className="font-medium text-foreground mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedIncident.description}</p>
                </div>
              )}

              <div>
                <h4 className="font-medium text-foreground mb-2">Location</h4>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{(selectedIncident.location as any)?.address || 'Location unavailable'}</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-foreground mb-2">Reported</h4>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 mr-2" />
                  <span>{new Date(selectedIncident.createdAt!).toLocaleString()}</span>
                </div>
              </div>

              {selectedIncident.photos && (selectedIncident.photos as string[]).length > 0 && (
                <div>
                  <h4 className="font-medium text-foreground mb-2">Photos</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {(selectedIncident.photos as string[]).map((photo, index) => (
                      <img
                        key={index}
                        src={photo}
                        alt={`Incident photo ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}

              {selectedIncident.resolvedAt && (
                <div>
                  <h4 className="font-medium text-foreground mb-2">Resolved</h4>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{new Date(selectedIncident.resolvedAt).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      <BottomNavigation />
    </div>
  );

  function ReportIncidentDialog() {
    return (
      <DialogContent className="max-w-md mx-auto" data-testid="report-incident-dialog">
        <DialogHeader>
          <DialogTitle className="text-destructive flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2" />
            Report Incident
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
            <label className="text-sm font-medium mb-2 block">Title *</label>
            <Input
              placeholder="Brief description of the incident"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="incident-title"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Severity Level</label>
            <Select value={severity} onValueChange={(value: any) => setSeverity(value)}>
              <SelectTrigger data-testid="incident-severity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - General Safety Concern</SelectItem>
                <SelectItem value="medium">Medium - Assistance Required</SelectItem>
                <SelectItem value="high">High - Immediate Help Needed</SelectItem>
                <SelectItem value="critical">Critical - Life Threatening</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Description</label>
            <Textarea
              placeholder="Describe what happened in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px]"
              data-testid="incident-description"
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
              id="incident-photos"
            />
            <label
              htmlFor="incident-photos"
              className="flex items-center justify-center w-full p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary"
            >
              <Camera className="w-5 h-5 mr-2 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Add photos ({photos.length}/5)
              </span>
            </label>
            
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {photos.map((photo, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(photo)}
                      alt={`Incident photo ${index + 1}`}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center text-xs"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-muted p-3 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <Phone className="w-3 h-3 inline mr-1" />
              Your emergency contacts will be automatically notified for high and critical incidents.
            </p>
          </div>

          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => {
                setShowReportDialog(false);
                resetForm();
              }}
              className="flex-1"
              disabled={createIncidentMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleSubmitIncident}
              className="flex-1"
              disabled={createIncidentMutation.isPending || !title.trim()}
              data-testid="submit-incident"
            >
              {createIncidentMutation.isPending ? 'Reporting...' : 'Report Incident'}
            </Button>
          </div>
        </div>
      </DialogContent>
    );
  }
}
