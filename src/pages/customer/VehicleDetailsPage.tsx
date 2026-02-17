import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Star, Users, Fuel, Settings2, MapPin, Shield,
  Check, Calendar, ChevronRight, Car as CarIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CustomerLayout from '@/components/layouts/CustomerLayout';
import { api } from '@/lib/api';
import type { Branch, Review, Vehicle } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [vehicleReviews, setVehicleReviews] = useState<Review[]>([]);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    if (!id) {
      setIsLoading(false);
      return () => undefined;
    }

    Promise.all([api.getVehicle(id), api.getReviews(), api.getBranches()])
      .then(([vehicleData, reviewsData, branchesData]) => {
        if (!isActive) return;
        setVehicle(vehicleData);
        setVehicleReviews(reviewsData.filter(review => review.vehicleId === id));
        setBranch(branchesData.find(item => item.id === vehicleData.branchId) || null);
      })
      .catch(() => {
        if (!isActive) return;
        setVehicle(null);
        setVehicleReviews([]);
        setBranch(null);
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <CustomerLayout>
        <div className="page-container py-16 text-center">
          <p className="text-muted-foreground">Loading vehicle details...</p>
        </div>
      </CustomerLayout>
    );
  }

  if (!vehicle) {
    return (
      <CustomerLayout>
        <div className="page-container py-16 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <CarIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Vehicle Not Found</h1>
          <p className="text-muted-foreground mb-4">The vehicle you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/vehicles">Browse Vehicles</Link>
          </Button>
        </div>
      </CustomerLayout>
    );
  }

  // Mock additional images
  const images = [
    vehicle.image,
    'https://images.unsplash.com/photo-1489824904134-891ab64532f1?w=800',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800',
  ];

  const handleBookNow = () => {
    if (isAuthenticated) {
      navigate(`/booking/${vehicle.id}`);
    } else {
      navigate('/login', { state: { from: `/vehicles/${vehicle.id}` } });
    }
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
          <span className="text-foreground">{vehicle.name}</span>
        </div>

        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main Image */}
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden">
              <img
                src={images[selectedImage]}
                alt={vehicle.name}
                className="w-full h-full object-cover"
              />
              {vehicle.status !== 'available' && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                  <Badge variant="secondary" className="text-lg py-2 px-4">
                    {vehicle.status === 'rented' ? 'Currently Rented' : 'Under Maintenance'}
                  </Badge>
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="mt-8">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({vehicleReviews.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="prose max-w-none">
                  <h3 className="text-lg font-semibold mb-4">About this vehicle</h3>
                  <p className="text-muted-foreground">
                    The {vehicle.year} {vehicle.brand} {vehicle.model} offers a perfect blend of comfort,
                    performance, and style. This {vehicle.type.toLowerCase()} is ideal for both city driving
                    and longer trips, featuring modern amenities and excellent fuel efficiency.
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <div className="p-4 rounded-xl bg-muted/50">
                      <p className="text-sm text-muted-foreground">Year</p>
                      <p className="font-semibold">{vehicle.year}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-muted/50">
                      <p className="text-sm text-muted-foreground">Mileage</p>
                      <p className="font-semibold">{vehicle.mileage.toLocaleString()} mi</p>
                    </div>
                    <div className="p-4 rounded-xl bg-muted/50">
                      <p className="text-sm text-muted-foreground">Registration</p>
                      <p className="font-semibold">{vehicle.registrationNumber}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-muted/50">
                      <p className="text-sm text-muted-foreground">Reviews</p>
                      <p className="font-semibold">{vehicle.reviewCount}</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="features" className="mt-6">
                <h3 className="text-lg font-semibold mb-4">Features & Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {vehicle.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Check className="w-4 h-4 text-accent" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <h3 className="text-lg font-semibold mb-4">Customer Reviews</h3>
                {vehicleReviews.length > 0 ? (
                  <div className="space-y-4">
                    {vehicleReviews.map(review => (
                      <div key={review.id} className="p-4 rounded-xl border border-border">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="font-semibold text-primary">
                              {review.customerName.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">{review.customerName}</p>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${i < review.rating ? 'text-foreground fill-foreground' : 'text-muted'}`}
                                />
                              ))}
                            </div>
                          </div>
                          <span className="ml-auto text-sm text-muted-foreground">
                            {review.createdAt}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No reviews yet for this vehicle.</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Booking Card */}
              <div className="p-6 rounded-2xl bg-card border border-border shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold">{vehicle.name}</h2>
                    <p className="text-muted-foreground">{vehicle.brand} • {vehicle.year}</p>
                  </div>
                  <Badge className={vehicle.status === 'available' ? 'badge-available' : 'badge-rented'}>
                    {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
                  </Badge>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-foreground fill-foreground" />
                    <span className="font-semibold">{vehicle.rating}</span>
                  </div>
                  <span className="text-muted-foreground">({vehicle.reviewCount} reviews)</span>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="flex flex-col items-center p-3 rounded-lg bg-muted/50">
                    <Users className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="text-sm font-medium">{vehicle.seats} Seats</span>
                  </div>
                  <div className="flex flex-col items-center p-3 rounded-lg bg-muted/50">
                    <Settings2 className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="text-sm font-medium">{vehicle.transmission}</span>
                  </div>
                  <div className="flex flex-col items-center p-3 rounded-lg bg-muted/50">
                    <Fuel className="w-5 h-5 text-muted-foreground mb-1" />
                    <span className="text-sm font-medium">{vehicle.fuelType}</span>
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-3xl font-bold text-primary">${vehicle.pricePerDay}</span>
                  <span className="text-muted-foreground">/ day</span>
                </div>

                {/* Book Button */}
                <Button
                  className="btn-hero w-full"
                  disabled={vehicle.status !== 'available'}
                  onClick={handleBookNow}
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  {vehicle.status === 'available' ? 'Book Now' : 'Not Available'}
                </Button>

                {!isAuthenticated && vehicle.status === 'available' && (
                  <p className="text-sm text-muted-foreground text-center mt-3">
                    You'll need to sign in to complete booking
                  </p>
                )}
              </div>

              {/* Location Card */}
              {branch && (
                <div className="p-4 rounded-xl bg-card border border-border">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium">{branch.name}</p>
                      <p className="text-sm text-muted-foreground">{branch.address}</p>
                      <p className="text-sm text-muted-foreground">{branch.city}, {branch.state}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Insurance Card */}
              <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center text-accent">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">Insurance Included</p>
                    <p className="text-sm text-muted-foreground">
                      Basic coverage included. Upgrade to comprehensive at checkout.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
