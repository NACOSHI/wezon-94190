import React, { useRef } from 'react';
import { SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Header from "@/components/Header";
import { SmartFeaturesBar } from "@/components/home/SmartFeaturesBar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSwipeGesture } from "@/hooks/useSwipeGesture";

interface CompactLayoutProps {
  children: React.ReactNode;
}

const LayoutContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isMobile = useIsMobile();
  const mainRef = useRef<HTMLDivElement>(null);
  const { toggleSidebar, open } = useSidebar();

  // Swipe right to open sidebar, swipe left to close it (mobile only)
  useSwipeGesture(mainRef, {
    onSwipeRight: () => {
      if (isMobile && !open) {
        toggleSidebar();
      }
    },
    onSwipeLeft: () => {
      if (isMobile && open) {
        toggleSidebar();
      }
    },
    minSwipeDistance: 80,
  });

  return (
    <div className="min-h-[100dvh] flex w-full">
      <AppSidebar />
      
      <div ref={mainRef} className="flex-1 flex flex-col w-full min-w-0">
        {/* Header with sidebar trigger */}
        <header className="glass-effect border-b backdrop-blur-md sticky top-0 z-40 safe-top shrink-0">
          <div className="flex items-center h-14 px-4">
            <SidebarTrigger className="mr-2 shrink-0" />
            <div className="flex-1 min-w-0">
              <Header />
            </div>
          </div>
        </header>

        {/* Smart Features Bar */}
        <div className="shrink-0">
          <SmartFeaturesBar />
        </div>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden w-full">
          <div className="w-full max-w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export const CompactLayout: React.FC<CompactLayoutProps> = ({ children }) => {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <LayoutContent>{children}</LayoutContent>
    </SidebarProvider>
  );
};