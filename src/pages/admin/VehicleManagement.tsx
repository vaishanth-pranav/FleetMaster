import { useEffect, useState } from 'react';
import { Plus, Search, MoreVertical, Edit2, Trash2, Eye, Car as CarIcon } from 'lucide-react';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import AdminLayout from '@/components/layouts/AdminLayout';
import { api } from '@/lib/api';
import type { Branch, Vehicle, VehicleType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function VehicleManagement() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    typeId: '',
    branchId: '',
    pricePerDay: 0,
    pricePerHour: 0,
    registrationNumber: '',
    transmission: 'Automatic' as const,
    fuelType: 'Petrol' as const,
    seats: 5,
    image: '',
    mileage: 0,
    features: [] as string[],
  });

  useEffect(() => {
    let isActive = true;
    Promise.all([api.getVehicles(), api.getVehicleTypes(), api.getBranches()])
      .then(([vehiclesData, typesData, branchesData]) => {
        if (!isActive) return;
        setVehicles(vehiclesData);
        setVehicleTypes(typesData);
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

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = vehicle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vehicle.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    const matchesType = typeFilter === 'all' || vehicle.typeId === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const statusColors: Record<string, string> = {
    available: 'badge-available',
    rented: 'badge-rented',
    maintenance: 'badge-maintenance',
  };

  const handleStatusChange = async (vehicleId: string, newStatus: string) => {
    try {
      const updated = await api.updateVehicleStatus(vehicleId, newStatus);
      setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, status: updated.status } : v));
      toast({
        title: 'Status Updated',
        description: `Vehicle status changed to ${newStatus}`,
      });
    } catch {
      toast({
        title: 'Update Failed',
        description: 'Could not save status change to the database.',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      brand: '',
      model: '',
      year: new Date().getFullYear(),
      typeId: '',
      branchId: '',
      pricePerDay: 0,
      pricePerHour: 0,
      registrationNumber: '',
      transmission: 'Automatic',
      fuelType: 'Petrol',
      seats: 5,
      image: '',
      mileage: 0,
      features: [],
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.brand || !formData.typeId || !formData.branchId) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedType = vehicleTypes.find(t => t.id === formData.typeId);
      const selectedBranch = branches.find(b => b.id === formData.branchId);
      
      const newVehicle = await api.createVehicle({
        ...formData,
        type: selectedType?.name || '',
        branchName: selectedBranch?.name || '',
        status: 'available',
        rating: 0,
        reviewCount: 0,
      });
      
      setVehicles(prev => [...prev, newVehicle]);
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: 'Vehicle Added',
        description: 'New vehicle has been added successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to add vehicle',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Vehicle Management</h1>
            <p className="text-muted-foreground">Manage your fleet of vehicles</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Vehicle
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add New Vehicle</DialogTitle>
                <DialogDescription>
                  Enter the details for the new vehicle
                </DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-4 py-4">
                <div>
                  <Label>Vehicle Name *</Label>
                  <Input 
                    placeholder="e.g., Toyota Camry" 
                    className="mt-2" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Brand *</Label>
                  <Input 
                    placeholder="e.g., Toyota" 
                    className="mt-2" 
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Model</Label>
                  <Input 
                    placeholder="e.g., Camry XLE" 
                    className="mt-2" 
                    value={formData.model}
                    onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Year</Label>
                  <Input 
                    type="number" 
                    placeholder="2024" 
                    className="mt-2" 
                    value={formData.year}
                    onChange={(e) => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                  />
                </div>
                <div>
                  <Label>Vehicle Type *</Label>
                  <Select value={formData.typeId} onValueChange={(value) => setFormData(prev => ({ ...prev, typeId: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {vehicleTypes.map(type => (
                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Branch *</Label>
                  <Select value={formData.branchId} onValueChange={(value) => setFormData(prev => ({ ...prev, branchId: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {branches.map(branch => (
                        <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Price per Day ($)</Label>
                  <Input 
                    type="number" 
                    placeholder="65" 
                    className="mt-2" 
                    value={formData.pricePerDay}
                    onChange={(e) => setFormData(prev => ({ ...prev, pricePerDay: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label>Price per Hour ($)</Label>
                  <Input 
                    type="number" 
                    placeholder="15" 
                    className="mt-2" 
                    value={formData.pricePerHour}
                    onChange={(e) => setFormData(prev => ({ ...prev, pricePerHour: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label>Registration Number</Label>
                  <Input 
                    placeholder="NYC-1234" 
                    className="mt-2" 
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, registrationNumber: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Transmission</Label>
                  <Select value={formData.transmission} onValueChange={(value: 'Automatic' | 'Manual') => setFormData(prev => ({ ...prev, transmission: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Automatic">Automatic</SelectItem>
                      <SelectItem value="Manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Fuel Type</Label>
                  <Select value={formData.fuelType} onValueChange={(value: any) => setFormData(prev => ({ ...prev, fuelType: value }))}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Petrol">Petrol</SelectItem>
                      <SelectItem value="Diesel">Diesel</SelectItem>
                      <SelectItem value="Electric">Electric</SelectItem>
                      <SelectItem value="Hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Seats</Label>
                  <Input 
                    type="number" 
                    placeholder="5" 
                    className="mt-2" 
                    value={formData.seats}
                    onChange={(e) => setFormData(prev => ({ ...prev, seats: parseInt(e.target.value) || 5 }))}
                  />
                </div>
                <div className="col-span-2">
                  <Label>Image URL</Label>
                  <Input 
                    placeholder="https://..." 
                    className="mt-2" 
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setIsAddDialogOpen(false); resetForm(); }} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? 'Adding...' : 'Add Vehicle'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search vehicles..."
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
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="rented">Rented</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {vehicleTypes.map(type => (
                <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Total Vehicles</p>
            <p className="text-2xl font-bold">{vehicles.length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Available</p>
            <p className="text-2xl font-bold text-accent">{vehicles.filter(v => v.status === 'available').length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Rented</p>
            <p className="text-2xl font-bold text-primary">{vehicles.filter(v => v.status === 'rented').length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Maintenance</p>
            <p className="text-2xl font-bold text-warning">{vehicles.filter(v => v.status === 'maintenance').length}</p>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Price/Day</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredVehicles.map((vehicle) => (
                <TableRow key={vehicle.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={vehicle.image}
                        alt={vehicle.name}
                        className="w-16 h-10 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">{vehicle.name}</p>
                        <p className="text-sm text-muted-foreground">{vehicle.registrationNumber}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{vehicle.type}</TableCell>
                  <TableCell>{vehicle.branchName}</TableCell>
                  <TableCell>${vehicle.pricePerDay}</TableCell>
                  <TableCell>
                    <Select
                      value={vehicle.status}
                      onValueChange={(value) => handleStatusChange(vehicle.id, value)}
                    >
                      <SelectTrigger className="w-[120px] h-8">
                        <Badge className={statusColors[vehicle.status]}>
                          {vehicle.status}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="rented">Rented</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredVehicles.length === 0 && (
          <div className="text-center py-12">
            <CarIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No vehicles found</p>
            <p className="text-muted-foreground">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
