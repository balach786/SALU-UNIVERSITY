import { useState } from 'react';
import { Download, Trophy, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { getStatusColor, getStatusLabel } from '@/lib/utils';
import { useAcademicStore } from '@/store/academic-store';
import type { MeritListEntry } from '@/types';

const demoMeritList: MeritListEntry[] = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  programId: '1',
  applicantId: String(i + 1),
  applicationId: `ADM-2026-${(1001 + i).toString()}`,
  meritScore: parseFloat((95.5 - i * 1.8).toFixed(2)),
  meritRank: i + 1,
  listNumber: 1,
  status: i < 15 ? 'selected' as const : i < 20 ? 'waitlisted' as const : 'not_selected' as const,
  createdAt: new Date().toISOString(),
}));

export default function AdminMeritListsPage() {
  const { programs } = useAcademicStore();
  const programList = programs.filter((p) => p.isActive);
  const [selectedProgram, setSelectedProgram] = useState(programList[0]?.id || '1');
  const [meritList, setMeritList] = useState<MeritListEntry[]>(demoMeritList);
  const [isGenerating, setIsGenerating] = useState(false);
  const { addToast } = useToast();

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise((r) => setTimeout(r, 2000));
    const newList: MeritListEntry[] = Array.from({ length: 30 }, (_, i) => ({
      id: `new-${i}`,
      programId: selectedProgram,
      applicantId: `app-${i}`,
      applicationId: `ADM-2026-${(2001 + i)}`,
      meritScore: parseFloat((96 - i * 2).toFixed(2)),
      meritRank: i + 1,
      listNumber: 2,
      status: i < 20 ? 'selected' as const : i < 25 ? 'waitlisted' as const : 'not_selected' as const,
      createdAt: new Date().toISOString(),
    }));
    setMeritList(newList);
    setIsGenerating(false);
    addToast({ title: 'Merit list generated successfully', variant: 'success' });
  };

  const selectedCount = meritList.filter((m) => m.status === 'selected').length;
  const waitlistedCount = meritList.filter((m) => m.status === 'waitlisted').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Merit Lists</h1>
          <p className="text-muted-foreground">Generate and manage merit lists</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export</Button>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isGenerating ? 'Generating...' : 'Generate Merit List'}
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={selectedProgram} onValueChange={setSelectedProgram}>
          <SelectTrigger className="w-full sm:w-[280px]">
            <SelectValue placeholder="Select Program" />
          </SelectTrigger>
          <SelectContent>
            {programList.map((p) => (
              <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Badge variant="success">Selected: {selectedCount}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="warning">Waitlisted: {waitlistedCount}</Badge>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Trophy className="h-5 w-5 text-yellow-500" />
            {programList.find((p) => p.id === selectedProgram)?.name} — Merit List #{meritList[0]?.listNumber || 1}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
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
              {meritList.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-semibold">#{entry.meritRank}</TableCell>
                  <TableCell>{entry.applicationId}</TableCell>
                  <TableCell className="font-medium">{entry.meritScore}%</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(entry.status)}>{getStatusLabel(entry.status)}</Badge>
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
