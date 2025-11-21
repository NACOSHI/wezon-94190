import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, CreditCard, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { CleaningServices } from './CleaningServices';
import { RatingSystem } from './RatingSystem';
import { CalendlyIntegration } from './CalendlyIntegration';

interface Booking {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyAddress: string;
  city: string;
  hostId: string;
  guestId: string;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  guests: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  fees: {
    cleaning: number;
    service: number;
    taxes: number;
  };
  autoCleaningTriggered?: boolean;
  cleaningServiceId?: string;
}

interface BookingIntegrationProps {
  userId: string;
  userRole: 'host' | 'guest';
  bookings?: Booking[];
}

const BIG_CITIES = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
  'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
  'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
  'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville',
  'Detroit', 'Oklahoma City', 'Portland', 'Las Vegas', 'Memphis', 'Louisville',
  'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Mesa',
  
  // International big cities
  'London', 'Paris', 'Tokyo', 'Dubai', 'Singapore', 'Hong Kong', 'Sydney',
  'Toronto', 'Vancouver', 'Berlin', 'Madrid', 'Rome', 'Amsterdam', 'Barcelona',
  'Vienna', 'Prague', 'Zurich', 'Munich', 'Stockholm', 'Copenhagen',
  
  // African cities
  'Lagos', 'Cairo', 'Kinshasa', 'Casablanca', 'Accra', 'Nairobi', 'Addis Ababa',
  'Abidjan', 'Dakar', 'Douala', 'Yaoundé', 'Lomé', 'Cotonou', 'Ouagadougou'
];

