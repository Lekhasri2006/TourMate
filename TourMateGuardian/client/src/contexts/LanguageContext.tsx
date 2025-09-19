import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { type Language, type Translations, getTranslations } from '@/lib/i18n';
import { useAuth } from './AuthContext';

// Re-export Language type for use in other components
export type { Language };

interface LanguageContextType {
  currentLanguage: Language;
  translations: Translations;
  setLanguage: (language: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const { user } = useAuth();
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');

  // Initialize language from user preference or localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('tourmate-language') as Language;
    const userLanguage = user?.preferredLanguage as Language;
    const browserLanguage = navigator.language.split('-')[0] as Language;
    
    // Priority: User preference > Saved preference > Browser language > English
    const initialLanguage = userLanguage || savedLanguage || browserLanguage || 'en';
    
    // Validate that the language is supported
    const supportedLanguages: Language[] = ['en', 'hi', 'bn', 'ta', 'mr'];
    if (supportedLanguages.includes(initialLanguage)) {
      setCurrentLanguage(initialLanguage);
    } else {
      setCurrentLanguage('en');
    }
  }, [user]);

  // Set language and persist preference
  const setLanguage = useCallback(async (language: Language) => {
    setCurrentLanguage(language);
    localStorage.setItem('tourmate-language', language);
    
    // Update user preference if authenticated
    if (user) {
      // Language preference is updated locally in localStorage
      // Profile update via API should be handled at the page level where useAuth is accessible
      console.log(`Language preference updated to: ${language}`);
    }
  }, [user]);

  const translations = getTranslations(currentLanguage);

  // Translation helper function
  const t = (key: keyof Translations): string => {
    return translations[key] || key;
  };

  const value: LanguageContextType = {
    currentLanguage,
    translations,
    setLanguage,
    t
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
