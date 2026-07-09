import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/empty-state';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import { CheckCircle2, Circle, Clock, FileCheck, CreditCard, Award, XCircle } from 'lucide-react';
import type { Application } from '@/types';

const statusSteps = [
  { status: 'draft', label: 'Draft', icon: Circle },
  { status: 'submitted', label: 'Submitted', icon: Clock },
  { status: 'under_review', label: 'Under Review', icon: FileCheck },
  { status: 'documents_verified', label: 'Docs Verified', icon: CheckCircle2 },
  { status: 'fee_pending', label: 'Fee Pending', icon: CreditCard },
  { status: 'fee_paid', label: 'Fee Paid', icon: CheckCircle2 },
  { status: 'merit_listed', label: 'Merit Listed', icon: Award },
  { status: 'admitted', label: 'Admitted', icon: CheckCircle2 },
];

export default function ApplicationStatusPage() {
  const { applications } = useAppStore();
  const { getProgramById, getDepartmentById } = useAcademicStore();

  const getStepIndex = (status: Application['status']): number => {
    const idx = statusSteps.findIndex((s) => s.status === status);
    return idx >= 0 ? idx : 0;
  };

  if (applications.length === 0) {
    return (
      <EmptyState
        title="No Applications"
        description="You haven't submitted any applications yet."
        actionLabel="Start Application"
        actionLink="/apply/program"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Application Status</h1>
        <p className="text-muted-foreground">Track the progress of your applications</p>
      </div>

      <div className="space-y-4">
        {applications.map((app: Application) => {
          const currentIndex = getStepIndex(app.status);
          return (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{app.applicationNumber}</CardTitle>
                  <Badge className={getStatusColor(app.status)}>
                    {getStatusLabel(app.status)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {(() => { const prog = getProgramById(app.programId); const dept = getDepartmentById(app.departmentId); return prog ? `${prog.name}${dept ? ` — ${dept.name}` : ''}` : `Program: ${app.programId}`; })()} • {app.shift} Shift
                </p>
                <p className="text-xs text-muted-foreground">
                  Created: {formatDate(app.createdAt)}
                </p>
              </CardHeader>
              <CardContent>
                {/* Progress Steps */}
                <div className="flex items-center justify-between overflow-x-auto pb-2">
                  {statusSteps.map((step, index) => {
                    const isCompleted = index <= currentIndex && app.status !== 'rejected';
                    const isCurrent = index === currentIndex;
                    const StepIcon = step.icon;
                    return (
                      <div key={step.status} className="flex flex-col items-center min-w-[60px]">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                            isCompleted
                              ? 'border-green-500 bg-green-500 text-white'
                              : isCurrent
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-muted-foreground/30 text-muted-foreground'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <StepIcon className="h-4 w-4" />
                          )}
                        </div>
                        <span className="mt-1 text-[10px] sm:text-xs text-center text-muted-foreground">
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {app.status === 'rejected' && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950 text-sm">
                    <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
                      <XCircle className="h-4 w-4" />
                      <span className="font-medium">Application Rejected</span>
                    </div>
                    {app.remarks && <p className="mt-1 text-red-600 dark:text-red-400">{app.remarks}</p>}
                  </div>
                )}

                {app.remarks && app.status !== 'rejected' && (
                  <p className="mt-4 text-sm text-muted-foreground">Remarks: {app.remarks}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
