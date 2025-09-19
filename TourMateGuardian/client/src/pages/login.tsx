import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Link2, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage, type Language } from '@/contexts/LanguageContext';
import { languages } from '@/lib/i18n';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { sendOtp, verifyOtp, isLoading, isAuthenticated } = useAuth();
  const { currentLanguage, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!identifier.trim()) {
      toast({
        title: t('error'),
        description: 'Please enter email or phone number',
        variant: 'destructive'
      });
      return;
    }

    try {
      await sendOtp(identifier);
      setStep('otp');
      toast({
        title: t('success'),
        description: 'OTP sent successfully'
      });
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Failed to send OTP. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otp.trim() || otp.length !== 6) {
      toast({
        title: t('error'),
        description: 'Please enter a valid 6-digit OTP',
        variant: 'destructive'
      });
      return;
    }

    try {
      await verifyOtp(identifier, otp);
      toast({
        title: t('success'),
        description: 'Login successful!'
      });
      navigate('/dashboard');
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Invalid OTP. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleResendOtp = async () => {
    try {
      await sendOtp(identifier);
      toast({
        title: t('success'),
        description: 'OTP resent successfully'
      });
    } catch (error) {
      toast({
        title: t('error'),
        description: 'Failed to resend OTP',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-secondary/10 flex flex-col justify-center p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-primary rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
          <Shield className="w-12 h-12 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">TourMate</h1>
        <p className="text-muted-foreground">Smart Tourist Safety Monitoring</p>
      </div>

      {/* Language Selection */}
      <div className="mb-6 max-w-sm mx-auto w-full">
        <label className="block text-sm font-medium text-foreground mb-2">
          Choose Language
        </label>
        <Select value={currentLanguage} onValueChange={(value: Language) => setLanguage(value)}>
          <SelectTrigger data-testid="language-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.nativeName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Login Form */}
      <Card className="max-w-sm mx-auto w-full shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl">
            {step === 'login' ? t('signIn') : t('otpVerification')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {step === 'login' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('phoneEmail')}
                </label>
                <Input
                  type="text"
                  placeholder={t('enterPhoneEmail')}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isLoading}
                  data-testid="identifier-input"
                />
              </div>
              
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="send-otp-button"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  t('sendOtp')
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {t('enterOtp')}
                </label>
                <Input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  disabled={isLoading}
                  className="text-center text-lg tracking-widest"
                  data-testid="otp-input"
                />
                <p className="text-sm text-muted-foreground mt-2">
                  Code sent to {identifier}
                </p>
              </div>
              
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || otp.length !== 6}
                data-testid="verify-otp-button"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  t('verify')
                )}
              </Button>

              <div className="flex justify-between text-sm">
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="text-muted-foreground hover:text-foreground"
                  disabled={isLoading}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="text-primary hover:text-primary/80"
                  disabled={isLoading}
                  data-testid="resend-otp-button"
                >
                  {t('resendOtp')}
                </button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Blockchain ID Placeholder */}
      <Card className="max-w-sm mx-auto w-full mt-6 border-2 border-dashed bg-muted/30">
        <CardContent className="pt-6">
          <div className="text-center">
            <Link2 className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground font-medium">
              Blockchain Digital ID
            </p>
            <p className="text-xs text-muted-foreground">
              Coming Soon - Enhanced Security
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Terms */}
      <p className="text-center text-xs text-muted-foreground mt-6 max-w-sm mx-auto">
        By continuing, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  );
}
