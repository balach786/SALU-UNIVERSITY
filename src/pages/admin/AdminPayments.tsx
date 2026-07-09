import { useState } from 'react';
import { Search, Download, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/shared/stats-card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import type { Payment } from '@/types';

const demoPayments: Payment[] = [
  { id: '1', applicationId: 'ADM-2026-0001', applicantId: '1', challanNumber: 'CHL-202607-00001', amount: 1500, bankName: 'National Bank of Pakistan', accountNumber: '1234-5678-9012-3456', status: 'paid', paidAt: '2026-07-03', createdAt: '2026-07-01', expiresAt: '2026-07-16', verifiedAt: '2026-07-04', verifiedBy: 'admin-1' },
  { id: '2', applicationId: 'ADM-2026-0002', applicantId: '2', challanNumber: 'CHL-202607-00002', amount: 1500, bankName: 'National Bank of Pakistan', accountNumber: '1234-5678-9012-3456', status: 'pending', createdAt: '2026-07-02', expiresAt: '2026-07-17' },
  { id: '3', applicationId: 'ADM-2026-0003', applicantId: '3', challanNumber: 'CHL-202607-00003', amount: 1500, bankName: 'National Bank of Pakistan', accountNumber: '1234-5678-9012-3456', status: 'paid', paidAt: '2026-07-05', createdAt: '2026-07-03', expiresAt: '2026-07-18', verifiedAt: '2026-07-06', verifiedBy: 'admin-1' },
  { id: '4', applicationId: 'ADM-2026-0004', applicantId: '4', challanNumber: 'CHL-202607-00004', amount: 1500, bankName: 'National Bank of Pakistan', accountNumber: '1234-5678-9012-3456', status: 'expired', createdAt: '2026-06-20', expiresAt: '2026-07-05' },
  { id: '5', applicationId: 'ADM-2026-0005', applicantId: '5', challanNumber: 'CHL-202607-00005', amount: 1500, bankName: 'National Bank of Pakistan', accountNumber: '1234-5678-9012-3456', status: 'pending', createdAt: '2026-07-05', expiresAt: '2026-07-20' },
];

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>(demoPayments);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { addToast } = useToast();

  const filtered = payments.filter((p) => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchSearch = p.challanNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.applicationId.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalCollected = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pendingCount = payments.filter((p) => p.status === 'pending').length;
  const paidCount = payments.filter((p) => p.status === 'paid').length;

  const handleVerify = (id: string) => {
    setPayments(payments.map((p) =>
      p.id === id ? { ...p, status: 'paid' as const, verifiedAt: new Date().toISOString() } : p
    ));
    addToast({ title: 'Payment verified', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payment Management</h1>
          <p className="text-muted-foreground">Verify and manage fee payments</p>
        </div>
        <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard title="Total Collected" value={formatCurrency(totalCollected)} icon={CheckCircle2} />
        <StatsCard title="Paid" value={paidCount} icon={CheckCircle2} description="Verified payments" />
        <StatsCard title="Pending" value={pendingCount} icon={CheckCircle2} description="Awaiting payment" />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by challan or application ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Challan #</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((pay) => (
                <TableRow key={pay.id}>
                  <TableCell className="font-medium">{pay.challanNumber}</TableCell>
                  <TableCell>{pay.applicationId}</TableCell>
                  <TableCell>{formatCurrency(pay.amount)}</TableCell>
                  <TableCell className="text-muted-foreground">{pay.bankName}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(pay.status)}>{getStatusLabel(pay.status)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(pay.createdAt)}</TableCell>
                  <TableCell>
                    {pay.status === 'pending' && (
                      <Button size="sm" onClick={() => handleVerify(pay.id)}>
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Verify
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
