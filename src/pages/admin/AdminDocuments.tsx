import { useState } from 'react';
import { Search, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { DOCUMENT_TYPE_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

interface DocVerification {
  id: string;
  applicantName: string;
  applicationId: string;
  documentType: string;
  fileName: string;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'rejected';
  remarks?: string;
}

const demoDocs: DocVerification[] = [
  { id: '1', applicantName: 'Ahmed Ali', applicationId: 'ADM-2026-0001', documentType: 'cnic', fileName: 'ahmed_cnic.pdf', uploadedAt: '2026-07-01', status: 'pending' },
  { id: '2', applicantName: 'Ahmed Ali', applicationId: 'ADM-2026-0001', documentType: 'matric_certificate', fileName: 'ahmed_matric.pdf', uploadedAt: '2026-07-01', status: 'pending' },
  { id: '3', applicantName: 'Fatima Khan', applicationId: 'ADM-2026-0002', documentType: 'cnic', fileName: 'fatima_cnic.jpg', uploadedAt: '2026-07-02', status: 'verified' },
  { id: '4', applicantName: 'Fatima Khan', applicationId: 'ADM-2026-0002', documentType: 'intermediate_certificate', fileName: 'fatima_inter.pdf', uploadedAt: '2026-07-02', status: 'pending' },
  { id: '5', applicantName: 'Usman Sheikh', applicationId: 'ADM-2026-0003', documentType: 'passport_photo', fileName: 'usman_photo.jpg', uploadedAt: '2026-07-03', status: 'rejected', remarks: 'Photo is blurry, please re-upload' },
  { id: '6', applicantName: 'Usman Sheikh', applicationId: 'ADM-2026-0003', documentType: 'domicile_certificate', fileName: 'usman_domicile.pdf', uploadedAt: '2026-07-03', status: 'pending' },
];

export default function AdminDocumentsPage() {
  const [docs, setDocs] = useState<DocVerification[]>(demoDocs);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<DocVerification | null>(null);
  const [actionType, setActionType] = useState<'verify' | 'reject' | null>(null);
  const [remarks, setRemarks] = useState('');
  const { addToast } = useToast();

  const filtered = docs.filter((d) => {
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchSearch = d.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      d.applicationId.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleAction = () => {
    if (!selectedDoc || !actionType) return;
    setDocs(docs.map((d) =>
      d.id === selectedDoc.id
        ? { ...d, status: actionType === 'verify' ? 'verified' : 'rejected', remarks }
        : d
    ));
    addToast({
      title: `Document ${actionType === 'verify' ? 'verified' : 'rejected'}`,
      variant: actionType === 'verify' ? 'success' : 'destructive',
    });
    setSelectedDoc(null);
    setActionType(null);
    setRemarks('');
  };

  const pendingCount = docs.filter((d) => d.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Document Verification</h1>
        <p className="text-muted-foreground">{pendingCount} documents pending verification</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by applicant name or ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">{doc.applicantName}</TableCell>
                  <TableCell>{doc.applicationId}</TableCell>
                  <TableCell>{DOCUMENT_TYPE_LABELS[doc.documentType as keyof typeof DOCUMENT_TYPE_LABELS] || doc.documentType}</TableCell>
                  <TableCell className="text-muted-foreground">{doc.fileName}</TableCell>
                  <TableCell>{formatDate(doc.uploadedAt)}</TableCell>
                  <TableCell>
                    <Badge variant={doc.status === 'verified' ? 'success' : doc.status === 'rejected' ? 'destructive' : 'warning'}>
                      {doc.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {doc.status === 'pending' && (
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="text-green-600" onClick={() => { setSelectedDoc(doc); setActionType('verify'); }}>
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-600" onClick={() => { setSelectedDoc(doc); setActionType('reject'); }}>
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    {doc.remarks && (
                      <Button variant="ghost" size="sm" onClick={() => { setSelectedDoc(doc); setActionType(null); }}>
                        <Eye className="mr-1 h-3 w-3" /> View
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={actionType !== null || (selectedDoc !== null && !actionType)} onOpenChange={() => { setSelectedDoc(null); setActionType(null); setRemarks(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'verify' ? 'Verify Document' : actionType === 'reject' ? 'Reject Document' : 'Document Details'}
            </DialogTitle>
          </DialogHeader>
          {selectedDoc && (
            <div className="space-y-4">
              <div className="text-sm space-y-1">
                <p><span className="text-muted-foreground">Applicant:</span> {selectedDoc.applicantName}</p>
                <p><span className="text-muted-foreground">Document:</span> {DOCUMENT_TYPE_LABELS[selectedDoc.documentType as keyof typeof DOCUMENT_TYPE_LABELS]}</p>
                <p><span className="text-muted-foreground">File:</span> {selectedDoc.fileName}</p>
                {selectedDoc.remarks && <p><span className="text-muted-foreground">Remarks:</span> {selectedDoc.remarks}</p>}
              </div>
              {actionType && (
                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add verification remarks..." rows={3} />
                </div>
              )}
            </div>
          )}
          {actionType && (
            <DialogFooter>
              <Button variant="outline" onClick={() => { setSelectedDoc(null); setActionType(null); setRemarks(''); }}>Cancel</Button>
              <Button variant={actionType === 'reject' ? 'destructive' : 'default'} onClick={handleAction}>
                {actionType === 'verify' ? 'Verify' : 'Reject'}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
