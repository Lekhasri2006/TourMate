import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation as useRouterLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BottomNavigation } from '@/components/Layout/BottomNavigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Search, 
  Filter, 
  Star, 
  Clock, 
  MapPin,
  Users,
  Camera,
  Navigation
} from 'lucide-react';
import type { Destination } from '@shared/schema';

const categories = [
  { id: 'all', name: 'All' },
  { id: 'temples', name: 'Temples' },
  { id: 'monuments', name: 'Monuments' },
  { id: 'nature', name: 'Nature' },
  { id: 'museums', name: 'Museums' },
  { id: 'beaches', name: 'Beaches' },
  { id: 'markets', name: 'Markets' }
];

const crowdLevelColors = {
  low: 'bg-secondary text-secondary-foreground',
  moderate: 'bg-accent text-accent-foreground',
  high: 'bg-destructive text-destructive-foreground'
};

export default function ExplorePage() {
  const [, navigate] = useRouterLocation();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Fetch destinations
  const { data: destinationsData, isLoading } = useQuery({
    queryKey: ['/api/destinations', { 
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      search: searchQuery || undefined 
    }],
    queryFn: async ({ queryKey }) => {
      const [url, params] = queryKey;
      const searchParams = new URLSearchParams();
      
      if (params?.category) searchParams.set('category', params.category);
      if (params?.search) searchParams.set('search', params.search);
      
      const response = await fetch(`${url}?${searchParams}`, {
        credentials: 'include'
      });
      
      if (!response.ok) throw new Error('Failed to fetch destinations');
      return response.json();
    }
  });

  const destinations = destinationsData?.destinations || [];

  const getCrowdLevel = (destination: Destination) => {
    const crowdLevels = destination.crowdLevels as any;
    const hour = new Date().getHours();
    
    if (hour < 12) return crowdLevels?.morning || 'low';
    if (hour < 17) return crowdLevels?.afternoon || 'moderate';
    return crowdLevels?.evening || 'high';
  };

  const formatRating = (rating: string | null) => {
    if (!rating) return '0.0';
    return parseFloat(rating).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accent text-white p-6 pt-12">
        <h1 className="text-xl font-semibold mb-2">{t('exploreDestinations')}</h1>
        <p className="text-white/80 text-sm">Discover amazing places safely</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Search & Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder={t('searchDestinations')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-12"
              data-testid="search-destinations"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2"
            >
              <Filter className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Category Filter Chips */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="whitespace-nowrap"
                data-testid={`category-${category.id}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Destinations List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="flex space-x-4">
                      <div className="w-20 h-20 bg-muted rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                        <div className="h-3 bg-muted rounded w-1/4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : destinations.length > 0 ? (
            destinations.map((destination: Destination) => {
              const crowdLevel = getCrowdLevel(destination);
              const images = destination.images as string[] || [];
              
              return (
                <Card 
                  key={destination.id} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(`/place-details/${destination.id}`)}
                  data-testid={`destination-${destination.id}`}
                >
                  <CardContent className="p-0">
                    {/* Image */}
                    {images.length > 0 ? (
                      <img
                        src={images[0]}
                        alt={destination.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400&h=200&fit=crop&crop=center`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-t-lg flex items-center justify-center">
                        <Camera className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground text-lg">{destination.name}</h3>
                          <p className="text-sm text-muted-foreground capitalize">
                            {destination.category}
                          </p>
                        </div>
                        <div className="flex items-center ml-2">
                          <Star className="w-4 h-4 text-accent mr-1 fill-current" />
                          <span className="text-sm font-medium text-foreground">
                            {formatRating(destination.ratings)}
                          </span>
                          {destination.reviewCount && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({destination.reviewCount})
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {destination.description && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {destination.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>{destination.bestVisitTime || 'Morning'}</span>
                        </div>
                        <Badge className={crowdLevelColors[crowdLevel as keyof typeof crowdLevelColors]}>
                          <Users className="w-3 h-3 mr-1" />
                          {crowdLevel} crowd
                        </Badge>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/place-details/${destination.id}`);
                          }}
                          data-testid={`view-details-${destination.id}`}
                        >
                          {t('viewDetails')}
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/booking?destination=${destination.id}`);
                          }}
                          data-testid={`book-ride-${destination.id}`}
                        >
                          {t('bookRide')}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className="text-center py-12">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No destinations found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery 
                  ? `No results for "${searchQuery}"`
                  : 'No destinations available in this category'
                }
              </p>
              {searchQuery && (
                <Button
                  variant="outline"
                  onClick={() => setSearchQuery('')}
                  data-testid="clear-search"
                >
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Featured Section */}
        {!searchQuery && selectedCategory === 'all' && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Featured This Week</h2>
            <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">Gateway of India</h3>
                    <p className="text-sm text-muted-foreground">Historic Monument • Mumbai</p>
                    <div className="flex items-center mt-2">
                      <Star className="w-4 h-4 text-accent mr-1 fill-current" />
                      <span className="text-sm">4.8 • Low crowd today</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => navigate('/place-details/gateway-of-india')}
                    data-testid="featured-destination"
                  >
                    Explore
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
