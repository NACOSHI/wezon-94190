import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';

interface LiteLayoutProps {
  title?: string;
  children: React.ReactNode;
  showBack?: boolean;
}

export const LiteLayout: React.FC<LiteLayoutProps> = ({ title, children, showBack = true }) => {
  const location = useLocation();
  const isHome = location.pathname === '/lite' || location.pathname === '/lite/';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          {showBack && !isHome ? (
            <Link to="/lite" className="p-1 -ml-1" aria-label="Retour">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          ) : (
            <div className="flex items-center gap-1.5 text-primary">
              <Zap className="h-4 w-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">Lite</span>
            </div>
          )}
          <h1 className="text-base font-semibold truncate">{title || 'Wezon Lite'}</h1>
          <Link to="/" className="ml-auto text-xs text-muted-foreground underline">
            Version complète
          </Link>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-5">{children}</main>
    </div>
  );
};
