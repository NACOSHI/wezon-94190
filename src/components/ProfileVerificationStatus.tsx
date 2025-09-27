import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { VerificationBadge } from './VerificationBadge';
import { IDVerification } from './IDVerification';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Shield, Award, AlertTriangle } from 'lucide-react';

interface ProfileVerificationStatusProps {
  userId?: string;
  showIDVerification?: boolean;
}

export const ProfileVerificationStatus = ({ 
  userId, 
  showIDVerification = false 
}: ProfileVerificationStatusProps) => {
  const [profile, setProfile] = useState<any>(null);
  const [verification, setVerification] = useState<any>(null);
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const targetUserId = userId || user.id;

      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', targetUserId)
        .single();

      // Fetch verification status
      const { data: verificationData } = await supabase
        .from('id_verifications')
        .select('*')
        .eq('user_id', targetUserId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      setProfile(profileData);
      setVerification(verificationData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationComplete = () => {
    setShowVerificationForm(false);
    fetchUserData();
    toast({
      title: "Verification submitted",
      description: "Your ID verification has been submitted for review.",
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-8 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isIdVerified = verification?.verification_status === 'verified';
  const isCurrentUser = !userId; // If no userId provided, it's current user

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Verification Status
          </CardTitle>
          <CardDescription>
            Build trust with the community through ID verification
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-medium">Identity Verification</p>
              <p className="text-sm text-muted-foreground">
                Verify your identity with official documents
              </p>
            </div>
            <VerificationBadge isVerified={isIdVerified} />
          </div>

          {isIdVerified && verification?.verified_at && (
            <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-green-600" />
                <p className="text-sm text-green-700 dark:text-green-300">
                  Verified on {new Date(verification.verified_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}

          {!isIdVerified && verification?.verification_status === 'pending' && (
            <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Your verification is being reviewed. This usually takes 24-48 hours.
              </p>
            </div>
          )}

          {!isIdVerified && verification?.verification_status === 'rejected' && (
            <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                <div>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Verification was rejected. Please try again with a clearer document.
                  </p>
                  {verification.rejection_reason && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                      Reason: {verification.rejection_reason}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {isCurrentUser && !isIdVerified && (!verification || verification.verification_status === 'rejected') && (
            <div className="space-y-3">
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Complete ID verification to gain trust badges and unlock premium features.
                </p>
              </div>
              
              {showIDVerification ? (
                <Button
                  variant="outline"
                  onClick={() => setShowVerificationForm(!showVerificationForm)}
                  className="w-full"
                >
                  {showVerificationForm ? 'Hide Verification' : 'Start ID Verification'}
                </Button>
              ) : (
                <Button
                  onClick={() => setShowVerificationForm(true)}
                  className="w-full"
                >
                  Start ID Verification
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {showVerificationForm && (
        <IDVerification 
          onVerificationComplete={handleVerificationComplete}
          userId={userId}
        />
      )}
    </div>
  );
};