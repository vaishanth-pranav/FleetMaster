import { useEffect, useState } from 'react';
import { Search, Filter, Check, X, Clock, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AdminLayout from '@/components/layouts/AdminLayout';
import { api } from '@/lib/api';
import type { Booking } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function BookingManagement() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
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

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusColors: Record<string, string> = {
    pending: 'bg-muted text-muted-foreground border-border',
    confirmed: 'bg-primary/10 text-primary border-primary/20',
    active: 'bg-accent/10 text-accent border-accent/20',
    completed: 'bg-muted text-muted-foreground border-border',
    cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  };

  const handleStatusChange = async (bookingId: string, newStatus: Booking['status']) => {
    try {
      const updated = await api.updateBookingStatus(bookingId, newStatus);
      setBookings(prev => prev.map(booking => (
        booking.id === bookingId ? { ...booking, status: updated.status } : booking
      )));
      setSelectedBooking(prev => {
        if (!prev || prev.id !== bookingId) {
          return prev;
        }
        return { ...prev, status: updated.status };
      });
      toast({
        title: 'Booking Updated',
        description: `Booking status changed to ${newStatus}`,
      });
    } catch {
      toast({
        title: 'Update Failed',
        description: 'Could not save booking status to the database.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Booking Management</h1>
          <p className="text-muted-foreground">Manage and track all vehicle bookings</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {['all', 'pending', 'confirmed', 'active', 'completed'].map((status) => {
            const count = status === 'all' 
              ? bookings.length 
              : bookings.filter(b => b.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`p-4 rounded-lg border transition-colors ${
                  statusFilter === status 
                    ? 'bg-primary/10 border-primary' 
                    : 'bg-card border-border hover:border-primary/50'
                }`}
              >
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-sm text-muted-foreground capitalize">{status}</p>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by customer, vehicle, or booking ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">#{booking.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{booking.customerName}</p>
                      <p className="text-sm text-muted-foreground">{booking.customerEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <img
                        src={booking.vehicleImage}
                        alt={booking.vehicleName}
                        className="w-12 h-8 object-cover rounded"
                      />
                      <span>{booking.vehicleName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{booking.pickupDate}</p>
                      <p className="text-muted-foreground">to {booking.returnDate}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">${booking.totalAmount}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[booking.status]}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {booking.status === 'pending' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-accent hover:text-accent"
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, 'active')}
                        >
                          Start Rental
                        </Button>
                      )}
                      {booking.status === 'active' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, 'completed')}
                        >
                          Complete
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Booking Details Dialog */}
        <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
              <DialogDescription>
                Booking #{selectedBooking?.id}
              </DialogDescription>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedBooking.vehicleImage}
                    alt={selectedBooking.vehicleName}
                    className="w-24 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <p className="font-semibold">{selectedBooking.vehicleName}</p>
                    <p className="text-sm text-muted-foreground">{selectedBooking.branchName}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Customer</p>
                    <p className="font-medium">{selectedBooking.customerName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedBooking.customerEmail}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pickup</p>
                    <p className="font-medium">{selectedBooking.pickupDate} at {selectedBooking.pickupTime}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Return</p>
                    <p className="font-medium">{selectedBooking.returnDate} at {selectedBooking.returnTime}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Duration</p>
                    <p className="font-medium">{selectedBooking.totalDays} days</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">With Driver</p>
                    <p className="font-medium">{selectedBooking.withDriver ? 'Yes' : 'No'}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Base Price</span>
                    <span>${selectedBooking.basePrice}</span>
                  </div>
                  {selectedBooking.driverFee > 0 && (
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Driver Fee</span>
                      <span>${selectedBooking.driverFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Insurance</span>
                    <span>${selectedBooking.insuranceFee}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t border-border">
                    <span>Total</span>
                    <span className="text-primary">${selectedBooking.totalAmount}</span>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
