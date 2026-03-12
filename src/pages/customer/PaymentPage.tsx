import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, CreditCard, Smartphone, Building2, Lock,
  Check, ChevronRight, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import CustomerLayout from '@/components/layouts/CustomerLayout';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface BookingState {
  vehicleId: string;
  vehicleName: string;
  vehicleImage: string;
  branchId: string;
  branchName: string;
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  returnTime: string;
  days: number;
  basePrice: number;
  driverFee: number;
  insuranceFee: number;
  totalAmount: number;
  withDriver: boolean;
  driverId?: string;
  driverName?: string;
}

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const bookingData = location.state as BookingState;

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!bookingData) {
    return (
      <CustomerLayout>
        <div className="page-container py-16 text-center">
          <h1 className="text-2xl font-bold mb-2">No Booking Data</h1>
          <p className="text-muted-foreground mb-4">Please start from the vehicle page</p>
          <Button asChild>
            <Link to="/vehicles">Browse Vehicles</Link>
          </Button>
        </div>
      </CustomerLayout>
    );
  }

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to complete your booking.',
        variant: 'destructive',
      });
      navigate('/login', { state: { from: '/payment' } });
      return;
    }

    if (paymentMethod === 'card') {
      if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
        toast({
          title: 'Missing Information',
          description: 'Please fill in all card details',
          variant: 'destructive',
        });
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (!upiId) {
        toast({
          title: 'Missing Information',
          description: 'Please enter your UPI ID',
          variant: 'destructive',
        });
        return;
      }
    }

    setIsProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const booking = await api.createBooking({
      vehicleId: bookingData.vehicleId,
      vehicleName: bookingData.vehicleName,
      vehicleImage: bookingData.vehicleImage,
      branchId: bookingData.branchId,
      branchName: bookingData.branchName,
      pickupDate: bookingData.pickupDate,
      returnDate: bookingData.returnDate,
      pickupTime: bookingData.pickupTime,
      returnTime: bookingData.returnTime,
      totalDays: bookingData.days,
      basePrice: bookingData.basePrice,
      driverFee: bookingData.driverFee,
      insuranceFee: bookingData.insuranceFee,
      totalAmount: bookingData.totalAmount,
      status: 'confirmed',
      withDriver: bookingData.withDriver,
      driverId: bookingData.driverId,
    });

    const methodMap: Record<string, 'Card' | 'UPI' | 'Net Banking'> = {
      card: 'Card',
      upi: 'UPI',
      netbanking: 'Net Banking',
    };

    await api.createPayment({
      bookingId: booking.id,
      amount: bookingData.totalAmount,
      method: methodMap[paymentMethod] || 'Card',
      status: 'completed',
    });

    setIsProcessing(false);

    toast({
      title: 'Payment Successful!',
      description: 'Your booking has been confirmed',
    });

    navigate('/my-bookings');
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : v;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  return (
    <CustomerLayout>
      <div className="page-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/vehicles" className="hover:text-primary">Vehicles</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">Payment</span>
        </div>

        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Payment Form */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Payment</h1>
              <p className="text-muted-foreground">Choose your payment method</p>
            </div>

            {/* Payment Methods */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-3">
                  {/* Card */}
                  <label
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="card" id="card" />
                    <CreditCard className="w-5 h-5" />
                    <div className="flex-1">
                      <p className="font-medium">Credit / Debit Card</p>
                      <p className="text-sm text-muted-foreground">Pay securely with your card</p>
                    </div>
                    <div className="flex gap-1">
                      <img src="https://img.icons8.com/color/48/visa.png" alt="Visa" className="h-6" />
                      <img src="https://img.icons8.com/color/48/mastercard.png" alt="Mastercard" className="h-6" />
                    </div>
                  </label>

                  {/* UPI */}
                  <label
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="upi" id="upi" />
                    <Smartphone className="w-5 h-5" />
                    <div className="flex-1">
                      <p className="font-medium">UPI</p>
                      <p className="text-sm text-muted-foreground">Pay using UPI apps</p>
                    </div>
                  </label>

                  {/* Net Banking */}
                  <label
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                      paymentMethod === 'netbanking' ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value="netbanking" id="netbanking" />
                    <Building2 className="w-5 h-5" />
                    <div className="flex-1">
                      <p className="font-medium">Net Banking</p>
                      <p className="text-sm text-muted-foreground">Pay from your bank account</p>
                    </div>
                  </label>
                </div>
              </RadioGroup>
            </div>

            {/* Payment Form */}
            <div className="p-6 rounded-2xl bg-card border border-border">
              {paymentMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <Label>Card Number</Label>
                    <Input
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      maxLength={19}
                      className="input-field mt-2"
                    />
                  </div>
                  <div>
                    <Label>Cardholder Name</Label>
                    <Input
                      placeholder="John Doe"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="input-field mt-2"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Expiry Date</Label>
                      <Input
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        maxLength={5}
                        className="input-field mt-2"
                      />
                    </div>
                    <div>
                      <Label>CVV</Label>
                      <Input
                        type="password"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        maxLength={4}
                        className="input-field mt-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div>
                  <Label>UPI ID</Label>
                  <Input
                    placeholder="yourname@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="input-field mt-2"
                  />
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>You'll be redirected to your bank's website to complete the payment</p>
                </div>
              )}
            </div>

            {/* Security Note */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="w-4 h-4" />
              <span>Your payment information is encrypted and secure</span>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl bg-card border border-border shadow-lg">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

              {/* Vehicle Info */}
              <div className="flex gap-4 pb-4 border-b border-border">
                <img
                  src={bookingData.vehicleImage}
                  alt={bookingData.vehicleName}
                  className="w-24 h-16 object-cover rounded-lg"
                />
                <div>
                  <p className="font-medium">{bookingData.vehicleName}</p>
                  <p className="text-sm text-muted-foreground">{bookingData.branchName}</p>
                </div>
              </div>

              {/* Dates */}
              <div className="py-4 border-b border-border">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Pickup</span>
                  <span>{bookingData.pickupDate} at {bookingData.pickupTime}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Return</span>
                  <span>{bookingData.returnDate} at {bookingData.returnTime}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="py-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Vehicle rental</span>
                  <span>${bookingData.basePrice}</span>
                </div>
                {bookingData.driverFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Driver ({bookingData.driverName})</span>
                    <span>${bookingData.driverFee}</span>
                  </div>
                )}
                {bookingData.insuranceFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Insurance</span>
                    <span>${bookingData.insuranceFee}</span>
                  </div>
                )}
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between py-4">
                <span className="font-semibold">Total</span>
                <span className="text-2xl font-bold text-primary">${bookingData.totalAmount}</span>
              </div>

              <Button
                className="btn-hero w-full"
                onClick={handlePayment}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5 mr-2" />
                    Pay ${bookingData.totalAmount}
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-3">
                By clicking Pay, you agree to our Terms of Service
              </p>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
