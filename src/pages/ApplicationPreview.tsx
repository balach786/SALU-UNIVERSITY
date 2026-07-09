import { useNavigate } from 'react-router-dom';
import { FileText, User, GraduationCap, Upload, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { StepIndicator } from '@/components/shared/step-indicator';
import { APPLICATION_STEPS, DOCUMENT_TYPE_LABELS } from '@/lib/constants';
import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { getStatusLabel, formatPercentage } from '@/lib/utils';

export default function ApplicationPreviewPage() {
  const navigate = useNavigate();
  const { currentApplication, applicant } = useAppStore();
  const { getProgramById, getDepartmentById } = useAcademicStore();

  const app = currentApplication;

  if (!app) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-lg font-semibold">No Application Found</h2>
        <p className="text-muted-foreground mb-4">Start a new application first</p>
        <Button onClick={() => navigate('/apply/program')}>Start Application</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Application Preview</h1>
        <p className="text-muted-foreground">Review your application before submission</p>
      </div>

      <StepIndicator
        steps={APPLICATION_STEPS.map((s) => ({ id: s.id, label: s.label }))}
        currentStep={5}
      />

      {/* Application Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Application Details
            </span>
            <Badge variant="outline">{app.applicationNumber}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div><span className="text-muted-foreground">Status:</span> <Badge className="ml-2">{getStatusLabel(app.status)}</Badge></div>
            <div><span className="text-muted-foreground">Program:</span> {(() => { const prog = getProgramById(app.programId); return prog ? prog.name : app.programId; })()}</div>
            <div><span className="text-muted-foreground">Department:</span> {(() => { const dept = getDepartmentById(app.departmentId); return dept ? dept.name : app.departmentId; })()}</div>
            <div><span className="text-muted-foreground">Shift:</span> {app.shift}</div>
            <div><span className="text-muted-foreground">Self-Financed:</span> {app.isSelfFinanced ? 'Yes' : 'No'}</div>
            <div><span className="text-muted-foreground">Created:</span> {new Date(app.createdAt).toLocaleDateString()}</div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" /> Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {applicant ? (
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div><span className="text-muted-foreground">Name:</span> {applicant.firstName} {applicant.lastName}</div>
              <div><span className="text-muted-foreground">CNIC:</span> {applicant.cnic}</div>
              <div><span className="text-muted-foreground">DOB:</span> {applicant.dob}</div>
              <div><span className="text-muted-foreground">Gender:</span> {applicant.gender}</div>
              <div><span className="text-muted-foreground">Phone:</span> {applicant.phone}</div>
              <div><span className="text-muted-foreground">Email:</span> {applicant.email}</div>
              <div className="sm:col-span-2"><span className="text-muted-foreground">Address:</span> {applicant.address}, {applicant.city}, {applicant.province}</div>
              <div><span className="text-muted-foreground">Father:</span> {applicant.fatherName}</div>
              <div><span className="text-muted-foreground">Father CNIC:</span> {applicant.fatherCnic}</div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Profile not completed yet. <Button variant="link" onClick={() => navigate('/profile')} className="h-auto p-0 text-sm">Complete Profile</Button></p>
          )}
        </CardContent>
      </Card>

      {/* Qualifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" /> Academic Qualifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {app.previousQualification.length > 0 ? (
            <div className="space-y-3">
              {app.previousQualification.map((q) => (
                <div key={q.id} className="rounded-lg border p-3">
                  <div className="grid gap-2 sm:grid-cols-5 text-sm">
                    <div><span className="text-muted-foreground">Degree:</span> {q.degree}</div>
                    <div><span className="text-muted-foreground">Board:</span> {q.board}</div>
                    <div><span className="text-muted-foreground">Year:</span> {q.passingYear}</div>
                    <div><span className="text-muted-foreground">Marks:</span> {q.obtainedMarks}/{q.totalMarks}</div>
                    <div><span className="text-muted-foreground">Percentage:</span> {formatPercentage(q.percentage)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No qualifications added</p>
          )}
        </CardContent>
      </Card>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" /> Uploaded Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          {app.documents.length > 0 ? (
            <div className="space-y-2">
              {app.documents.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>{DOCUMENT_TYPE_LABELS[d.documentType]}</span>
                  </div>
                  <Badge variant="success">Uploaded</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No documents uploaded</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => navigate('/apply/documents')}>
          Back to Edit
        </Button>
        <Button onClick={() => navigate('/apply/submit')}>
          Proceed to Submit
        </Button>
      </div>
    </div>
  );
}
