import { useState } from 'react';
import { Download, Printer, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/shared/empty-state';
import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { formatCurrency, formatDate, generateChallanNumber } from '@/lib/utils';
import type { Payment } from '@/types';

const demoPayment: Payment = {
  id: '1',
  applicationId: '1',
  applicantId: '1',
  challanNumber: generateChallanNumber(),
  amount: 1500,
  bankName: 'National Bank of Pakistan',
  accountNumber: '1234-5678-9012-3456',
  status: 'pending',
  createdAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
};

export default function FeeChallanPage() {
  const { applications, applicant } = useAppStore();
  const { programs, departments, getProgramById, getDepartmentById } = useAcademicStore();
  const [payment] = useState<Payment>(demoPayment);

  const feeApps = applications.filter(
    (a) => a.status === 'fee_pending' || a.status === 'submitted'
  );

  const firstApp = feeApps[0];
  const program = firstApp ? getProgramById(firstApp.programId) : null;
  const department = firstApp ? getDepartmentById(firstApp.departmentId) : null;

  // Use program's admission fee if available
  const processingFee = 1500;
  const programFee = program?.admissionFee || 0;
  const totalFee = processingFee + programFee;

  const handlePrint = () => { window.print(); };

  const handleDownload = () => {
    const content = `
SHAH ABDUL LATIF UNIVERSITY, SHAHDADKOT CAMPUS
Chairman: Roshan Ali Umrani
ADMISSION FEE CHALLAN
======================

Challan Number: ${payment.challanNumber}
Date: ${formatDate(payment.createdAt)}
Expiry: ${formatDate(payment.expiresAt)}

APPLICANT DETAILS
-----------------
Name: ${applicant ? `${applicant.firstName} ${applicant.lastName}` : 'N/A'}
CNIC: ${applicant?.cnic || 'N/A'}
Application: ${firstApp?.applicationNumber || 'N/A'}
Program: ${program?.name || 'N/A'}
Department: ${department?.name || 'N/A'}

FEE DETAILS
-----------
Application Processing Fee: ${formatCurrency(processingFee)}
Program Admission Fee: ${formatCurrency(programFee)}
----------------------------
Total: ${formatCurrency(totalFee)}

BANK DETAILS
------------
Bank: ${payment.bankName}
Account: ${payment.accountNumber}

INSTRUCTIONS
------------
1. Deposit fee at any branch of ${payment.bankName}
2. Keep the original challan as proof of payment
3. Upload the paid challan on the portal
4. This challan expires on ${formatDate(payment.expiresAt)}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `challan-${payment.challanNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Fee Challan</h1>
        <p className="text-muted-foreground">Download and pay your application processing fee</p>
      </div>

      {feeApps.length === 0 ? (
        <EmptyState
          title="No Fee Pending"
          description="You don't have any applications requiring fee payment at this time."
          icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        />
      ) : (
        <>
          <Card className="print:border-2" id="challan-print">
            <CardHeader className="bg-primary text-primary-foreground print:bg-white print:text-black">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-primary-foreground print:text-black">Shah Abdul Latif University, Shahdadkot Campus</CardTitle>
                  <p className="text-primary-foreground/80 text-sm print:text-gray-600">Admission Fee Challan</p>
                  <p className="text-primary-foreground/60 text-xs print:text-gray-500">Chairman: Roshan Ali Umrani</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">Challan #: <strong>{payment.challanNumber}</strong></p>
                  <p className="text-sm">Date: {formatDate(payment.createdAt)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div>
                <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase">Applicant Details</h3>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  <div><span className="text-muted-foreground">Name:</span> {applicant ? `${applicant.firstName} ${applicant.lastName}` : 'N/A'}</div>
                  <div><span className="text-muted-foreground">CNIC:</span> {applicant?.cnic || 'N/A'}</div>
                  <div><span className="text-muted-foreground">Application:</span> {firstApp?.applicationNumber}</div>
                  <div><span className="text-muted-foreground">Program:</span> {program?.name || firstApp?.programId}</div>
                  {department && <div className="sm:col-span-2"><span className="text-muted-foreground">Department:</span> {department.name}</div>}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase">Fee Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Application Processing Fee</span>
                    <span>{formatCurrency(processingFee)}</span>
                  </div>
                  {programFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Program Admission Fee ({program?.name})</span>
                      <span>{formatCurrency(programFee)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(totalFee)}</span>
                  </div>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase">Bank Details</h3>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  <div><span className="text-muted-foreground">Bank:</span> {payment.bankName}</div>
                  <div><span className="text-muted-foreground">Account #:</span> {payment.accountNumber}</div>
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase">Instructions</h3>
                <ol className="list-decimal ml-4 space-y-1 text-sm text-muted-foreground">
                  <li>Deposit the fee at any branch of {payment.bankName}</li>
                  <li>Keep the original bank stamp challan as proof of payment</li>
                  <li>Upload the paid challan copy on the admission portal</li>
                  <li>This challan is valid until {formatDate(payment.expiresAt)}</li>
                </ol>
              </div>
            </CardContent>
          </Card>
          <div className="flex gap-3 print:hidden">
            <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print Challan</Button>
            <Button variant="outline" onClick={handleDownload}><Download className="mr-2 h-4 w-4" /> Download</Button>
          </div>
        </>
      )}
    </div>
  );
}
