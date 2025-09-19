import React from 'react';
import { useLocation as useRouterLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Home, 
  Shield, 
  Compass, 
  Calendar, 
  User,
  AlertTriangle
} from 'lucide-react';

interface NavItem {
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  labelKey: 'home' | 'safety' | 'explore' | 'bookings' | 'profile';
  badge?: number;
  danger?: boolean;
}

const navItems: NavItem[] = [
  {
    path: '/dashboard',
    icon: Home,
    labelKey: 'home'
  },
  {
    path: '/safety',
    icon: Shield,
    labelKey: 'safety',
    danger: true
  },
  {
    path: '/explore',
    icon: Compass,
    labelKey: 'explore'
  },
  {
    path: '/bookings',
    icon: Calendar,
    labelKey: 'bookings'
  },
  {
    path: '/profile',
    icon: User,
    labelKey: 'profile'
  }
];

export function BottomNavigation() {
  const [location, navigate] = useRouterLocation();
  const { t } = useLanguage();

  const isActivePath = (path: string) => {
    if (path === '/dashboard') {
      return location === '/' || location === '/dashboard';
    }
    return location.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 safe-area-pb">
      <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = isActivePath(item.path);
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center py-2 px-3 rounded-lg transition-colors min-w-0 relative",
                isActive
                  ? item.danger
                    ? "text-destructive"
                    : "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-${item.labelKey}`}
            >
              <div className="relative">
                <Icon 
                  className={cn(
                    "w-6 h-6 mb-1",
                    isActive && "fill-current"
                  )} 
                />
                {item.badge && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                    {item.badge}
                  </div>
                )}
                {item.danger && isActive && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full animate-pulse" />
                )}
              </div>
              <span className="text-xs font-medium truncate">
                {t(item.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
