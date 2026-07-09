import { useState } from 'react';
import { Search, Download, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import type { Application } from '@/types';

const demoApplications: Application[] = [
  { id: '1', applicantId: '1', programId: 'BS Computer Science', departmentId: 'Computer Science', status: 'submitted', applicationNumber: 'ADM-2026-0001', shift: 'Morning', isSelfFinanced: false, previousQualification: [], documents: [], createdAt: '2026-07-01', updatedAt: '2026-07-01' },
  { id: '2', applicantId: '2', programId: 'MBA', departmentId: 'Business Administration', status: 'documents_verified', applicationNumber: 'ADM-2026-0002', shift: 'Morning', isSelfFinanced: false, previousQualification: [], documents: [], createdAt: '2026-07-02', updatedAt: '2026-07-03' },
  { id: '3', applicantId: '3', programId: 'BS Electrical Engineering', departmentId: 'Electrical Engineering', status: 'fee_paid', applicationNumber: 'ADM-2026-0003', shift: 'Evening', isSelfFinanced: true, previousQualification: [], documents: [], createdAt: '2026-07-03', updatedAt: '2026-07-05' },
  { id: '4', applicantId: '4', programId: 'BS Software Engineering', departmentId: 'Computer Science', status: 'admitted', applicationNumber: 'ADM-2026-0004', shift: 'Morning', isSelfFinanced: false, previousQualification: [], documents: [], createdAt: '2026-07-04', updatedAt: '2026-07-07' },
  { id: '5', applicantId: '5', programId: 'MA English', departmentId: 'English', status: 'under_review', applicationNumber: 'ADM-2026-0005', shift: 'Morning', isSelfFinanced: false, previousQualification: [], documents: [], createdAt: '2026-07-05', updatedAt: '2026-07-06' },
];

export default function AdminApplicationsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [actionDialog, setActionDialog] = useState<'verify' | 'reject' | null>(null);
  const [remarks, setRemarks] = useState('');
  const { addToast } = useToast();

  const filtered = demoApplications.filter((a) => {
    const matchStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchSearch = a.applicationNumber.toLowerCase().includes(search.toLowerCase()) || a.programId.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleAction = (action: 'verify' | 'reject') => {
    addToast({
      title: `Application ${action === 'verify' ? 'verified' : 'rejected'}`,
      variant: action === 'verify' ? 'success' : 'destructive',
    });
    setActionDialog(null);
    setSelectedApp(null);
    setRemarks('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Applications</h1>
          <p className="text-muted-foreground">{demoApplications.length} total applications</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" /> Export
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by application #, program..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="under_review">Under Review</SelectItem>
            <SelectItem value="documents_verified">Docs Verified</SelectItem>
            <SelectItem value="fee_pending">Fee Pending</SelectItem>
            <SelectItem value="fee_paid">Fee Paid</SelectItem>
            <SelectItem value="admitted">Admitted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>App #</TableHead>
                <TableHead>Program</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.applicationNumber}</TableCell>
                  <TableCell>{app.programId}</TableCell>
                  <TableCell>{app.departmentId}</TableCell>
                  <TableCell>{app.shift}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(app.status)}>
                      {getStatusLabel(app.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(app.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedApp(app); }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      {app.status === 'submitted' && (
                        <Button variant="ghost" size="icon" className="text-green-600" onClick={() => { setSelectedApp(app); setActionDialog('verify'); }}>
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                      )}
                      {app.status === 'submitted' && (
                        <Button variant="ghost" size="icon" className="text-red-600" onClick={() => { setSelectedApp(app); setActionDialog('reject'); }}>
                          <XCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={actionDialog !== null} onOpenChange={() => { setActionDialog(null); setRemarks(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionDialog === 'verify' ? 'Verify Application' : 'Reject Application'}
            </DialogTitle>
            <DialogDescription>
              Application: {selectedApp?.applicationNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add remarks..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setActionDialog(null); setRemarks(''); }}>
              Cancel
            </Button>
            <Button
              variant={actionDialog === 'reject' ? 'destructive' : 'default'}
              onClick={() => actionDialog && handleAction(actionDialog)}
            >
              {actionDialog === 'verify' ? 'Verify' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
