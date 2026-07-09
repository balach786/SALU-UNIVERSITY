import { useState } from 'react';
import { Search, GraduationCap, Calendar, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAcademicStore } from '@/store/academic-store';
import { DEGREE_LEVELS } from '@/lib/constants';

export default function ProgramsPage() {
  const { departments, programs } = useAcademicStore();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  const activeDepts = departments.filter((d) => d.isActive);
  const activePrograms = programs.filter((p) => p.isActive);

  const filtered = activePrograms.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase());
    const matchLevel = levelFilter === 'all' || p.level === levelFilter;
    const matchDept = deptFilter === 'all' || p.departmentId === deptFilter;
    return matchSearch && matchLevel && matchDept;
  });

  const getDeptName = (id: string) => departments.find((d) => d.id === id)?.name || '';
  const getDeptShortName = (id: string) => departments.find((d) => d.id === id)?.shortName || '';

  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold">Our Programs</h1>
          <p className="mt-2 text-muted-foreground">Explore programs offered by Shah Abdul Latif University, Shahdadkot Campus</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {activePrograms.length} programs · {activePrograms.filter((p) => p.status === 'open').length} currently open for admission
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 max-w-3xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search programs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {DEGREE_LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Department" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {activeDepts.sort((a, b) => a.displayOrder - b.displayOrder).map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Programs Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((program) => {
            const isClosed = program.status === 'closed';
            const deadlinePassed = program.admissionEndDate ? new Date(program.admissionEndDate) < new Date() : false;
            return (
              <Card key={program.id} className={`hover:shadow-lg transition-shadow ${isClosed ? 'opacity-75' : ''}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <Badge variant={program.status === 'open' ? 'success' : 'destructive'}>
                        {program.status === 'open' ? 'Open' : 'Closed'}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">{program.level}</Badge>
                    </div>
                  </div>
                  <CardTitle className="text-lg mt-2">{program.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">{getDeptName(program.departmentId)} · {getDeptShortName(program.departmentId)}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {program.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{program.description}</p>
                  )}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-muted-foreground">Duration:</span> {program.duration}</div>
                    <div><span className="text-muted-foreground">Seats:</span> {program.totalSeats}</div>
                    <div><span className="text-muted-foreground">Fee:</span> {formatCurrency(program.admissionFee)}/sem</div>
                    <div><span className="text-muted-foreground">Shift:</span> {program.shifts}</div>
                  </div>
                  <p className="text-sm text-muted-foreground"><span className="font-medium">Eligibility:</span> {program.eligibility}</p>
                  {program.admissionStartDate && program.admissionEndDate && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(program.admissionStartDate)} — {formatDate(program.admissionEndDate)}
                    </div>
                  )}
                  <Link to="/register">
                    <Button className="w-full mt-2" size="sm" disabled={isClosed || deadlinePassed}>
                      {isClosed || deadlinePassed ? (
                        <><Lock className="mr-1 h-3 w-3" /> Admissions Closed</>
                      ) : 'Apply Now'}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <GraduationCap className="h-12 w-12 mx-auto mb-4" />
            <p>No programs found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
