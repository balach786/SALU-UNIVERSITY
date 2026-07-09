import { useState, useMemo } from 'react';
import { Trophy, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { getStatusColor, getStatusLabel } from '@/lib/utils';
import { useAcademicStore } from '@/store/academic-store';
import type { MeritListEntry } from '@/types';

const demoMeritList: MeritListEntry[] = Array.from({ length: 20 }, (_, i) => ({
  id: String(i + 1),
  programId: 'prog-1',
  applicantId: String(i + 1),
  applicationId: `ADM-2026-${(1000 + i).toString()}`,
  meritScore: 95 - i * 2.5,
  meritRank: i + 1,
  listNumber: 1,
  status: i < 120 ? 'selected' : i < 140 ? 'waitlisted' : 'not_selected',
  createdAt: new Date().toISOString(),
}));

export default function MeritListPage() {
  const { programs, departments } = useAcademicStore();
  const activePrograms = programs.filter((p) => p.isActive);
  const [selectedProgram, setSelectedProgram] = useState(activePrograms[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  const meritList = useMemo(() =>
    demoMeritList.map((e) => ({ ...e, programId: selectedProgram })),
    [selectedProgram]
  );

  const filtered = meritList.filter(
    (entry) =>
      entry.applicationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.meritRank.toString().includes(searchQuery)
  );

  const selectedProg = programs.find((p) => p.id === selectedProgram);
  const selectedDept = selectedProg ? departments.find((d) => d.id === selectedProg.departmentId) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Merit List</h1>
        <p className="text-muted-foreground">Check your merit position for applied programs</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedProgram} onValueChange={setSelectedProgram}>
              <SelectTrigger className="flex-1"><SelectValue placeholder="Select Program" /></SelectTrigger>
              <SelectContent>
                {activePrograms.sort((a, b) => a.displayOrder - b.displayOrder).map((prog) => (
                  <SelectItem key={prog.id} value={prog.id}>
                    {prog.name} — {prog.level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search by application ID or rank..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Merit Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Merit List — {selectedProg?.name || 'Program'}
            {selectedDept && <span className="text-sm font-normal text-muted-foreground">({selectedDept.name})</span>}
          </CardTitle>
          {selectedProg && (
            <div className="text-sm text-muted-foreground">
              {selectedProg.totalSeats} seats · {selectedProg.shifts} shift · Merit: {selectedProg.meritCalculation.intermediateWeight}% Intermediate + {selectedProg.meritCalculation.matricWeight}% Matric + {selectedProg.meritCalculation.entryTestWeight}% Entry Test
            </div>
          )}
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Application ID</TableHead>
                <TableHead>Merit Score</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-semibold">#{entry.meritRank}</TableCell>
                  <TableCell>{entry.applicationId}</TableCell>
                  <TableCell className="font-medium">{entry.meritScore.toFixed(2)}%</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(entry.status)}>{getStatusLabel(entry.status)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No entries found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
