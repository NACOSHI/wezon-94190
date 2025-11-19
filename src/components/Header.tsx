
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Menu, User, LogOut, Settings } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from 'react-router-dom';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import LanguageSelector from './LanguageSelector';
import CountrySelector from './CountrySelector';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Get current user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: "Déconnexion réussie",
        description: "À bientôt sur Wezon!"
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de se déconnecter",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex justify-between items-center flex-1">
      {/* Search or breadcrumb area */}
      <div className="flex-1"></div>

      {/* Right Side Actions */}
      <div className="flex items-center space-x-2">
        <div className="hidden sm:block">
          <CountrySelector />
        </div>
        <div className="hidden sm:block">
          <LanguageSelector />
        </div>
        
        <Button variant="ghost" className="hidden lg:flex text-sm font-medium hover:bg-primary/10 hover:text-primary transition-all duration-300">
          Devenez hôte
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="luxury-card flex items-center space-x-2 px-3 py-2 border-border/50 hover:border-primary/30">
              <Menu className="h-4 w-4" />
              <User className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 z-50 luxury-card border-border/50 backdrop-blur-md">
            {user ? (
              <>
                <DropdownMenuItem className="font-medium">
                  {user.user_metadata?.full_name || user.email}
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-2" />
                  Mon profil
                </DropdownMenuItem>
                <DropdownMenuItem>
                  Mes réservations
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/tools')}>
                  Outils de voyage
                </DropdownMenuItem>
                <DropdownMenuItem className="border-t">
                  Devenez hôte
                </DropdownMenuItem>
                <DropdownMenuItem>
                  Aide
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
                  <LogOut className="h-4 w-4 mr-2" />
                  Se déconnecter
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem>
                  S'inscrire
                </DropdownMenuItem>
                <DropdownMenuItem>
                  Se connecter
                </DropdownMenuItem>
                <DropdownMenuItem className="border-t">
                  Devenez hôte
                </DropdownMenuItem>
                <DropdownMenuItem>
                  Aide
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default Header;
