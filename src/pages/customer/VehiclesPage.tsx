import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Car as CarIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import CustomerLayout from '@/components/layouts/CustomerLayout';
import VehicleCard from '@/components/VehicleCard';
import { api } from '@/lib/api';
import type { Branch, Vehicle, VehicleType } from '@/lib/types';

export default function VehiclesPage() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>(searchParams.get('type') || 'all');
  const [selectedBranch, setSelectedBranch] = useState<string>(searchParams.get('location') || 'all');
  const [selectedTransmission, setSelectedTransmission] = useState<string[]>([]);
  const [selectedFuelType, setSelectedFuelType] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number[]>([0, 200]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    let isActive = true;
    Promise.all([api.getVehicles(), api.getVehicleTypes(), api.getBranches()])
      .then(([vehiclesData, vehicleTypesData, branchesData]) => {
        if (!isActive) return;
        setVehicles(vehiclesData);
        setVehicleTypes(vehicleTypesData);
        setBranches(branchesData);
      })
      .catch(() => {
        if (!isActive) return;
        setVehicles([]);
        setVehicleTypes([]);
        setBranches([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const filteredVehicles = useMemo(() => {
    let result = [...vehicles];

    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(query) ||
        v.brand.toLowerCase().includes(query) ||
        v.model.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (selectedType && selectedType !== 'all') {
      result = result.filter(v => v.typeId === selectedType);
    }

    // Branch filter
    if (selectedBranch && selectedBranch !== 'all') {
      result = result.filter(v => v.branchId === selectedBranch);
    }

    // Transmission filter
    if (selectedTransmission.length > 0) {
      result = result.filter(v => selectedTransmission.includes(v.transmission));
    }

    // Fuel type filter
    if (selectedFuelType.length > 0) {
      result = result.filter(v => selectedFuelType.includes(v.fuelType));
    }

    // Price range filter
    result = result.filter(v => v.pricePerDay >= priceRange[0] && v.pricePerDay <= priceRange[1]);

    // Sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-high':
        result.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // Recommended - available first, then by rating
        result.sort((a, b) => {
          if (a.status === 'available' && b.status !== 'available') return -1;
          if (b.status === 'available' && a.status !== 'available') return 1;
          return b.rating - a.rating;
        });
    }

    return result;
  }, [vehicles, searchQuery, selectedType, selectedBranch, selectedTransmission, selectedFuelType, priceRange, sortBy]);

  const toggleTransmission = (transmission: string) => {
    setSelectedTransmission(prev =>
      prev.includes(transmission)
        ? prev.filter(t => t !== transmission)
        : [...prev, transmission]
    );
  };

  const toggleFuelType = (fuelType: string) => {
    setSelectedFuelType(prev =>
      prev.includes(fuelType)
        ? prev.filter(f => f !== fuelType)
        : [...prev, fuelType]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedBranch('all');
    setSelectedTransmission([]);
    setSelectedFuelType([]);
    setPriceRange([0, 200]);
    setSortBy('recommended');
  };

  const hasActiveFilters = searchQuery || selectedType !== 'all' || selectedBranch !== 'all' ||
    selectedTransmission.length > 0 || selectedFuelType.length > 0 ||
    priceRange[0] > 0 || priceRange[1] < 200;

  return (
    <CustomerLayout>
      <div className="page-container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="section-title mb-2">Browse Vehicles</h1>
          <p className="text-muted-foreground">Find the perfect car for your journey</p>
        </div>

        {/* Search and Sort Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search by name, brand, or model..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 input-field"
            />
          </div>

          <div className="flex gap-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recommended">Recommended</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden"
            >
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-background p-6 overflow-auto md:relative md:inset-auto md:bg-transparent md:p-0' : 'hidden'} md:block w-full md:w-64 shrink-0`}>
            <div className="flex items-center justify-between mb-6 md:hidden">
              <h2 className="text-lg font-semibold">Filters</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowFilters(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-6">
              {/* Vehicle Type */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Vehicle Type</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {vehicleTypes.map(type => (
                      <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Branch */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Pickup Location</Label>
                <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    {branches.map(branch => (
                      <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div>
                <Label className="text-sm font-medium mb-3 block">
                  Price Range: ${priceRange[0]} - ${priceRange[1]}/day
                </Label>
                <Slider
                  value={priceRange}
                  onValueChange={setPriceRange}
                  min={0}
                  max={200}
                  step={10}
                  className="mt-2"
                />
              </div>

              {/* Transmission */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Transmission</Label>
                <div className="space-y-2">
                  {['Automatic', 'Manual'].map(transmission => (
                    <div key={transmission} className="flex items-center gap-2">
                      <Checkbox
                        id={transmission}
                        checked={selectedTransmission.includes(transmission)}
                        onCheckedChange={() => toggleTransmission(transmission)}
                      />
                      <label htmlFor={transmission} className="text-sm">{transmission}</label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fuel Type */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Fuel Type</Label>
                <div className="space-y-2">
                  {['Petrol', 'Diesel', 'Electric', 'Hybrid'].map(fuelType => (
                    <div key={fuelType} className="flex items-center gap-2">
                      <Checkbox
                        id={fuelType}
                        checked={selectedFuelType.includes(fuelType)}
                        onCheckedChange={() => toggleFuelType(fuelType)}
                      />
                      <label htmlFor={fuelType} className="text-sm">{fuelType}</label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters} className="w-full">
                  Clear All Filters
                </Button>
              )}
            </div>

            {/* Mobile Apply Button */}
            <div className="mt-6 md:hidden">
              <Button className="w-full" onClick={() => setShowFilters(false)}>
                Show {filteredVehicles.length} Results
              </Button>
            </div>
          </aside>

          {/* Vehicle Grid */}
          <div className="flex-1">
            {/* Results Count */}
            <p className="text-sm text-muted-foreground mb-4">
              Showing {filteredVehicles.length} vehicles
            </p>

            {filteredVehicles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVehicles.map(vehicle => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <CarIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No vehicles found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters or search criteria
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
