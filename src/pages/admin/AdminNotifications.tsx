import { useState } from 'react';
import { Plus, Bell, Trash2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { formatDateTime } from '@/lib/utils';

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  target: 'all' | 'applicants' | 'admins';
  isActive: boolean;
  createdAt: string;
}

const demoAnnouncements: Announcement[] = [
  { id: '1', title: 'Admission Deadline Extended', message: 'The last date to apply has been extended to August 15, 2026.', type: 'info', target: 'all', isActive: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '2', title: 'Merit List Published', message: 'The merit list for BS Computer Science has been published.', type: 'success', target: 'applicants', isActive: true, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '3', title: 'Fee Payment Reminder', message: 'Please pay your application fee before the deadline.', type: 'warning', target: 'applicants', isActive: true, createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '4', title: 'System Maintenance', message: 'The portal will be under maintenance on Sunday from 2 AM to 6 AM.', type: 'warning', target: 'all', isActive: false, createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
];

export default function AdminNotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(demoAnnouncements);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'info' as Announcement['type'], target: 'all' as Announcement['target'] });
  const { addToast } = useToast();

  const handleCreate = () => {
    if (!form.title || !form.message) {
      addToast({ title: 'Title and message are required', variant: 'destructive' });
      return;
    }
    const newAnnouncement: Announcement = {
      id: Date.now().toString(),
      ...form,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setAnnouncements([newAnnouncement, ...announcements]);
    setIsDialogOpen(false);
    setForm({ title: '', message: '', type: 'info', target: 'all' });
    addToast({ title: 'Announcement created', variant: 'success' });
  };

  const handleDelete = (id: string) => {
    setAnnouncements(announcements.filter((a) => a.id !== id));
    addToast({ title: 'Announcement deleted', variant: 'success' });
  };

  const handleToggle = (id: string) => {
    setAnnouncements(announcements.map((a) =>
      a.id === id ? { ...a, isActive: !a.isActive } : a
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-muted-foreground">Manage notifications and announcements</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Announcement
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {announcements.map((ann) => (
                <TableRow key={ann.id}>
                  <TableCell className="font-medium">{ann.title}</TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{ann.message}</TableCell>
                  <TableCell>
                    <Badge variant={ann.type === 'success' ? 'success' : ann.type === 'warning' ? 'warning' : ann.type === 'error' ? 'destructive' : 'info'}>
                      {ann.type}
                    </Badge>
                  </TableCell>
                  <TableCell><Badge variant="outline">{ann.target}</Badge></TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => handleToggle(ann.id)}>
                      <Badge variant={ann.isActive ? 'success' : 'secondary'}>
                        {ann.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Button>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{formatDateTime(ann.createdAt)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(ann.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Announcement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Announcement title" />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Announcement message..." rows={4} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v: string) => setForm({ ...form, type: v as Announcement['type'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target Audience</Label>
                <Select value={form.target} onValueChange={(v: string) => setForm({ ...form, target: v as Announcement['target'] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="applicants">Applicants Only</SelectItem>
                    <SelectItem value="admins">Admins Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}><Send className="mr-2 h-4 w-4" /> Publish</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
