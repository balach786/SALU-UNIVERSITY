import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { StepIndicator } from '@/components/shared/step-indicator';
import { APPLICATION_STEPS } from '@/lib/constants';
import { useToast } from '@/components/ui/toast';
import { useAppStore } from '@/store/app-store';
import { applicantApi } from '@/api/applicants';

export default function ApplicationSubmitPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { currentApplication, setCurrentApplication, applications, setApplications } = useAppStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!agreed) {
      addToast({ title: 'Please accept the declaration', variant: 'warning' });
      return;
    }
    setIsSubmitting(true);
    try {
      if (currentApplication) {
        const response = await applicantApi.submitApplication(currentApplication.id);
        if (response.success && response.data) {
          setCurrentApplication(response.data);
          setApplications(applications.map((a) => a.id === response.data!.id ? response.data! : a));
        } else {
          // Demo mode
          const updated = {
            ...currentApplication,
            status: 'submitted' as const,
            submittedAt: new Date().toISOString(),
          };
          setCurrentApplication(updated);
          setApplications(applications.map((a) => a.id === updated.id ? updated : a));
        }
      }
      setSubmitted(true);
      addToast({ title: 'Application submitted successfully!', variant: 'success' });
    } catch {
      addToast({ title: 'Submission failed', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] max-w-lg mx-auto text-center">
        <div className="rounded-full bg-green-100 p-4 mb-4 dark:bg-green-900">
          <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-2xl font-bold">Application Submitted!</h1>
        <p className="mt-2 text-muted-foreground">
          Your application <strong>{currentApplication?.applicationNumber}</strong> has been submitted successfully.
          You will receive updates via email and notifications.
        </p>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => navigate('/applications')}>View Applications</Button>
          <Button variant="outline" onClick={() => navigate('/fee-challan')}>Download Fee Challan</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Submit Application</h1>
        <p className="text-muted-foreground">Review and submit your application</p>
      </div>

      <StepIndicator
        steps={APPLICATION_STEPS.map((s) => ({ id: s.id, label: s.label }))}
        currentStep={6}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Important Declaration
          </CardTitle>
          <CardDescription>Please read carefully before submitting</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4 text-sm space-y-2">
            <p>I hereby declare that:</p>
            <ol className="list-decimal ml-4 space-y-1">
              <li>All the information provided in this application is true and correct to the best of my knowledge.</li>
              <li>I have uploaded all required documents and they are authentic.</li>
              <li>I understand that any false information may lead to cancellation of my admission.</li>
              <li>I agree to abide by the rules and regulations of Shah Abdul Latif University, Shahdadkot Campus.</li>
              <li>I understand that the application fee is non-refundable.</li>
              <li>I have read and understood the admission policy and eligibility criteria for the applied program.</li>
            </ol>
          </div>

          <div className="flex items-start space-x-3">
            <Checkbox
              id="declaration"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
            />
            <Label htmlFor="declaration" className="text-sm leading-relaxed">
              I have read and agree to the above declaration. I confirm that all information provided is accurate and complete.
            </Label>
          </div>

          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-950 text-sm">
            <p className="font-medium text-yellow-800 dark:text-yellow-200">⚠️ Note:</p>
            <p className="text-yellow-700 dark:text-yellow-300 mt-1">
              After submission, you will not be able to edit your application. Please ensure all information is correct before submitting.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => navigate('/apply/preview')}>
          Back to Preview
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting || !agreed}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...
            </>
          ) : (
            'Submit Application'
          )}
        </Button>
      </div>
    </div>
  );
}
