import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, AlertCircle, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { StepIndicator } from '@/components/shared/step-indicator';
import { APPLICATION_STEPS } from '@/lib/constants';
import { useToast } from '@/components/ui/toast';
import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { formatCurrency, formatDate } from '@/lib/utils';
import { applicantApi } from '@/api/applicants';
import type { Application, ShiftType } from '@/types';

const personalSchema = z.object({
  shift: z.enum(['Morning', 'Evening']),
  isSelfFinanced: z.boolean(),
});

export default function AdmissionFormPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { applications, setApplications, setCurrentApplication } = useAppStore();
  const {
    getActiveDepartments, getOpenProgramsByDepartment,
    getDepartmentById, getProgramById,
  } = useAcademicStore();

  const [isLoading, setIsLoading] = useState(false);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedProg, setSelectedProg] = useState('');

  const { register, handleSubmit, setValue, watch } = useForm({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      shift: 'Morning' as const,
      isSelfFinanced: false,
    },
  });

  const activeDepartments = getActiveDepartments();
  const availablePrograms = selectedDept ? getOpenProgramsByDepartment(selectedDept) : [];
  const selectedProgram = selectedProg ? getProgramById(selectedProg) : null;
  const selectedDepartment = selectedDept ? getDepartmentById(selectedDept) : null;

  // Check if admission deadline has passed
  const isDeadlinePassed = selectedProgram?.admissionEndDate
    ? new Date(selectedProgram.admissionEndDate) < new Date()
    : false;

  // Check available shifts
  const availableShifts = (): ('Morning' | 'Evening')[] => {
    if (!selectedProgram) return ['Morning'];
    if (selectedProgram.shifts === 'Both') return ['Morning', 'Evening'];
    return [selectedProgram.shifts];
  };

  const onSubmit = async (data: { shift: 'Morning' | 'Evening'; isSelfFinanced: boolean }) => {
    if (!selectedProg) {
      addToast({ title: 'Please select a program', variant: 'destructive' });
      return;
    }

    if (isDeadlinePassed) {
      addToast({ title: 'Admission deadline has passed for this program', variant: 'destructive' });
      return;
    }

    // Validate shift
    const shifts = availableShifts();
    if (!shifts.includes(data.shift)) {
      addToast({ title: `This program only offers ${shifts.join('/')} shift`, variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const applicationData: Partial<Application> = {
        programId: selectedProg,
        departmentId: selectedDept,
        shift: data.shift,
        isSelfFinanced: data.isSelfFinanced,
        status: 'draft',
      };
      const response = await applicantApi.createApplication(applicationData);
      if (response.success && response.data) {
        setCurrentApplication(response.data);
        setApplications([...applications, response.data]);
        addToast({ title: 'Application created', variant: 'success' });
        navigate('/apply/qualifications');
      } else {
        // Create demo application
        const demoApp: Application = {
          id: Date.now().toString(),
          applicantId: '',
          programId: selectedProg,
          departmentId: selectedDept,
          status: 'draft',
          applicationNumber: `ADM-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
          shift: data.shift,
          isSelfFinanced: data.isSelfFinanced,
          previousQualification: [],
          documents: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setCurrentApplication(demoApp);
        setApplications([...applications, demoApp]);
        addToast({ title: 'Application created', variant: 'success' });
        navigate('/apply/qualifications');
      }
    } catch {
      addToast({ title: 'Something went wrong', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">New Application</h1>
        <p className="text-muted-foreground">Select your desired program to begin</p>
      </div>

      <StepIndicator
        steps={APPLICATION_STEPS.map((s) => ({ id: s.id, label: s.label }))}
        currentStep={1}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Program Selection</CardTitle>
            <CardDescription>Choose the department and program you wish to apply for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Department Select */}
            <div className="space-y-2">
              <Label>Department *</Label>
              <Select value={selectedDept} onValueChange={(v) => { setSelectedDept(v); setSelectedProg(''); }}>
                <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                <SelectContent>
                  {activeDepartments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedDepartment?.description && (
                <p className="text-xs text-muted-foreground">{selectedDepartment.description}</p>
              )}
            </div>

            {/* Program Select */}
            <div className="space-y-2">
              <Label>Program *</Label>
              <Select value={selectedProg} onValueChange={setSelectedProg} disabled={!selectedDept}>
                <SelectTrigger>
                  <SelectValue placeholder={selectedDept ? 'Select Program' : 'Select a department first'} />
                </SelectTrigger>
                <SelectContent>
                  {availablePrograms.length === 0 && selectedDept && (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No open programs available in this department
                    </div>
                  )}
                  {availablePrograms.map((prog) => (
                    <SelectItem key={prog.id} value={prog.id}>
                      {prog.name} ({prog.level})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Selected Program Info */}
            {selectedProgram && (
              <div className="rounded-lg border p-4 bg-muted/30 space-y-3">
                <h4 className="font-semibold text-sm">{selectedProgram.name}</h4>
                {selectedProgram.description && (
                  <p className="text-sm text-muted-foreground">{selectedProgram.description}</p>
                )}
                <div className="grid gap-2 sm:grid-cols-3 text-sm">
                  <div><span className="text-muted-foreground">Duration:</span> {selectedProgram.duration}</div>
                  <div><span className="text-muted-foreground">Seats:</span> {selectedProgram.totalSeats}</div>
                  <div><span className="text-muted-foreground">Fee:</span> {formatCurrency(selectedProgram.admissionFee)}/sem</div>
                  <div><span className="text-muted-foreground">Level:</span> {selectedProgram.level}</div>
                  <div><span className="text-muted-foreground">Shift:</span> {selectedProgram.shifts}</div>
                  <div><span className="text-muted-foreground">Department:</span> {selectedDepartment?.name}</div>
                </div>
                <div className="text-sm"><span className="text-muted-foreground">Eligibility:</span> {selectedProgram.eligibility}</div>
                {selectedProgram.admissionStartDate && selectedProgram.admissionEndDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Admission Period:</span>{' '}
                    {formatDate(selectedProgram.admissionStartDate)} — {formatDate(selectedProgram.admissionEndDate)}
                  </div>
                )}
                {isDeadlinePassed && (
                  <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 font-medium">
                    <AlertCircle className="h-4 w-4" />
                    Admission deadline has passed
                  </div>
                )}
              </div>
            )}

            {/* Shift Selection */}
            <div className="space-y-2">
              <Label>Shift *</Label>
              <RadioGroup
                value={watch('shift')}
                onValueChange={(v) => setValue('shift', v as 'Morning' | 'Evening')}
                className="flex gap-4"
              >
                {availableShifts().map((shift) => (
                  <div key={shift} className="flex items-center space-x-2">
                    <RadioGroupItem value={shift} id={shift.toLowerCase()} />
                    <Label htmlFor={shift.toLowerCase()}>{shift}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="selfFinanced"
                className="h-4 w-4 rounded border-gray-300"
                onChange={(e) => setValue('isSelfFinanced', e.target.checked)}
              />
              <Label htmlFor="selfFinanced">Apply as Self-Financed Candidate</Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end mt-6">
          <Button type="submit" disabled={isLoading || isDeadlinePassed}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Continue to Qualifications
          </Button>
        </div>
      </form>
    </div>
  );
}
