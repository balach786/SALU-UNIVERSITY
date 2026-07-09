import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { getStatusColor, getStatusLabel, formatDate, formatCurrency } from '@/lib/utils';
import type { Application } from '@/types';

export default function ApplicationsPage() {
  const { applications } = useAppStore();
  const { getProgramById, getDepartmentById } = useAcademicStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Applications</h1>
          <p className="text-muted-foreground">Track all your admission applications</p>
        </div>
        <Link to="/apply/program">
          <Button>New Application</Button>
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No Applications"
          description="You haven't submitted any applications yet. Start by applying to a program."
          actionLabel="New Application"
          actionLink="/apply/program"
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app: Application) => (
            <Card key={app.id}>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{app.applicationNumber}</h3>
                      <Badge className={getStatusColor(app.status)}>
                        {getStatusLabel(app.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {(() => { const prog = getProgramById(app.programId); const dept = getDepartmentById(app.departmentId); return prog ? `${prog.name}${dept ? ` — ${dept.name}` : ''}` : `Program: ${app.programId}`; })()} • {app.shift} Shift
                      {app.isSelfFinanced && ' • Self-Financed'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created: {formatDate(app.createdAt)}
                      {app.submittedAt && ` • Submitted: ${formatDate(app.submittedAt)}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {app.status === 'draft' && (
                      <Link to="/apply/personal">
                        <Button variant="outline" size="sm">Continue</Button>
                      </Link>
                    )}
                    <Link to={`/application-status`}>
                      <Button variant="outline" size="sm">
                        <Eye className="mr-1 h-4 w-4" /> View
                      </Button>
                    </Link>
                    {(app.status === 'fee_pending' || app.status === 'submitted') && (
                      <Link to="/fee-challan">
                        <Button size="sm">Fee Challan</Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
