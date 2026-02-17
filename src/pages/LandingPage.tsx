import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, ChevronRight, Car, Shield, Clock, Star, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import CustomerLayout from '@/components/layouts/CustomerLayout';
import VehicleCard from '@/components/VehicleCard';
import { api } from '@/lib/api';
import type { Branch, Review, Vehicle, VehicleType } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function LandingPage() {
  const navigate = useNavigate();
  const [pickupLocation, setPickupLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    let isActive = true;
    Promise.all([
      api.getVehicles(),
      api.getBranches(),
      api.getVehicleTypes(),
      api.getReviews(),
    ])
      .then(([vehiclesData, branchesData, vehicleTypesData, reviewsData]) => {
        if (!isActive) return;
        setVehicles(vehiclesData);
        setBranches(branchesData);
        setVehicleTypes(vehicleTypesData);
        setReviews(reviewsData);
      })
      .catch(() => {
        if (!isActive) return;
        setVehicles([]);
        setBranches([]);
        setVehicleTypes([]);
        setReviews([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const featuredVehicles = vehicles.filter(v => v.status === 'available').slice(0, 4);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (pickupLocation) params.set('location', pickupLocation);
    if (pickupDate) params.set('pickup', pickupDate);
    if (returnDate) params.set('return', returnDate);
    navigate(`/vehicles?${params.toString()}`);
  };

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-background to-muted/30 py-16 lg:py-24">
        <div className="page-container">
          <div className="max-w-3xl mx-auto text-center mb-10 animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Find Your Perfect
              <span className="text-primary"> Ride</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover premium vehicles at unbeatable prices. Book in minutes, drive in style.
            </p>
          </div>

          {/* Search Card */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-card rounded-2xl shadow-lg border border-border p-6 animate-slide-up">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Location */}
                <div className="md:col-span-1">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Pickup Location
                  </label>
                  <Select value={pickupLocation} onValueChange={setPickupLocation}>
                    <SelectTrigger className="input-field">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map(branch => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Pickup Date */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Pickup Date
                  </label>
                  <Input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Return Date */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Return Date
                  </label>
                  <Input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="input-field"
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Search Button */}
                <div className="flex items-end">
                  <Button className="btn-hero w-full" onClick={handleSearch}>
                    <Search className="w-5 h-5 mr-2" />
                    Search
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="max-w-4xl mx-auto mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Vehicles', value: '500+' },
              { label: 'Happy Customers', value: '10K+' },
              { label: 'Cities', value: '25+' },
              { label: 'Years Experience', value: '15+' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-card">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-4">Why Choose FleetMaster?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We provide the best car rental experience with premium vehicles and exceptional service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Car className="w-8 h-8" />,
                title: 'Wide Selection',
                description: 'Choose from economy to luxury vehicles. We have the perfect car for every need and budget.',
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: 'Fully Insured',
                description: 'All our vehicles come with comprehensive insurance coverage for your peace of mind.',
              },
              {
                icon: <Clock className="w-8 h-8" />,
                title: '24/7 Support',
                description: 'Our dedicated support team is available around the clock to assist you.',
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="text-center p-6 rounded-2xl bg-background border border-border hover:shadow-lg transition-shadow"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vehicle Categories */}
      <section className="py-16">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Browse by Category</h2>
              <p className="text-muted-foreground mt-2">Find the perfect vehicle type for your journey</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {vehicleTypes.map((type) => (
              <Link
                key={type.id}
                to={`/vehicles?type=${type.id}`}
                className="group p-4 rounded-xl bg-card border border-border hover:border-primary hover:shadow-lg transition-all text-center"
              >
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Car className="w-6 h-6" />
                </div>
                <h3 className="font-medium text-foreground">{type.name}</h3>
                <p className="text-sm text-muted-foreground">From ${type.pricePerDay}/day</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Vehicles */}
      <section className="py-16 bg-muted/30">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Featured Vehicles</h2>
              <p className="text-muted-foreground mt-2">Our most popular rental choices</p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/vehicles">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-card">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-4">What Our Customers Say</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Don't just take our word for it - hear from our satisfied customers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="p-6 rounded-2xl bg-background border border-border"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? 'text-foreground fill-foreground' : 'text-muted'}`}
                    />
                  ))}
                </div>
                <p className="text-foreground mb-4">"{review.comment}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{review.customerName}</p>
                    <p className="text-sm text-muted-foreground">{review.vehicleName}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="page-container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Hit the Road?
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Book your perfect vehicle today and enjoy the freedom of the open road.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link to="/vehicles">Browse Vehicles</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
              <Link to="/register">Create Account</Link>
            </Button>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
