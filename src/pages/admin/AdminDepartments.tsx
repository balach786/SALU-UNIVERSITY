import { useState, useMemo } from 'react';
import {
  Plus, Pencil, Trash2, Search, ArrowUpDown, Users, AlertTriangle, ToggleLeft, ToggleRight,
} from 'lucide-react';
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/toast';
import { useAcademicStore } from '@/store/academic-store';
import { formatDate } from '@/lib/utils';
import type { Department } from '@/types';

interface DeptForm {
  name: string;
  shortName: string;
  code: string;
  description: string;
  headName: string;
  headEmail: string;
  contactNumber: string;
  officeLocation: string;
  displayOrder: number;
  isActive: boolean;
}

const emptyForm: DeptForm = {
  name: '', shortName: '', code: '', description: '',
  headName: '', headEmail: '', contactNumber: '', officeLocation: '',
  displayOrder: 0, isActive: true,
};

type SortKey = 'name' | 'code' | 'displayOrder' | 'isActive' | 'createdAt';
type SortDir = 'asc' | 'desc';

export default function AdminDepartmentsPage() {
  const {
    departments, addDepartment, updateDepartment, deleteDepartment,
    toggleDepartmentStatus, getApplicantCountForDept,
    isDepartmentNameDuplicate, isDepartmentCodeDuplicate,
    departmentHasLinkedPrograms, departmentHasLinkedApplications,
  } = useAcademicStore();

  const { addToast } = useToast();

  /* Dialog state */
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState<DeptForm>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  /* Delete confirmation */
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  /* Search / filter / sort */
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('displayOrder');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...departments];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.shortName.toLowerCase().includes(q) ||
          d.headName.toLowerCase().includes(q)
      );
    }
    if (statusFilter === 'active') list = list.filter((d) => d.isActive);
    if (statusFilter === 'inactive') list = list.filter((d) => !d.isActive);
    list.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      if (typeof av === 'boolean' && typeof bv === 'boolean') {
        return sortDir === 'asc' ? Number(av) - Number(bv) : Number(bv) - Number(av);
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return 0;
    });
    return list;
  }, [departments, search, statusFilter, sortKey, sortDir]);

  /* ---- Form helpers ---- */
  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: departments.length + 1 });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setForm({
      name: dept.name, shortName: dept.shortName, code: dept.code,
      description: dept.description, headName: dept.headName,
      headEmail: dept.headEmail, contactNumber: dept.contactNumber,
      officeLocation: dept.officeLocation, displayOrder: dept.displayOrder,
      isActive: dept.isActive,
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Department name is required';
    if (!form.shortName.trim()) errors.shortName = 'Short name is required';
    if (!form.code.trim()) errors.code = 'Code is required';
    if (isDepartmentNameDuplicate(form.name, editing?.id)) errors.name = 'A department with this name already exists';
    if (isDepartmentCodeDuplicate(form.code, editing?.id)) errors.code = 'A department with this code already exists';
    if (form.headEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.headEmail)) errors.headEmail = 'Invalid email format';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editing) {
      updateDepartment(editing.id, form);
      addToast({ title: 'Department updated', variant: 'success' });
    } else {
      addDepartment(form);
      addToast({ title: 'Department created', variant: 'success' });
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteDepartment(deleteTarget.id);
    addToast({ title: 'Department deleted', variant: 'success' });
    setDeleteTarget(null);
  };

  const SortHeader = ({ label, field }: { label: string; field: SortKey }) => (
    <TableHead className="cursor-pointer select-none" onClick={() => toggleSort(field)}>
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
      </span>
    </TableHead>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Departments</h1>
          <p className="text-muted-foreground">
            {departments.length} total · {departments.filter((d) => d.isActive).length} active
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Add Department
        </Button>
      </div>

      {/* Search / Filter bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name, code, head..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-2">
          {(['all', 'active', 'inactive'] as const).map((s) => (
            <Button key={s} variant={statusFilter === s ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHeader label="Name" field="name" />
                  <SortHeader label="Code" field="code" />
                  <TableHead>Short Name</TableHead>
                  <TableHead>Head</TableHead>
                  <TableHead>Applicants</TableHead>
                  <SortHeader label="Order" field="displayOrder" />
                  <SortHeader label="Status" field="isActive" />
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No departments found
                    </TableCell>
                  </TableRow>
                )}
                {filtered.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{dept.name}</p>
                        {dept.description && (
                          <p className="text-xs text-muted-foreground truncate max-w-[220px]">{dept.description}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{dept.code}</Badge></TableCell>
                    <TableCell>{dept.shortName}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{dept.headName || '—'}</p>
                        {dept.headEmail && <p className="text-xs text-muted-foreground">{dept.headEmail}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{getApplicantCountForDept(dept.id)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{dept.displayOrder}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => toggleDepartmentStatus(dept.id)}>
                        {dept.isActive ? (
                          <Badge variant="success" className="cursor-pointer">Active</Badge>
                        ) : (
                          <Badge variant="secondary" className="cursor-pointer">Inactive</Badge>
                        )}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(dept)} title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(dept)} title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Department' : 'Add Department'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update department information below.' : 'Fill in the details to create a new department.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            {/* Row 1: Name + Short Name */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Department Name *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Computer Science" />
                {formErrors.name && <p className="text-sm text-destructive">{formErrors.name}</p>}
              </div>
              <div className="space-y-2">
                <Label>Short Name *</Label>
                <Input value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} placeholder="BSCS" />
                {formErrors.shortName && <p className="text-sm text-destructive">{formErrors.shortName}</p>}
              </div>
            </div>

            {/* Row 2: Code + Display Order */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Department Code *</Label>
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CS" />
                {formErrors.code && <p className="text-sm text-destructive">{formErrors.code}</p>}
              </div>
              <div className="space-y-2">
                <Label>Display Order</Label>
                <Input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) || 0 })} />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the department..." />
            </div>

            {/* Head info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Department Head</Label>
                <Input value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} placeholder="Dr. Ahmed Khan" />
              </div>
              <div className="space-y-2">
                <Label>Head Email</Label>
                <Input type="email" value={form.headEmail} onChange={(e) => setForm({ ...form, headEmail: e.target.value })} placeholder="head@salu.edu.pk" />
                {formErrors.headEmail && <p className="text-sm text-destructive">{formErrors.headEmail}</p>}
              </div>
            </div>

            {/* Contact + Location */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Contact Number</Label>
                <Input value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} placeholder="+92-21-99261234" />
              </div>
              <div className="space-y-2">
                <Label>Office Location</Label>
                <Input value={form.officeLocation} onChange={(e) => setForm({ ...form, officeLocation: e.target.value })} placeholder="Admin Block, Room 101" />
              </div>
            </div>

            {/* Active switch */}
            <div className="flex items-center space-x-2">
              <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
              <Label>{form.isActive ? 'Active' : 'Inactive'}</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Department
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
              {deleteTarget && departmentHasLinkedPrograms(deleteTarget.id) && (
                <span className="block mt-2 text-yellow-600 dark:text-yellow-400 font-medium">
                  ⚠️ This department has linked programs. All linked programs will also be deleted.
                </span>
              )}
              {deleteTarget && departmentHasLinkedApplications(deleteTarget.id) && (
                <span className="block mt-2 text-red-600 dark:text-red-400 font-medium">
                  ⚠️ This department has received applications. Consider deactivating instead.
                </span>
              )}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
