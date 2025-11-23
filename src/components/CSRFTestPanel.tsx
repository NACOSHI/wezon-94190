import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useCSRF } from "@/hooks/useCSRF";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const CSRFTestPanel = () => {
  const { csrfToken, generateToken, validateToken, getValidToken, isLoading } = useCSRF();
  const [testResults, setTestResults] = useState<{
    generation?: { success: boolean; token?: string; error?: string };
    validation?: { success: boolean; error?: string };
    payment?: { success: boolean; error?: string };
  }>({});
  const { toast } = useToast();

  const testTokenGeneration = async () => {
    try {
      const token = await generateToken();
      if (token) {
        setTestResults(prev => ({
          ...prev,
          generation: { success: true, token }
        }));
        toast({
          title: "✅ Token Generated",
          description: `Token: ${token.substring(0, 20)}...`,
        });
      } else {
        setTestResults(prev => ({
          ...prev,
          generation: { success: false, error: "No token returned" }
        }));
      }
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        generation: { success: false, error: error.message }
      }));
    }
  };

  const testTokenValidation = async () => {
    if (!csrfToken) {
      toast({
        title: "No Token",
        description: "Generate a token first",
        variant: "destructive"
      });
      return;
    }

    try {
      const isValid = await validateToken(csrfToken);
      setTestResults(prev => ({
        ...prev,
        validation: { success: isValid }
      }));
      toast({
        title: isValid ? "✅ Token Valid" : "❌ Token Invalid",
        description: isValid ? "CSRF token validated successfully" : "Token validation failed",
        variant: isValid ? "default" : "destructive"
      });
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        validation: { success: false, error: error.message }
      }));
    }
  };

  const testPaymentFlow = async () => {
    try {
      // Get a valid token
      const token = await getValidToken();
      if (!token) {
        throw new Error("Failed to get CSRF token");
      }

      // Test the verify-payment endpoint
      const { data, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          amount: 5000,
          method: 'tmoney',
          phoneNumber: '+228 90 12 34 56',
          csrfToken: token
        }
      });

      if (error) {
        throw error;
      }

      if (data?.valid) {
        setTestResults(prev => ({
          ...prev,
          payment: { success: true }
        }));
        toast({
          title: "✅ Payment Flow Test Passed",
          description: `Amount: ${data.amount} FCFA, Fee: ${data.transactionFee} FCFA`,
        });
      } else {
        setTestResults(prev => ({
          ...prev,
          payment: { success: false, error: data?.error }
        }));
        toast({
          title: "❌ Payment Verification Failed",
          description: data?.error || "Unknown error",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        payment: { success: false, error: error.message }
      }));
      toast({
        title: "❌ Payment Test Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const runAllTests = async () => {
    setTestResults({});
    await testTokenGeneration();
    await new Promise(resolve => setTimeout(resolve, 500));
    await testTokenValidation();
    await new Promise(resolve => setTimeout(resolve, 500));
    await testPaymentFlow();
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-orange-600" />
          CSRF Protection Test Panel
        </CardTitle>
        <CardDescription>
          Test CSRF token generation, validation, and payment integration
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Token Status */}
        <div className="p-3 bg-muted rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Current Token:</span>
            {csrfToken ? (
              <Badge variant="default" className="bg-green-600">Active</Badge>
            ) : (
              <Badge variant="secondary">None</Badge>
            )}
          </div>
          {csrfToken && (
            <code className="text-xs bg-background p-2 rounded block break-all">
              {csrfToken.substring(0, 40)}...
            </code>
          )}
        </div>

        {/* Test Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button 
            onClick={testTokenGeneration}
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "1. Generate Token"}
          </Button>
          <Button 
            onClick={testTokenValidation}
            disabled={!csrfToken || isLoading}
            variant="outline"
            size="sm"
          >
            2. Validate Token
          </Button>
          <Button 
            onClick={testPaymentFlow}
            disabled={isLoading}
            variant="outline"
            size="sm"
          >
            3. Test Payment
          </Button>
          <Button 
            onClick={runAllTests}
            disabled={isLoading}
            className="bg-orange-600 hover:bg-orange-700"
            size="sm"
          >
            Run All Tests
          </Button>
        </div>

        {/* Test Results */}
        {Object.keys(testResults).length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <h3 className="text-sm font-semibold">Test Results:</h3>
            
            {testResults.generation && (
              <div className="flex items-center gap-2 text-sm">
                {testResults.generation.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span>Token Generation: {testResults.generation.success ? "Passed" : "Failed"}</span>
              </div>
            )}

            {testResults.validation && (
              <div className="flex items-center gap-2 text-sm">
                {testResults.validation.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span>Token Validation: {testResults.validation.success ? "Passed" : "Failed"}</span>
              </div>
            )}

            {testResults.payment && (
              <div className="flex items-center gap-2 text-sm">
                {testResults.payment.success ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span>Payment Flow: {testResults.payment.success ? "Passed" : "Failed"}</span>
                {testResults.payment.error && (
                  <span className="text-xs text-red-600">({testResults.payment.error})</span>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
