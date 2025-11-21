import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from 'lucide-react';

interface CalendlyIntegrationProps {
  calendlyUrl?: string;
  title?: string;
  description?: string;
}

export const CalendlyIntegration = ({ 
  calendlyUrl = "https://calendly.com/wezon-co/30min",
  title = "Schedule a Meeting",
  description = "Book a time slot that works for you"
}: CalendlyIntegrationProps) => {
  useEffect(() => {
    // Load Calendly widget script
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div 
          className="calendly-inline-widget min-h-[600px] w-full rounded-lg" 
          data-url={calendlyUrl}
          style={{ minWidth: '320px' }}
        />
      </CardContent>
    </Card>
  );
};
