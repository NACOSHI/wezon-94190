import { MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export const StickyMapPanel = () => {
  return (
    <div className="hidden xl:block xl:sticky xl:top-20 h-[calc(100vh-6rem)]">
      <Card className="h-full">
        <CardContent className="flex flex-col items-center justify-center h-full p-6">
          <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Interactive Map</h3>
          <p className="text-sm text-muted-foreground text-center">
            Map integration coming soon. Properties will be displayed here with interactive markers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