export const BookingIntegration: React.FC<BookingIntegrationProps> = ({
  userId,
  userRole,
  bookings = []
}) => {
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showCleaningServices, setShowCleaningServices] = useState(false);
  const [showRatingSystem, setShowRatingSystem] = useState(false);
  const [completedBookings, setCompletedBookings] = useState<Booking[]>([]);

  useEffect(() => {
    loadUserBookings();
    checkForCompletedBookings();
  }, [userId, userRole]);

  useEffect(() => {
    // Monitor for bookings that have ended to trigger cleaning services
    const checkBookingStatus = setInterval(() => {
      checkForCompletedBookings();
    }, 60000); // Check every minute

    return () => clearInterval(checkBookingStatus);
  }, [userBookings]);

  const isBigCity = (city: string): boolean => {
    return BIG_CITIES.some(bigCity => 
      city.toLowerCase().includes(bigCity.toLowerCase()) ||
      bigCity.toLowerCase().includes(city.toLowerCase())
    );
  };

  const loadUserBookings = async () => {
    // In a real app, this would fetch from your backend
    const mockBookings: Booking[] = [
      {
        id: 'booking_001',
        propertyId: 'prop_001',
        propertyName: 'Downtown Luxury Apartment',
        propertyAddress: '123 Main St, New York, NY 10001',
        city: 'New York',
        hostId: userRole === 'host' ? userId : 'host_001',
        guestId: userRole === 'guest' ? userId : 'guest_001',
        checkInDate: '2025-09-20',
        checkOutDate: '2025-09-25',
        totalAmount: 1200,
        guests: 2,
        status: 'completed',
        paymentStatus: 'paid',
        fees: {
          cleaning: 150,
          service: 50,
          taxes: 80
        },
        autoCleaningTriggered: false
      },
      {
        id: 'booking_002',
        propertyId: 'prop_002',
        propertyName: 'Cozy Studio in Paris',
        propertyAddress: '45 Rue de Rivoli, 75001 Paris, France',
        city: 'Paris',
        hostId: userRole === 'host' ? userId : 'host_002',
        guestId: userRole === 'guest' ? userId : 'guest_002',
        checkInDate: '2025-10-01',
        checkOutDate: '2025-10-05',
        totalAmount: 800,
        guests: 1,
        status: 'active',
        paymentStatus: 'paid',
        fees: {
          cleaning: 120,
          service: 40,
          taxes: 60
        }
      },
      {
        id: 'booking_003',
        propertyId: 'prop_003',
        propertyName: 'Beach House',
        propertyAddress: '789 Ocean Drive, Small Town, CA 90210',
        city: 'Small Town',
        hostId: userRole === 'host' ? userId : 'host_003',
        guestId: userRole === 'guest' ? userId : 'guest_003',
        checkInDate: '2025-09-28',
        checkOutDate: '2025-10-02',
        totalAmount: 600,
        guests: 4,
        status: 'confirmed',
        paymentStatus: 'paid',
        fees: {
          cleaning: 80,
          service: 30,
          taxes: 45
        }
      }
    ];

    const filteredBookings = mockBookings.filter(booking => 
      userRole === 'host' ? booking.hostId === userId : booking.guestId === userId
    );

    setUserBookings(filteredBookings);
  };

  const checkForCompletedBookings = async () => {
    const today = new Date();
    const recentlyCompleted = userBookings.filter(booking => {
      const checkOutDate = new Date(booking.checkOutDate);
      const timeDiff = today.getTime() - checkOutDate.getTime();
      const daysDiff = timeDiff / (1000 * 3600 * 24);
      
      return (
        booking.status === 'completed' &&
        daysDiff >= 0 && daysDiff <= 1 && // Within 1 day of checkout
        !booking.autoCleaningTriggered &&
        userRole === 'host' &&
        isBigCity(booking.city)
      );
    });

    if (recentlyCompleted.length > 0) {
      setCompletedBookings(recentlyCompleted);
      
      // Trigger automatic cleaning service for each completed booking in big cities
      recentlyCompleted.forEach(booking => {
        triggerAutomaticCleaning(booking);
      });
    }
  };

  const triggerAutomaticCleaning = async (booking: Booking) => {
    if (booking.autoCleaningTriggered) return;

    // Calculate cleaning fee (guest pays)
    const cleaningFee = calculateCleaningFee(booking.city, booking.propertyAddress);
    
    // Update booking to mark cleaning as triggered
    const updatedBookings = userBookings.map(b => 
      b.id === booking.id 
        ? { ...b, autoCleaningTriggered: true, fees: { ...b.fees, cleaning: cleaningFee } }
        : b
    );
    setUserBookings(updatedBookings);

    // Show notification to host
    toast.success(
      `🧽 Automatic cleaning service scheduled for ${booking.propertyName} in ${booking.city}. Professional cleaning will be arranged and paid by the guest ($${cleaningFee}).`,
      { 
        duration: 8000,
        action: {
          label: 'View Details',
          onClick: () => {
            setSelectedBooking(booking);
            setShowCleaningServices(true);
          }
        }
      }
    );

    // Process payment from guest
    await processCleaningPayment(booking.guestId, cleaningFee, booking.id);

    // Notify guest about the cleaning service
    await notifyGuestAboutCleaning(booking);
  };

  const calculateCleaningFee = (city: string, address: string): number => {
    const baseFee = 100;
    const bigCityMultiplier = isBigCity(city) ? 1.8 : 1.2;
    
    // Additional factors could include property size, luxury level, etc.
    return Math.round(baseFee * bigCityMultiplier);
  };

  const processCleaningPayment = async (guestId: string, amount: number, bookingId: string) => {
    // In a real app, this would integrate with your payment system
    console.log(`Processing cleaning payment: Guest ${guestId} pays $${amount} for booking ${bookingId}`);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      transactionId: `clean_pay_${Date.now()}`,
      amount
    };
  };

  const notifyGuestAboutCleaning = async (booking: Booking) => {
    // In a real app, this would send notifications via email, SMS, or push notifications
    console.log(`Notifying guest ${booking.guestId} about automatic cleaning service for booking ${booking.id}`);
  };

  const completeBooking = async (bookingId: string) => {
    const updatedBookings = userBookings.map(booking =>
      booking.id === bookingId
        ? { ...booking, status: 'completed' as const }
        : booking
    );
    setUserBookings(updatedBookings);
    
    // Trigger the completed booking check
    setTimeout(() => checkForCompletedBookings(), 1000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderBookingCard = (booking: Booking) => (
    <Card key={booking.id} className={`${booking.autoCleaningTriggered ? 'border-l-4 border-l-blue-500' : ''}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            {booking.propertyName}
          </CardTitle>
          <div className="flex gap-2">
            <Badge className={getStatusColor(booking.status)}>
              {booking.status.toUpperCase()}
            </Badge>
            {isBigCity(booking.city) && (
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                Big City
              </Badge>
            )}
          </div>
        </div>
        <CardDescription>
          {booking.propertyAddress}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">
              {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="text-sm">{booking.guests} guests</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span className="text-sm">${booking.totalAmount}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span className="text-sm">Payment: {booking.paymentStatus}</span>
          </div>
        </div>

        {booking.autoCleaningTriggered && (
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
            <CheckCircle className="h-5 w-5 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-blue-800">
                Automatic cleaning service scheduled
              </p>
              <p className="text-xs text-blue-600">
                Professional cleaning arranged • Guest pays ${booking.fees.cleaning}
              </p>
            </div>
          </div>
        )}

        {isBigCity(booking.city) && booking.status === 'active' && (
          <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="text-sm font-medium text-yellow-800">
                Big city booking - Cleaning service will be auto-scheduled
              </p>
              <p className="text-xs text-yellow-600">
                Professional cleaning will be automatically arranged after checkout
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {booking.status === 'completed' && (
            <Button
              onClick={() => {
                setSelectedBooking(booking);
                setShowRatingSystem(true);
              }}
              variant="outline"
              size="sm"
            >
              Rate Experience
            </Button>
          )}
          
          {booking.autoCleaningTriggered && (
            <Button
              onClick={() => {
                setSelectedBooking(booking);
                setShowCleaningServices(true);
              }}
              variant="outline"
              size="sm"
            >
              View Cleaning Service
            </Button>
          )}

          {booking.status === 'active' && userRole === 'host' && (
            <Button
              onClick={() => completeBooking(booking.id)}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              Mark Completed
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (showCleaningServices && selectedBooking) {
    return (
      <div>
        <Button
          onClick={() => setShowCleaningServices(false)}
          variant="outline"
          className="mb-4"
        >
          ← Back to Bookings
        </Button>
        <CleaningServices
          userRole={userRole}
          userId={userId}
          bookingData={{
            bookingId: selectedBooking.id,
            checkoutDate: selectedBooking.checkOutDate,
            propertyAddress: selectedBooking.propertyAddress,
            city: selectedBooking.city,
            guestId: selectedBooking.guestId
          }}
        />
      </div>
    );
  }

  if (showRatingSystem && selectedBooking) {
    return (
      <div>
        <Button
          onClick={() => setShowRatingSystem(false)}
          variant="outline"
          className="mb-4"
        >
          ← Back to Bookings
        </Button>
        <RatingSystem
          view="give-rating"
          userId={userId}
          serviceData={{
            serviceId: selectedBooking.propertyId,
            serviceName: selectedBooking.propertyName,
            serviceType: 'host',
            bookingId: selectedBooking.id
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {userRole === 'host' ? 'Host Dashboard' : 'My Bookings'}
          </h1>
          <p className="text-gray-600">
            {userRole === 'host' 
              ? 'Manage your properties and bookings with automatic cleaning services'
              : 'View your travel bookings and experiences'
            }
          </p>
        </div>
        <Badge variant="secondary" className={`${userRole === 'host' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
          {userRole === 'host' ? 'Host' : 'Guest'}
        </Badge>
      </div>

      {userRole === 'host' && completedBookings.length > 0 && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <AlertCircle className="h-5 w-5" />
              Automatic Cleaning Services Triggered
            </CardTitle>
            <CardDescription>
              Professional cleaning has been automatically scheduled for your big city properties
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {completedBookings.map(booking => (
                <div key={booking.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <p className="font-medium">{booking.propertyName}</p>
                    <p className="text-sm text-gray-600">{booking.city}</p>
                  </div>
                  <Button
                    onClick={() => {
                      setSelectedBooking(booking);
                      setShowCleaningServices(true);
                    }}
                    size="sm"
                  >
                    Manage Cleaning
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {userRole === 'host' && (
        <div className="mb-6">
          <CalendlyIntegration 
            title="Schedule Property Viewings"
            description="Allow guests to schedule property viewings and consultations directly with you."
          />
        </div>
      )}

      <div className="grid gap-6">
        {userBookings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-500">No bookings found.</p>
            </CardContent>
          </Card>
        ) : (
          userBookings.map(renderBookingCard)
        )}
      </div>
    </div>
  );
};

export default BookingIntegration;