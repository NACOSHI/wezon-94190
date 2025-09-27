import React from 'react';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Header from "@/components/Header";
import { SmartFeaturesBar } from "@/components/home/SmartFeaturesBar";

interface CompactLayoutProps {
  children: React.ReactNode;
}

export const CompactLayout: React.FC<CompactLayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header with sidebar trigger */}
          <header className="glass-effect border-b backdrop-blur-md sticky top-0 z-40 safe-top">
            <div className="flex items-center h-14 px-4">
              <SidebarTrigger className="mr-4" />
              <div className="flex-1">
                <Header />
              </div>
            </div>
          </header>

          {/* Smart Features Bar */}
          <SmartFeaturesBar />
          
          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};