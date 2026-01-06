import { MapPin, Map } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export const StickyMapPanel = () => {
  // Mobile version - floating button that opens sheet
  const MobileMapButton = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button 
          className="fixed bottom-20 right-4 z-40 xl:hidden shadow-lg rounded-full h-14 w-14 p-0"
          size="icon"
        >
          <Map className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[70vh] rounded-t-3xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Carte Interactive
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col items-center justify-center h-full p-6">
          <MapPin className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Carte Interactive</h3>
          <p className="text-sm text-muted-foreground text-center">
            La carte interactive arrive bientôt. Les propriétés seront affichées ici avec des marqueurs interactifs.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );

  // Desktop version - sticky sidebar
  const DesktopMapPanel = () => (
    <div className="hidden xl:block xl:sticky xl:top-20 h-[calc(100vh-6rem)]">
      <Card className="h-full">
        <CardContent className="flex flex-col items-center justify-center h-full p-6">
          <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Carte Interactive</h3>
          <p className="text-sm text-muted-foreground text-center">
            La carte interactive arrive bientôt. Les propriétés seront affichées ici avec des marqueurs interactifs.
          </p>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <>
      <MobileMapButton />
      <DesktopMapPanel />
    </>
  );
};
