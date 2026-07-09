import { useState } from 'react';
import { Search, Download, Eye } from 'lucide-react';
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
import { DataTable } from '@/components/shared/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import type { Applicant } from '@/types';

const demoApplicants: (Applicant & { applicationCount: number })[] = [
  { id: '1', userId: '1', firstName: 'Ahmed', lastName: 'Ali', cnic: '42101-1234567-1', dob: '2002-05-15', gender: 'male', phone: '+92-300-1234567', email: 'ahmed@test.com', address: 'Main Bazaar, Shahdadkot', city: 'Shahdadkot', province: 'Sindh', country: 'Pakistan', fatherName: 'Ali Ahmed', fatherCnic: '42101-9876543-1', fatherPhone: '+92-301-1234567', fatherOccupation: 'Business', domicile: 'Sindh (Urban)', religion: 'Islam', bloodGroup: 'A+', disability: '', isProfileComplete: true, createdAt: '2026-06-01', updatedAt: '2026-07-01', applicationCount: 2 },
  { id: '2', userId: '2', firstName: 'Fatima', lastName: 'Khan', cnic: '42101-2345678-2', dob: '2003-08-20', gender: 'female', phone: '+92-300-2345678', email: 'fatima@test.com', address: 'Station Road, Shahdadkot', city: 'Shahdadkot', province: 'Sindh', country: 'Pakistan', fatherName: 'Khan Muhammad', fatherCnic: '42101-8765432-2', fatherPhone: '+92-301-2345678', fatherOccupation: 'Government', domicile: 'Sindh (Urban)', religion: 'Islam', bloodGroup: 'B+', disability: '', isProfileComplete: true, createdAt: '2026-06-05', updatedAt: '2026-07-02', applicationCount: 1 },
  { id: '3', userId: '3', firstName: 'Usman', lastName: 'Sheikh', cnic: '42101-3456789-3', dob: '2001-12-10', gender: 'male', phone: '+92-300-3456789', email: 'usman@test.com', address: 'Campus Road, Shahdadkot', city: 'Shahdadkot', province: 'Sindh', country: 'Pakistan', fatherName: 'Sheikh Ahmad', fatherCnic: '42101-7654321-3', fatherPhone: '+92-301-3456789', fatherOccupation: 'Private', domicile: 'Sindh (Urban)', religion: 'Islam', bloodGroup: 'O+', disability: '', isProfileComplete: true, createdAt: '2026-06-10', updatedAt: '2026-07-03', applicationCount: 3 },
];

type ApplicantRow = Applicant & { applicationCount: number };

const columns: ColumnDef<ApplicantRow>[] = [
  { accessorKey: 'firstName', header: 'Name', cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}` },
  { accessorKey: 'cnic', header: 'CNIC' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'phone', header: 'Phone' },
  { accessorKey: 'city', header: 'City' },
  { accessorKey: 'applicationCount', header: 'Applications' },
  { accessorKey: 'isProfileComplete', header: 'Profile', cell: ({ row }) => (
    <Badge variant={row.original.isProfileComplete ? 'success' : 'warning'}>
      {row.original.isProfileComplete ? 'Complete' : 'Incomplete'}
    </Badge>
  )},
  { accessorKey: 'createdAt', header: 'Registered', cell: ({ row }) => formatDate(row.original.createdAt) },
];

export default function AdminApplicantsPage() {
  const [search, setSearch] = useState('');

  const filtered = demoApplicants.filter(
    (a) =>
      a.firstName.toLowerCase().includes(search.toLowerCase()) ||
      a.lastName.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase()) ||
      a.cnic.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Applicants</h1>
          <p className="text-muted-foreground">{demoApplicants.length} registered applicants</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" /> Export
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, CNIC..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} searchKey="firstName" searchPlaceholder="Search applicants..." />
    </div>
  );
}
