import { useEffect, useState } from 'react';
import { Search, AlertTriangle, Eye, CheckCircle, XCircle } from 'lucide-react';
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
import type { DamageReport } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function DamageReportsPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState<DamageReport | null>(null);
  const [damageReports, setDamageReports] = useState<DamageReport[]>([]);

  useEffect(() => {
    let isActive = true;
    api.getDamageReports()
      .then(data => {
        if (!isActive) return;
        setDamageReports(data);
      })
      .catch(() => {
        if (!isActive) return;
        setDamageReports([]);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const filteredReports = damageReports.filter(report => {
    const matchesSearch = 
      report.vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    const matchesSeverity = severityFilter === 'all' || report.severity === severityFilter;
    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const severityColors: Record<string, string> = {
    minor: 'bg-muted text-muted-foreground',
    moderate: 'bg-secondary/10 text-secondary-foreground',
    major: 'bg-destructive/10 text-destructive',
  };

  const statusColors: Record<string, string> = {
    reported: 'bg-primary/10 text-primary border-primary/20',
    under_review: 'bg-muted text-muted-foreground border-border',
    resolved: 'bg-accent/10 text-accent border-accent/20',
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Damage Reports</h1>
          <p className="text-muted-foreground">Track and manage vehicle damage incidents</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Total Reports</p>
            <p className="text-2xl font-bold">{damageReports.length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border border-l-4 border-l-yellow-500">
            <p className="text-sm text-muted-foreground">Under Review</p>
            <p className="text-2xl font-bold">{damageReports.filter(r => r.status === 'under_review').length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border">
            <p className="text-sm text-muted-foreground">Resolved</p>
            <p className="text-2xl font-bold">{damageReports.filter(r => r.status === 'resolved').length}</p>
          </div>
          <div className="p-4 rounded-lg bg-card border border-border border-l-4 border-l-destructive">
            <p className="text-sm text-muted-foreground">Total Repair Cost</p>
            <p className="text-2xl font-bold">${damageReports.reduce((sum, r) => sum + r.repairCost, 0)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by vehicle or customer..."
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
              <SelectItem value="reported">Reported</SelectItem>
              <SelectItem value="under_review">Under Review</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="minor">Minor</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="major">Major</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report ID</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Repair Cost</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">#{report.id}</TableCell>
                  <TableCell>{report.vehicleName}</TableCell>
                  <TableCell>{report.customerName}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{report.description}</TableCell>
                  <TableCell>
                    <Badge className={severityColors[report.severity]}>
                      {report.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>${report.repairCost}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[report.status]}>
                      {report.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelectedReport(report)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {report.status !== 'resolved' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-accent"
                          onClick={() => toast({ title: 'Report Resolved', description: 'Damage report has been marked as resolved' })}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Damage Report Details</DialogTitle>
              <DialogDescription>
                Report #{selectedReport?.id}
              </DialogDescription>
            </DialogHeader>
            {selectedReport && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Vehicle</p>
                    <p className="font-medium">{selectedReport.vehicleName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Customer</p>
                    <p className="font-medium">{selectedReport.customerName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Booking ID</p>
                    <p className="font-medium">#{selectedReport.bookingId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Reported At</p>
                    <p className="font-medium">{selectedReport.reportedAt}</p>
                  </div>
                </div>

                <div>
                  <p className="text-muted-foreground text-sm mb-1">Description</p>
                  <p className="p-3 rounded-lg bg-muted/50">{selectedReport.description}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Severity</p>
                      <Badge className={severityColors[selectedReport.severity]}>
                        {selectedReport.severity}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant="outline" className={statusColors[selectedReport.status]}>
                        {selectedReport.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Repair Cost</p>
                    <p className="text-2xl font-bold text-destructive">${selectedReport.repairCost}</p>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedReport(null)}>
                Close
              </Button>
              {selectedReport?.status !== 'resolved' && (
                <Button onClick={() => {
                  toast({ title: 'Report Resolved', description: 'Damage report has been marked as resolved' });
                  setSelectedReport(null);
                }}>
                  Mark as Resolved
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {filteredReports.length === 0 && (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No damage reports found</p>
            <p className="text-muted-foreground">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
