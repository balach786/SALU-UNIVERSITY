import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StepIndicator } from '@/components/shared/step-indicator';
import { APPLICATION_STEPS } from '@/lib/constants';
import { useToast } from '@/components/ui/toast';
import { useAppStore } from '@/store/app-store';
import { calculatePercentage, formatPercentage } from '@/lib/utils';
import type { Qualification } from '@/types';

export default function QualificationsPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { currentApplication, setCurrentApplication } = useAppStore();
  const [qualifications, setQualifications] = useState<Qualification[]>(
    currentApplication?.previousQualification || []
  );
  const [isLoading, setIsLoading] = useState(false);

  // Form state for new qualification
  const [degree, setDegree] = useState('');
  const [board, setBoard] = useState('');
  const [passingYear, setPassingYear] = useState('');
  const [obtainedMarks, setObtainedMarks] = useState('');
  const [totalMarks, setTotalMarks] = useState('');

  const addQualification = () => {
    if (!degree || !board || !passingYear || !obtainedMarks || !totalMarks) {
      addToast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    const obtained = parseFloat(obtainedMarks);
    const total = parseFloat(totalMarks);
    if (obtained > total) {
      addToast({ title: 'Obtained marks cannot exceed total marks', variant: 'destructive' });
      return;
    }

    const newQual: Qualification = {
      id: Date.now().toString(),
      applicationId: currentApplication?.id || '',
      degree,
      board,
      passingYear,
      obtainedMarks: obtained,
      totalMarks: total,
      percentage: calculatePercentage(obtained, total),
      grade: getGrade(calculatePercentage(obtained, total)),
    };

    setQualifications([...qualifications, newQual]);
    setDegree('');
    setBoard('');
    setPassingYear('');
    setObtainedMarks('');
    setTotalMarks('');
  };

  const removeQualification = (id: string) => {
    setQualifications(qualifications.filter((q) => q.id !== id));
  };

  const handleContinue = () => {
    if (qualifications.length === 0) {
      addToast({ title: 'Please add at least one qualification', variant: 'warning' });
      return;
    }
    setIsLoading(true);
    if (currentApplication) {
      setCurrentApplication({
        ...currentApplication,
        previousQualification: qualifications,
      });
    }
    addToast({ title: 'Qualifications saved', variant: 'success' });
    navigate('/apply/documents');
    setIsLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Academic Qualifications</h1>
        <p className="text-muted-foreground">Add your previous academic records</p>
      </div>

      <StepIndicator
        steps={APPLICATION_STEPS.map((s) => ({ id: s.id, label: s.label }))}
        currentStep={3}
      />

      {/* Add Qualification Form */}
      <Card>
        <CardHeader>
          <CardTitle>Add Qualification</CardTitle>
          <CardDescription>Enter details of your academic qualifications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label>Degree / Exam *</Label>
              <Input
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="e.g., Matric, FSc, BSc"
              />
            </div>
            <div className="space-y-2">
              <Label>Board / University *</Label>
              <Input
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                placeholder="e.g., BISE Larkana"
              />
            </div>
            <div className="space-y-2">
              <Label>Passing Year *</Label>
              <Input
                value={passingYear}
                onChange={(e) => setPassingYear(e.target.value)}
                placeholder="e.g., 2023"
              />
            </div>
            <div className="space-y-2">
              <Label>Obtained Marks *</Label>
              <Input
                type="number"
                value={obtainedMarks}
                onChange={(e) => setObtainedMarks(e.target.value)}
                placeholder="850"
              />
            </div>
            <div className="space-y-2">
              <Label>Total Marks *</Label>
              <Input
                type="number"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                placeholder="1100"
              />
            </div>
            <div className="flex items-end">
              <Button type="button" onClick={addQualification} className="w-full">
                <Plus className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Qualifications List */}
      {qualifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Added Qualifications ({qualifications.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {qualifications.map((q) => (
                <div key={q.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div className="grid gap-1 sm:grid-cols-5 sm:gap-4 flex-1 text-sm">
                    <div>
                      <span className="text-muted-foreground text-xs">Degree</span>
                      <p className="font-medium">{q.degree}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Board</span>
                      <p>{q.board}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Year</span>
                      <p>{q.passingYear}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Marks</span>
                      <p>{q.obtainedMarks}/{q.totalMarks}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-xs">Percentage</span>
                      <p className="font-semibold text-primary">{formatPercentage(q.percentage)}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQualification(q.id)}
                    className="text-destructive hover:text-destructive shrink-0 ml-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => navigate('/apply/program')}>
          Back
        </Button>
        <Button onClick={handleContinue} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue to Documents
        </Button>
      </div>
    </div>
  );
}

function getGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B';
  if (percentage >= 60) return 'C';
  if (percentage >= 50) return 'D';
  return 'F';
}
