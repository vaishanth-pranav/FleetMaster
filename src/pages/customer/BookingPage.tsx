import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, Clock, Shield, UserPlus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CustomerLayout from '@/components/layouts/CustomerLayout';
import { api } from '@/lib/api';
import type { Branch, Driver, Vehicle } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function BookingPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    Promise.all([api.getVehicles(), api.getBranches(), api.getDrivers()])
      .then(([vehiclesData, branchesData, driversData]) => {
        if (!isActive) return;
        setVehicles(vehiclesData);
        setBranches(branchesData);
        setDrivers(driversData);
      })
      .catch(() => {
        if (!isActive) return;
        setVehicles([]);
        setBranches([]);
        setDrivers([]);
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const vehicle = useMemo(() => vehicles.find(v => v.id === vehicleId), [vehicleId, vehicles]);
  const availableDrivers = useMemo(() => drivers.filter(d => d.status === 'available'), [drivers]);

  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [returnTime, setReturnTime] = useState('10:00');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [withDriver, setWithDriver] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState('');
  const [addInsurance, setAddInsurance] = useState(true);

  useEffect(() => {
    if (vehicle?.branchId) {
      setSelectedBranch(vehicle.branchId);
    }
  }, [vehicle]);

  const branch = useMemo(
    () => branches.find(b => b.id === selectedBranch) || null,
    [branches, selectedBranch]
  );

  if (isLoading) {
    return (
      <CustomerLayout>
        <div className="page-container py-16 text-center">
          <p className="text-muted-foreground">Loading booking details...</p>
        </div>
      </CustomerLayout>
    );
  }

  if (!vehicle) {
    return (
      <CustomerLayout>
        <div className="page-container py-16 text-center">
          <h1 className="text-2xl font-bold mb-2">Vehicle Not Found</h1>
          <Button asChild>
            <Link to="/vehicles">Browse Vehicles</Link>
          </Button>
        </div>
      </CustomerLayout>
    );
  }

  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 0;
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const diff = Math.ceil((returnD.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const days = calculateDays();
  const basePrice = days * vehicle.pricePerDay;
  const driverFee = withDriver && selectedDriver ? days * (availableDrivers.find(d => d.id === selectedDriver)?.pricePerDay || 50) : 0;
  const insuranceFee = addInsurance ? days * 20 : 0;
  const totalAmount = basePrice + driverFee + insuranceFee;

  const handleProceedToPayment = () => {
    if (!pickupDate || !returnDate) {
      toast({
        title: 'Missing Information',
        description: 'Please select pickup and return dates',
        variant: 'destructive',
      });
      return;
    }

    if (days <= 0) {
      toast({
        title: 'Invalid Dates',
        description: 'Return date must be after pickup date',
        variant: 'destructive',
      });
      return;
    }

    if (withDriver && !selectedDriver) {
      toast({
        title: 'Driver Required',
        description: 'Please select a driver or disable the driver option',
        variant: 'destructive',
      });
      return;
    }

    // Navigate to payment with booking details
    navigate('/payment', {
      state: {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        vehicleImage: vehicle.image,
        branchId: selectedBranch,
        branchName: branches.find(b => b.id === selectedBranch)?.name,
        pickupDate,
        returnDate,
        pickupTime,
        returnTime,
        days,
        basePrice,
        driverFee,
        insuranceFee,
        totalAmount,
        withDriver,
        driverId: selectedDriver,
        driverName: availableDrivers.find(d => d.id === selectedDriver)?.name,
      },
    });
  };

  const timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i.toString().padStart(2, '0');
    return `${hour}:00`;
  });

  return (
    <CustomerLayout>
      <div className="page-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/vehicles" className="hover:text-primary">Vehicles</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to={`/vehicles/${vehicle.id}`} className="hover:text-primary">{vehicle.name}</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Book</span>
        </div>

        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Booking Form */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Complete Your Booking</h1>
              <p className="text-muted-foreground">Fill in the details to reserve your vehicle</p>
            </div>

            {/* Dates & Times */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Rental Period
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Pickup Date</Label>
                  <Input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field mt-2"
                  />
                </div>
                <div>
                  <Label>Pickup Time</Label>
                  <Select value={pickupTime} onValueChange={setPickupTime}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Return Date</Label>
                  <Input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                    className="input-field mt-2"
                  />
                </div>
                <div>
                  <Label>Return Time</Label>
                  <Select value={returnTime} onValueChange={setReturnTime}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Pickup Location
              </h2>

              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="Select pickup location" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map(b => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name} - {b.city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {branch && (
                <div className="mt-3 p-3 rounded-lg bg-muted/50 text-sm">
                  <p className="font-medium">{branch.address}</p>
                  <p className="text-muted-foreground">{branch.openingHours}</p>
                </div>
              )}
            </div>

            {/* Add-ons */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Add-ons
              </h2>

              <div className="space-y-4">
                {/* Driver Option */}
                <div className="flex items-start justify-between p-4 rounded-lg border border-border">
                  <div className="flex items-start gap-3">
                    <UserPlus className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Add a Driver</p>
                      <p className="text-sm text-muted-foreground">
                        Professional driver for your trip
                      </p>
                    </div>
                  </div>
                  <Switch checked={withDriver} onCheckedChange={setWithDriver} />
                </div>

                {withDriver && (
                  <div className="ml-8">
                    <Label>Select Driver</Label>
                    <Select value={selectedDriver} onValueChange={setSelectedDriver}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Choose a driver" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDrivers.map(driver => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.name} - ${driver.pricePerDay}/day (★ {driver.rating})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Insurance Option */}
                <div className="flex items-start justify-between p-4 rounded-lg border border-border">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Comprehensive Insurance</p>
                      <p className="text-sm text-muted-foreground">
                        Full coverage for peace of mind ($20/day)
                      </p>
                    </div>
                  </div>
                  <Switch checked={addInsurance} onCheckedChange={setAddInsurance} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl bg-card border border-border shadow-lg">
              <h2 className="text-lg font-semibold mb-4">Booking Summary</h2>

              {/* Vehicle Info */}
              <div className="flex gap-4 pb-4 border-b border-border">
                <img
                  src={vehicle.image}
                  alt={vehicle.name}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div>
                  <p className="font-medium">{vehicle.name}</p>
                  <p className="text-sm text-muted-foreground">{vehicle.brand} • {vehicle.year}</p>
                </div>
              </div>

              {/* Date Summary */}
              {days > 0 && (
                <div className="py-4 border-b border-border">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{days} day{days > 1 ? 's' : ''} rental</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {pickupDate} to {returnDate}
                  </p>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="py-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Vehicle ({days} days × ${vehicle.pricePerDay})
                  </span>
                  <span>${basePrice}</span>
                </div>
                {driverFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Driver fee</span>
                    <span>${driverFee}</span>
                  </div>
                )}
                {insuranceFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Insurance</span>
                    <span>${insuranceFee}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between py-4">
                <span className="font-semibold">Total</span>
                <span className="text-2xl font-bold text-primary">${totalAmount}</span>
              </div>

              <Button
                className="btn-hero w-full"
                onClick={handleProceedToPayment}
                disabled={days <= 0}
              >
                Proceed to Payment
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-3">
                You won't be charged until you confirm
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
