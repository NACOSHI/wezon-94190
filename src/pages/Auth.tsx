import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Mail, Lock, User, AlertCircle, Smartphone, CheckCircle2 } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { signInSchema, signUpSchema } from "@/lib/validations";
import { TOS_VERSION } from "@/lib/tos";
import { motion } from 'framer-motion';

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [tosChecked, setTosChecked] = useState(false);
  const [error, setError] = useState('');
  const [newDeviceWarning, setNewDeviceWarning] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { deviceInfo, checkDevice } = useDeviceFingerprint();

  useEffect(() => {
    // Check if user is already authenticated
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        // Check device fingerprint after successful login
        setTimeout(async () => {
          const result = await checkDevice();
          
          if (result.success && result.is_new_device) {
            setNewDeviceWarning(true);
            toast({
              title: "Nouvel appareil détecté",
              description: "Connexion depuis un nouvel appareil. Si ce n'était pas vous, sécurisez votre compte.",
              variant: "default",
            });
          }
          
          toast({
            title: "Connexion réussie!",
            description: "Bienvenue sur Wezon"
          });
          navigate('/');
        }, 0);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, toast, checkDevice]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateSignIn = () => {
    const result = signInSchema.safeParse({ email, password });
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        errors[err.path[0] as string] = err.message;
      });
      setFieldErrors(errors);
      return result.error.errors[0].message;
    }
    setFieldErrors({});
    return null;
  };

  const validateSignUp = () => {
    const result = signUpSchema.safeParse({ email, password, fullName, phone: phone || undefined });
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach(err => {
        errors[err.path[0] as string] = err.message;
      });
      setFieldErrors(errors);
      return result.error.errors[0].message;
    }
    setFieldErrors({});
    return null;
  };

  // Password strength indicator
  const getPasswordStrength = (pw: string) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  };

  const passwordStrength = getPasswordStrength(password);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const validationError = validateSignIn();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          setError('Email ou mot de passe incorrect');
        } else {
          setError(error.message);
        }
      }
    } catch (err) {
      setError('Une erreur est survenue lors de la connexion');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!tosChecked) {
      setError("Vous devez accepter les Conditions Générales d'Utilisation pour créer un compte.");
      return;
    }

    const validationError = validateSignUp();
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { data: signUpData, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            tos_version: TOS_VERSION,
            tos_accepted_at: new Date().toISOString(),
          }
        }
      });

      if (error) {
        if (error.message.includes('User already registered')) {
          setError('Un compte existe déjà avec cette adresse email');
        } else {
          setError(error.message);
        }
      } else {
        // Persist signed ToS acceptance if session is available immediately
        if (signUpData?.session?.user) {
          let ip = "";
          try {
            const r = await fetch("https://api.ipify.org?format=json");
            ip = (await r.json()).ip ?? "";
          } catch { /* offline ok */ }
          await supabase.from("tos_acceptances").insert({
            user_id: signUpData.session.user.id,
            tos_version: TOS_VERSION,
            ip_address: ip || null,
            user_agent: navigator.userAgent.slice(0, 500),
            full_name: fullName.trim(),
          });
        }
        toast({
          title: "Inscription réussie!",
          description: "Votre compte a été créé. CGU signées."
        });
      }
    } catch (err) {
      setError('Une erreur est survenue lors de l\'inscription');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-gradient-to-r from-primary to-destructive rounded-full flex items-center justify-center mb-4">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Wezon</h1>
          <p className="text-muted-foreground mt-2">Votre plateforme de voyage sécurisée</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Accès sécurisé</CardTitle>
            <CardDescription>
              Connectez-vous ou créez un compte pour accéder à tous nos services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="space-y-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Connexion</TabsTrigger>
                <TabsTrigger value="signup">Inscription</TabsTrigger>
              </TabsList>
              
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="votre@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Mot de passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                        required
                        autoComplete="current-password"
                      />
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Connexion...' : 'Se connecter'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Nom complet</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="Votre nom complet"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                        required
                        autoComplete="name"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="votre@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                        required
                        autoComplete="email"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-phone">Téléphone (optionnel)</Label>
                    <Input
                      id="signup-phone"
                      type="tel"
                      placeholder="+228 XX XX XX XX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Mot de passe</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                        required
                        autoComplete="new-password"
                      />
                    </div>
                    {/* Password strength indicator */}
                    {password.length > 0 && (
                      <div className="space-y-1">
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(i => (
                            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                              passwordStrength >= i 
                                ? i <= 2 ? 'bg-destructive' : i <= 3 ? 'bg-accent' : 'bg-green-500'
                                : 'bg-muted'
                            }`} />
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {passwordStrength <= 2 ? 'Faible' : passwordStrength <= 3 ? 'Moyen' : passwordStrength <= 4 ? 'Fort' : 'Très fort'}
                          {' — '} Min 8 car., majuscule, chiffre, caractère spécial
                        </p>
                      </div>
                    )}
                  </div>
                  
                  <label className="flex items-start gap-2 p-3 rounded-md border bg-muted/30 cursor-pointer">
                    <Checkbox
                      checked={tosChecked}
                      onCheckedChange={(v) => setTosChecked(!!v)}
                      className="mt-0.5"
                    />
                    <span className="text-xs text-muted-foreground leading-relaxed">
                      J'ai lu et j'accepte les{' '}
                      <Link to="/accept-terms" target="_blank" className="text-primary underline">
                        Conditions Générales d'Utilisation
                      </Link>{' '}
                      <span className="font-mono">({TOS_VERSION})</span>, incluant la répartition de responsabilité
                      entre WEZON et les assureurs tiers (AXA, Sanlam), la limitation de responsabilité, et
                      l'arbitrage CCJA OHADA. Cette case vaut signature électronique.
                    </span>
                  </label>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isLoading || !tosChecked}
                  >
                    {isLoading ? 'Création...' : 'Accepter & Créer le compte'}
                  </Button>

                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p className="flex items-center justify-center gap-1">
                <Shield className="h-3 w-3" />
                Connexion 100% sécurisée
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

export default Auth;