import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Car as CarIcon, Clock, ChevronRight, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CustomerLayout from '@/components/layouts/CustomerLayout';
import { api } from '@/lib/api';
import type { Booking } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    let isActive = true;
    api.getBookings()
      .then(data => {
        if (!isActive) return;
        setBookings(data);
      })
      .catch(() => {
        if (!isActive) return;
        setBookings([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // Filter bookings for current user (using mock data)
  const userEmail = user?.email || 'sarah@email.com';
  const userBookings = bookings.filter(b => b.customerEmail === userEmail);

  const filteredBookings = activeTab === 'all' 
    ? userBookings 
    : userBookings.filter(b => b.status === activeTab);

  const statusColors: Record<string, string> = {
    pending: 'bg-muted text-muted-foreground',
    confirmed: 'bg-primary/10 text-primary',
    active: 'bg-accent/10 text-accent',
    completed: 'bg-muted text-muted-foreground',
    cancelled: 'bg-destructive/10 text-destructive',
  };

  const statusCounts = {
    all: userBookings.length,
    pending: userBookings.filter(b => b.status === 'pending').length,
    confirmed: userBookings.filter(b => b.status === 'confirmed').length,
    active: userBookings.filter(b => b.status === 'active').length,
    completed: userBookings.filter(b => b.status === 'completed').length,
  };

  return (
    <CustomerLayout>
      <div className="page-container py-8">
        <div className="mb-8">
          <h1 className="section-title mb-2">My Bookings</h1>
          <p className="text-muted-foreground">View and manage your vehicle reservations</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">
              All ({statusCounts.all})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({statusCounts.pending})
            </TabsTrigger>
            <TabsTrigger value="confirmed">
              Confirmed ({statusCounts.confirmed})
            </TabsTrigger>
            <TabsTrigger value="active">
              Active ({statusCounts.active})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({statusCounts.completed})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            {filteredBookings.length > 0 ? (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="p-4 md:p-6 rounded-2xl bg-card border border-border hover:shadow-lg transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Vehicle Image */}
                      <div className="w-full md:w-48 h-32 rounded-xl overflow-hidden shrink-0">
                        <img
                          src={booking.vehicleImage}
                          alt={booking.vehicleName}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Booking Details */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-lg font-semibold">{booking.vehicleName}</h3>
                            <p className="text-sm text-muted-foreground">
                              Booking #{booking.id}
                            </p>
                          </div>
                          <Badge className={statusColors[booking.status]}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>
                              {booking.pickupDate} - {booking.returnDate}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span>{booking.branchName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{booking.totalDays} days</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-border">
                          <div>
                            <span className="text-sm text-muted-foreground">Total: </span>
                            <span className="text-lg font-bold text-primary">
                              ${booking.totalAmount}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            {booking.status === 'completed' && (
                              <Button variant="outline" size="sm">
                                Write Review
                              </Button>
                            )}
                            {booking.status === 'pending' && (
                              <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive/10">
                                Cancel
                              </Button>
                            )}
                            <Button size="sm" asChild>
                              <Link to={`/booking-details/${booking.id}`}>
                                View Details
                                <ChevronRight className="w-4 h-4 ml-1" />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <CarIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No bookings found</h3>
                <p className="text-muted-foreground mb-4">
                  {activeTab === 'all' 
                    ? "You haven't made any bookings yet"
                    : `No ${activeTab} bookings`}
                </p>
                <Button asChild>
                  <Link to="/vehicles">Browse Vehicles</Link>
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </CustomerLayout>
  );
}
