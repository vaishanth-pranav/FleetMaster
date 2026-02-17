import { Link } from 'react-router-dom';
import { Star, Users, Fuel, Settings2 } from 'lucide-react';
import type { Vehicle } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface VehicleCardProps {
  vehicle: Vehicle;
}

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  const statusColors = {
    available: 'badge-available',
    rented: 'badge-rented',
    maintenance: 'badge-maintenance',
  };

  return (
    <div className="vehicle-card overflow-hidden group">
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <Badge className={statusColors[vehicle.status]}>
            {vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}
          </Badge>
        </div>
        <div className="absolute top-3 right-3 bg-card/90 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
          <Star className="w-4 h-4 text-foreground fill-foreground" />
          <span className="text-sm font-medium">{vehicle.rating}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
              {vehicle.name}
            </h3>
            <p className="text-sm text-muted-foreground">{vehicle.brand} • {vehicle.year}</p>
          </div>
          <Badge variant="secondary" className="text-xs">
            {vehicle.type}
          </Badge>
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 my-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{vehicle.seats}</span>
          </div>
          <div className="flex items-center gap-1">
            <Settings2 className="w-4 h-4" />
            <span>{vehicle.transmission}</span>
          </div>
          <div className="flex items-center gap-1">
            <Fuel className="w-4 h-4" />
            <span>{vehicle.fuelType}</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <span className="text-2xl font-bold text-primary">${vehicle.pricePerDay}</span>
            <span className="text-sm text-muted-foreground">/day</span>
          </div>
          <Button asChild size="sm" disabled={vehicle.status !== 'available'}>
            <Link to={`/vehicles/${vehicle.id}`}>
              {vehicle.status === 'available' ? 'View Details' : 'Unavailable'}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
