import { useState, useMemo } from 'react';
import {
  Plus, Pencil, Trash2, Search, ArrowUpDown, Lock, Unlock, AlertTriangle,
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { useAcademicStore } from '@/store/academic-store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { DEGREE_LEVELS } from '@/lib/constants';
import type { Program, ProgramLevel, ProgramStatus, ShiftType, MeritCalculation } from '@/types';

interface ProgramForm {
  name: string;
  code: string;
  departmentId: string;
  level: ProgramLevel;
  duration: string;
  totalSeats: string;
  admissionFee: string;
  eligibility: string;
  admissionStartDate: string;
  admissionEndDate: string;
  shifts: ShiftType;
  status: ProgramStatus;
  description: string;
  displayOrder: string;
  isActive: boolean;
  // Merit calc
  matricWeight: string;
  intermediateWeight: string;
  bachelorWeight: string;
  masterWeight: string;
  entryTestWeight: string;
  interviewWeight: string;
}

const emptyForm: ProgramForm = {
  name: '', code: '', departmentId: '', level: 'Undergraduate', duration: '',
  totalSeats: '', admissionFee: '', eligibility: '', admissionStartDate: '',
  admissionEndDate: '', shifts: 'Morning', status: 'closed', description: '',
  displayOrder: '0', isActive: true,
  matricWeight: '20', intermediateWeight: '50', bachelorWeight: '0',
  masterWeight: '0', entryTestWeight: '30', interviewWeight: '0',
};

type SortKey = 'name' | 'level' | 'totalSeats' | 'admissionFee' | 'status' | 'displayOrder';
type SortDir = 'asc' | 'desc';

export default function AdminProgramsPage() {
  const {
    programs, departments, addProgram, updateProgram, deleteProgram,
    openAdmissions, closeAdmissions,
    getProgramsByDepartment, getApplicantCountForProgram,
    isProgramCodeDuplicate,
  } = useAcademicStore();
  const { addToast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);
  const [form, setForm] = useState<ProgramForm>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Program | null>(null);

  /* Search / filter / sort */
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('displayOrder');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filtered = useMemo(() => {
    let list = [...programs];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));
    }
    if (deptFilter !== 'all') list = list.filter((p) => p.departmentId === deptFilter);
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    if (levelFilter !== 'all') list = list.filter((p) => p.level === levelFilter);
    list.sort((a, b) => {
      const av = a[sortKey]; const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return 0;
    });
    return list;
  }, [programs, search, deptFilter, statusFilter, levelFilter, sortKey, sortDir]);

  const getDeptName = (id: string) => departments.find((d) => d.id === id)?.name || '—';

  /* ---- Form ---- */
  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: String(programs.length + 1) });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEdit = (prog: Program) => {
    setEditing(prog);
    setForm({
      name: prog.name, code: prog.code, departmentId: prog.departmentId,
      level: prog.level, duration: prog.duration,
      totalSeats: String(prog.totalSeats), admissionFee: String(prog.admissionFee),
      eligibility: prog.eligibility,
      admissionStartDate: prog.admissionStartDate, admissionEndDate: prog.admissionEndDate,
      shifts: prog.shifts, status: prog.status, description: prog.description,
      displayOrder: String(prog.displayOrder), isActive: prog.isActive,
      matricWeight: String(prog.meritCalculation.matricWeight),
      intermediateWeight: String(prog.meritCalculation.intermediateWeight),
      bachelorWeight: String(prog.meritCalculation.bachelorWeight),
      masterWeight: String(prog.meritCalculation.masterWeight),
      entryTestWeight: String(prog.meritCalculation.entryTestWeight),
      interviewWeight: String(prog.meritCalculation.interviewWeight),
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Program name is required';
    if (!form.code.trim()) errors.code = 'Code is required';
    if (!form.departmentId) errors.departmentId = 'Department is required';
    if (!form.duration.trim()) errors.duration = 'Duration is required';
    if (!form.totalSeats || parseInt(form.totalSeats) <= 0) errors.totalSeats = 'Valid seat count is required';
    if (!form.admissionFee || parseInt(form.admissionFee) < 0) errors.admissionFee = 'Valid fee is required';
    if (!form.eligibility.trim()) errors.eligibility = 'Eligibility criteria is required';
    if (isProgramCodeDuplicate(form.code, editing?.id)) errors.code = 'A program with this code already exists';

    const totalWeight = [form.matricWeight, form.intermediateWeight, form.bachelorWeight, form.masterWeight, form.entryTestWeight, form.interviewWeight]
      .reduce((sum, w) => sum + (parseFloat(w) || 0), 0);
    if (Math.abs(totalWeight - 100) > 0.1) errors.meritWeight = `Merit weights must total 100% (currently ${totalWeight}%)`;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const meritCalculation: MeritCalculation = {
      matricWeight: parseFloat(form.matricWeight) || 0,
      intermediateWeight: parseFloat(form.intermediateWeight) || 0,
      bachelorWeight: parseFloat(form.bachelorWeight) || 0,
      masterWeight: parseFloat(form.masterWeight) || 0,
      entryTestWeight: parseFloat(form.entryTestWeight) || 0,
      interviewWeight: parseFloat(form.interviewWeight) || 0,
    };
    const payload = {
      name: form.name, code: form.code, departmentId: form.departmentId,
      level: form.level as ProgramLevel, duration: form.duration,
      totalSeats: parseInt(form.totalSeats), admissionFee: parseInt(form.admissionFee),
      eligibility: form.eligibility,
      admissionStartDate: form.admissionStartDate, admissionEndDate: form.admissionEndDate,
      shifts: form.shifts as ShiftType, status: form.status as ProgramStatus,
      description: form.description, displayOrder: parseInt(form.displayOrder) || 0,
      isActive: form.isActive, meritCalculation,
    };

    if (editing) {
      updateProgram(editing.id, payload);
      addToast({ title: 'Program updated', variant: 'success' });
    } else {
      addProgram(payload);
      addToast({ title: 'Program created', variant: 'success' });
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteProgram(deleteTarget.id);
    addToast({ title: 'Program deleted', variant: 'success' });
    setDeleteTarget(null);
  };

  const totalMeritWeight = [form.matricWeight, form.intermediateWeight, form.bachelorWeight, form.masterWeight, form.entryTestWeight, form.interviewWeight]
    .reduce((s, w) => s + (parseFloat(w) || 0), 0);

  const activeDepts = departments.filter((d) => d.isActive).sort((a, b) => a.displayOrder - b.displayOrder);

  const SortHeader = ({ label, field }: { label: string; field: SortKey }) => (
    <TableHead className="cursor-pointer select-none" onClick={() => toggleSort(field)}>
      <span className="inline-flex items-center gap-1">{label}<ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" /></span>
    </TableHead>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Programs</h1>
          <p className="text-muted-foreground">
            {programs.length} total · {programs.filter((p) => p.status === 'open').length} open · {programs.filter((p) => p.status === 'closed').length} closed
          </p>
        </div>
        <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Program</Button>
      </div>

      {/* Search / Filter bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-[220px]"><SelectValue placeholder="All Departments" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {activeDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-full sm:w-[170px]"><SelectValue placeholder="All Levels" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            {DEGREE_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHeader label="Program" field="name" />
                  <TableHead>Code</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Level</TableHead>
                  <SortHeader label="Seats" field="totalSeats" />
                  <SortHeader label="Fee" field="admissionFee" />
                  <TableHead>Admission</TableHead>
                  <SortHeader label="Status" field="status" />
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No programs found</TableCell></TableRow>
                )}
                {filtered.map((prog) => (
                  <TableRow key={prog.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{prog.name}</p>
                        <p className="text-xs text-muted-foreground">{prog.duration} · {prog.shifts} Shift</p>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{prog.code}</Badge></TableCell>
                    <TableCell className="text-sm">{getDeptName(prog.departmentId)}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{prog.level}</Badge></TableCell>
                    <TableCell>{prog.totalSeats}</TableCell>
                    <TableCell>{formatCurrency(prog.admissionFee)}</TableCell>
                    <TableCell>
                      <div className="text-xs">
                        {prog.admissionStartDate ? (
                          <>
                            <p>Start: {formatDate(prog.admissionStartDate)}</p>
                            <p>End: {formatDate(prog.admissionEndDate)}</p>
                          </>
                        ) : '—'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant={prog.status === 'open' ? 'success' : 'destructive'}>
                          {prog.status === 'open' ? 'Open' : 'Closed'}
                        </Badge>
                        {!prog.isActive && <Badge variant="secondary">Inactive</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" title={prog.status === 'open' ? 'Close Admissions' : 'Open Admissions'}
                          onClick={() => { prog.status === 'open' ? closeAdmissions(prog.id) : openAdmissions(prog.id); addToast({ title: `Admissions ${prog.status === 'open' ? 'closed' : 'opened'}`, variant: 'success' }); }}>
                          {prog.status === 'open' ? <Unlock className="h-4 w-4 text-green-600" /> : <Lock className="h-4 w-4 text-red-600" />}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => openEdit(prog)} title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(prog)} title="Delete">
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
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Program' : 'Add New Program'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update program details and settings.' : 'Configure all details for the new program.'}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="admission">Admission</TabsTrigger>
              <TabsTrigger value="merit">Merit Calc</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Program Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="BS Computer Science" />
                  {formErrors.name && <p className="text-sm text-destructive">{formErrors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Program Code *</Label>
                  <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="BSCS" />
                  {formErrors.code && <p className="text-sm text-destructive">{formErrors.code}</p>}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Department *</Label>
                  <Select value={form.departmentId} onValueChange={(v) => setForm({ ...form, departmentId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                    <SelectContent>
                      {activeDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  {formErrors.departmentId && <p className="text-sm text-destructive">{formErrors.departmentId}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Degree Level *</Label>
                  <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v as ProgramLevel })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DEGREE_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Duration *</Label>
                  <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="4 Years" />
                  {formErrors.duration && <p className="text-sm text-destructive">{formErrors.duration}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Shifts</Label>
                  <Select value={form.shifts} onValueChange={(v) => setForm({ ...form, shifts: v as ShiftType })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morning">Morning</SelectItem>
                      <SelectItem value="Evening">Evening</SelectItem>
                      <SelectItem value="Both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Display Order</Label>
                  <Input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief program description..." />
              </div>
              <div className="flex items-center space-x-2">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} />
                <Label>{form.isActive ? 'Active' : 'Inactive'}</Label>
              </div>
            </TabsContent>

            <TabsContent value="admission" className="space-y-4 mt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Total Seats *</Label>
                  <Input type="number" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} placeholder="120" />
                  {formErrors.totalSeats && <p className="text-sm text-destructive">{formErrors.totalSeats}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Admission Fee (PKR) *</Label>
                  <Input type="number" value={form.admissionFee} onChange={(e) => setForm({ ...form, admissionFee: e.target.value })} placeholder="50000" />
                  {formErrors.admissionFee && <p className="text-sm text-destructive">{formErrors.admissionFee}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Eligibility Criteria *</Label>
                <Textarea rows={2} value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} placeholder="Intermediate with 60% marks" />
                {formErrors.eligibility && <p className="text-sm text-destructive">{formErrors.eligibility}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Admission Start Date</Label>
                  <Input type="date" value={form.admissionStartDate} onChange={(e) => setForm({ ...form, admissionStartDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Admission End Date</Label>
                  <Input type="date" value={form.admissionEndDate} onChange={(e) => setForm({ ...form, admissionEndDate: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Admission Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as ProgramStatus })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="merit" className="space-y-4 mt-4">
              <p className="text-sm text-muted-foreground">Configure how merit scores are calculated. Weights must total 100%.</p>
              {formErrors.meritWeight && <p className="text-sm text-destructive">{formErrors.meritWeight}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Matric Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.matricWeight} onChange={(e) => setForm({ ...form, matricWeight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Intermediate Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.intermediateWeight} onChange={(e) => setForm({ ...form, intermediateWeight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Bachelor Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.bachelorWeight} onChange={(e) => setForm({ ...form, bachelorWeight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Master Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.masterWeight} onChange={(e) => setForm({ ...form, masterWeight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Entry Test Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.entryTestWeight} onChange={(e) => setForm({ ...form, entryTestWeight: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Interview Weight (%)</Label>
                  <Input type="number" min="0" max="100" value={form.interviewWeight} onChange={(e) => setForm({ ...form, interviewWeight: e.target.value })} />
                </div>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-sm font-medium">
                  Total Weight: <span className={Math.abs(totalMeritWeight - 100) < 0.1 ? 'text-green-600' : 'text-red-600'}>
                    {totalMeritWeight}%
                  </span>
                  {Math.abs(totalMeritWeight - 100) < 0.1 && ' ✓'}
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" /> Delete Program
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
              {deleteTarget && getApplicantCountForProgram(deleteTarget.id) > 0 && (
                <span className="block mt-2 text-red-600 dark:text-red-400 font-medium">
                  ⚠️ This program has {getApplicantCountForProgram(deleteTarget.id)} applications. Consider closing admissions instead.
                </span>
              )}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
