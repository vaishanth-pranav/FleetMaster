import { useEffect, useState } from 'react';
import { Car, CalendarDays, DollarSign, Wrench, TrendingUp, Users, Star, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import AdminLayout from '@/components/layouts/AdminLayout';
import StatCard from '@/components/StatCard';
import { api } from '@/lib/api';
import type {
  Booking,
  BookingTrend,
  DashboardStats,
  RevenueByBranch,
  Vehicle,
  VehicleTypeDistribution,
} from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export default function AdminDashboard() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [bookingTrendsData, setBookingTrendsData] = useState<BookingTrend[]>([]);
  const [vehicleTypeDistribution, setVehicleTypeDistribution] = useState<VehicleTypeDistribution[]>([]);
  const [revenueByBranch, setRevenueByBranch] = useState<RevenueByBranch[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    let isActive = true;
    Promise.all([
      api.getDashboardStats(),
      api.getBookingTrends(),
      api.getVehicleTypeDistribution(),
      api.getRevenueByBranch(),
      api.getBookings(),
      api.getVehicles(),
    ])
      .then(([stats, trends, distribution, revenue, bookingsData, vehiclesData]) => {
        if (!isActive) return;
        setDashboardStats(stats);
        setBookingTrendsData(trends);
        setVehicleTypeDistribution(distribution);
        setRevenueByBranch(revenue);
        setBookings(bookingsData);
        setVehicles(vehiclesData);
      })
      .catch(() => {
        if (!isActive) return;
        setDashboardStats(null);
        setBookingTrendsData([]);
        setVehicleTypeDistribution([]);
        setRevenueByBranch([]);
        setBookings([]);
        setVehicles([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const stats = dashboardStats || {
    totalVehicles: 0,
    availableVehicles: 0,
    activeRentals: 0,
    monthlyRevenue: 0,
    revenueGrowth: 0,
    totalCustomers: 0,
    customerGrowth: 0,
    vehiclesInMaintenance: 0,
    pendingBookings: 0,
    completedBookings: 0,
    averageRating: 0,
  };

  const recentBookings = bookings.slice(0, 5);
  const vehiclesInMaintenance = vehicles.filter(v => v.status === 'maintenance');

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Dashboard Overview</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening with your fleet.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Vehicles"
            value={stats.totalVehicles}
            icon={<Car className="w-5 h-5" />}
            trend={5.2}
            trendLabel="vs last month"
          />
          <StatCard
            title="Active Rentals"
            value={stats.activeRentals}
            icon={<CalendarDays className="w-5 h-5" />}
            trend={12.5}
            trendLabel="vs last week"
          />
          <StatCard
            title="Monthly Revenue"
            value={`$${stats.monthlyRevenue.toLocaleString()}`}
            icon={<DollarSign className="w-5 h-5" />}
            trend={stats.revenueGrowth}
            trendLabel="vs last month"
          />
          <StatCard
            title="In Maintenance"
            value={stats.vehiclesInMaintenance}
            icon={<Wrench className="w-5 h-5" />}
            className="border-l-4 border-l-warning"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Booking & Revenue Trends */}
          <div className="p-6 rounded-xl bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Booking & Revenue Trends</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={bookingTrendsData}>
                <defs>
                  <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(0, 0%, 30%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(0, 0%, 30%)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(0, 0%, 50%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(0, 0%, 50%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 85%)" />
                <XAxis dataKey="month" stroke="hsl(0, 0%, 40%)" />
                <YAxis yAxisId="left" stroke="hsl(0, 0%, 40%)" />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(0, 0%, 40%)" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(0, 0%, 100%)', 
                    border: '1px solid hsl(0, 0%, 85%)',
                    borderRadius: '8px',
                    color: 'hsl(0, 0%, 0%)'
                  }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="bookings"
                  stroke="hsl(0, 0%, 30%)"
                  fillOpacity={1}
                  fill="url(#colorBookings)"
                  name="Bookings"
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(0, 0%, 50%)"
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  name="Revenue ($)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Vehicle Type Distribution */}
          <div className="p-6 rounded-xl bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Fleet Distribution</h2>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={vehicleTypeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {vehicleTypeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(0, 0%, 100%)', 
                      border: '1px solid hsl(0, 0%, 85%)',
                      borderRadius: '8px',
                      color: 'hsl(0, 0%, 0%)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {vehicleTypeDistribution.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm text-muted-foreground">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Revenue by Branch & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue by Branch */}
          <div className="p-6 rounded-xl bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Revenue by Branch</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueByBranch} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 85%)" />
                <XAxis type="number" stroke="hsl(0, 0%, 40%)" />
                <YAxis dataKey="branch" type="category" width={100} stroke="hsl(0, 0%, 40%)" tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(0, 0%, 100%)', 
                    border: '1px solid hsl(0, 0%, 85%)',
                    borderRadius: '8px',
                    color: 'hsl(0, 0%, 0%)'
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="hsl(0, 0%, 30%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Bookings */}
          <div className="p-6 rounded-xl bg-card border border-border">
            <h2 className="text-lg font-semibold mb-4">Recent Bookings</h2>
            <div className="space-y-3">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <img
                      src={booking.vehicleImage}
                      alt={booking.vehicleName}
                      className="w-12 h-8 object-cover rounded"
                    />
                    <div>
                      <p className="font-medium text-sm">{booking.customerName}</p>
                      <p className="text-xs text-muted-foreground">{booking.vehicleName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">${booking.totalAmount}</p>
                    <Badge variant="outline" className={`text-xs ${
                      booking.status === 'active' ? 'border-accent text-accent' :
                      booking.status === 'pending' ? 'border-warning text-warning' :
                      booking.status === 'completed' ? 'border-muted-foreground' : ''
                    }`}>
                      {booking.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats & Alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalCustomers}</p>
                <p className="text-sm text-muted-foreground">Total Customers</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pendingBookings}</p>
                <p className="text-sm text-muted-foreground">Pending Bookings</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Star className="w-5 h-5 text-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.averageRating}</p>
                <p className="text-sm text-muted-foreground">Avg. Rating</p>
              </div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border border-l-4 border-l-destructive">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">2</p>
                <p className="text-sm text-muted-foreground">Damage Reports</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
