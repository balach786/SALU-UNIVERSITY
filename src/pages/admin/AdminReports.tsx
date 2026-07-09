import { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Table as TableIcon, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { useAcademicStore } from '@/store/academic-store';
import { UNIVERSITY_NAME } from '@/lib/constants';

const reportTypes = [
  { id: 'applicants', name: 'Applicants Report', description: 'Complete list of registered applicants with profile details' },
  { id: 'applications', name: 'Applications Report', description: 'All applications with status, program, and department info' },
  { id: 'payments', name: 'Payments Report', description: 'Fee payment records with challan and verification status' },
  { id: 'merit', name: 'Merit List Report', description: 'Merit lists with scores, ranks, and selection status' },
];

export default function AdminReportsPage() {
  const { departments, programs } = useAcademicStore();
  const [selectedReport, setSelectedReport] = useState('applicants');
  const [selectedFormat, setSelectedFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  // Filters
  const [filterDept, setFilterDept] = useState('all');
  const [filterProgram, setFilterProgram] = useState('all');
  const [filterSession, setFilterSession] = useState('2026-2027');
  const [filterStatus, setFilterStatus] = useState('all');

  const activeDepts = departments.filter((d) => d.isActive);
  const filteredPrograms = filterDept === 'all' ? programs : programs.filter((p) => p.departmentId === filterDept);

  const handleExport = async () => {
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 800));

    const report = reportTypes.find((r) => r.id === selectedReport);
    const deptLabel = filterDept === 'all' ? 'All' : departments.find((d) => d.id === filterDept)?.name;
    const progLabel = filterProgram === 'all' ? 'All' : programs.find((p) => p.id === filterProgram)?.name;

    const header = `${UNIVERSITY_NAME}\nReport: ${report?.name}\nFilters: Department=${deptLabel}, Program=${progLabel}, Session=${filterSession}, Status=${filterStatus}\nGenerated: ${new Date().toLocaleDateString()}\n\n`;

    let content = '';

    switch (selectedReport) {
      case 'applicants':
        content = header + 'ID,Name,Email,CNIC,Phone,City,Province,Profile Status\n' +
          '1,Ahmed Ali,ahmed@test.com,42101-1234567-1,+92-300-1234567,Shahdadkot,Sindh,Complete\n' +
          '2,Fatima Khan,fatima@test.com,42101-2345678-2,+92-300-2345678,Shahdadkot,Sindh,Complete\n' +
          '3,Usman Sheikh,usman@test.com,42101-3456789-3,+92-300-3456789,Shahdadkot,Sindh,Complete';
        break;
      case 'applications':
        content = header + 'Application#,Applicant,Program,Department,Shift,Status,Session,Date\n' +
          'ADM-2026-0001,Ahmed Ali,BS Computer Science,Computer Science,Morning,Submitted,2026-2027,2026-07-01\n' +
          'ADM-2026-0002,Fatima Khan,BS Business Administration,Business Administration,Morning,Verified,2026-2027,2026-07-02\n' +
          'ADM-2026-0003,Usman Sheikh,BS English,English,Morning,Fee Paid,2026-2027,2026-07-03';
        break;
      case 'payments':
        content = header + 'Challan#,Application#,Amount,Bank,Status,Session,Paid Date\n' +
          'CHL-202607-00001,ADM-2026-0001,1500,NBP,Paid,2026-2027,2026-07-03\n' +
          'CHL-202607-00002,ADM-2026-0002,1500,NBP,Pending,2026-2027,\n' +
          'CHL-202607-00003,ADM-2026-0003,1500,NBP,Paid,2026-2027,2026-07-05';
        break;
      case 'merit':
        content = header + 'Rank,Application#,Merit Score,Status,Session\n' +
          '1,ADM-2026-0001,95.50,Selected,2026-2027\n' +
          '2,ADM-2026-0002,93.70,Selected,2026-2027\n' +
          '3,ADM-2026-0003,91.90,Selected,2026-2027';
        break;
    }

    const filename = `${report?.name.replace(/\s+/g, '_')}_${filterSession}_${new Date().toISOString().split('T')[0]}`;

    if (selectedFormat === 'csv') {
      downloadFile(content, `${filename}.csv`, 'text/csv');
    } else if (selectedFormat === 'excel') {
      // Create a simple HTML table that Excel can open
      const lines = content.split('\n');
      const headerLines = lines.slice(0, 4);
      const dataLines = lines.slice(5);
      const headers = dataLines[0]?.split(',') || [];
      const rows = dataLines.slice(1).filter(l => l.trim());

      let html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body>';
      html += `<h2>${headerLines[0]}</h2>`;
      html += `<p>${headerLines[1]}</p>`;
      html += '<table border="1">';
      html += '<tr>' + headers.map(h => `<th style="background:#2563eb;color:white;padding:8px">${h}</th>`).join('') + '</tr>';
      rows.forEach(row => {
        const cells = row.split(',');
        html += '<tr>' + cells.map(c => `<td style="padding:6px">${c}</td>`).join('') + '</tr>';
      });
      html += '</table></body></html>';

      downloadFile(html, `${filename}.xls`, 'application/vnd.ms-excel');
    } else if (selectedFormat === 'pdf') {
      // Generate a printable HTML and open in new window for PDF printing
      const lines = content.split('\n');
      const headerLines = lines.slice(0, 4);
      const dataLines = lines.slice(5);
      const headers = dataLines[0]?.split(',') || [];
      const rows = dataLines.slice(1).filter(l => l.trim());

      let html = `<!DOCTYPE html><html><head><title>${report?.name}</title><style>
        body{font-family:Arial,sans-serif;margin:40px;color:#333}
        h2{color:#1e40af;margin-bottom:4px}
        .meta{color:#666;font-size:13px;margin-bottom:20px}
        table{border-collapse:collapse;width:100%;margin-top:16px}
        th{background:#2563eb;color:white;padding:10px;text-align:left;font-size:13px}
        td{padding:8px;border:1px solid #ddd;font-size:13px}
        tr:nth-child(even){background:#f8fafc}
        .footer{margin-top:30px;font-size:11px;color:#999}
      </style></head><body>`;
      html += `<h2>${headerLines[0]}</h2>`;
      html += `<div class="meta">${headerLines[1]}<br>${headerLines[2]}<br>${headerLines[3]}</div>`;
      html += '<table>';
      html += '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
      rows.forEach(row => {
        const cells = row.split(',');
        html += '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
      });
      html += '</table>';
      html += `<div class="footer">Generated on ${new Date().toLocaleString()} — ${UNIVERSITY_NAME}</div>`;
      html += `<script>window.onload=function(){window.print();}</script></body></html>`;

      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    }

    setIsExporting(false);
    addToast({ title: `${report?.name} exported successfully`, variant: 'success' });
  };

  function downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Export reports in various formats with filters</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
          <CardDescription>Select the report type and apply filters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Report Type</Label>
            <Select value={selectedReport} onValueChange={setSelectedReport}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {reportTypes.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {(() => {
            const report = reportTypes.find((r) => r.id === selectedReport);
            return report ? (
              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="font-medium text-sm">{report.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
              </div>
            ) : null;
          })()}

          {/* Filters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Filter className="h-4 w-4" /> Filters
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-sm">Department</Label>
                <Select value={filterDept} onValueChange={(v) => { setFilterDept(v); setFilterProgram('all'); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {activeDepts.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Program</Label>
                <Select value={filterProgram} onValueChange={setFilterProgram}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Programs</SelectItem>
                    {filteredPrograms.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Session</Label>
                <Select value={filterSession} onValueChange={setFilterSession}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2026-2027">2026-2027</SelectItem>
                    <SelectItem value="2025-2026">2025-2026</SelectItem>
                    <SelectItem value="2024-2025">2024-2025</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Admission Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="submitted">Submitted</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="fee_paid">Fee Paid</SelectItem>
                    <SelectItem value="admitted">Admitted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Export Format</Label>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: 'csv', label: 'CSV', icon: TableIcon, desc: 'Comma-separated values' },
                { id: 'excel', label: 'Excel', icon: FileSpreadsheet, desc: 'Spreadsheet format (.xls)' },
                { id: 'pdf', label: 'PDF', icon: FileText, desc: 'Printable document' },
              ].map((format) => (
                <button
                  key={format.id}
                  onClick={() => setSelectedFormat(format.id)}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors ${
                    selectedFormat === format.id ? 'border-primary bg-primary/5' : 'border-muted hover:border-muted-foreground/30'
                  }`}
                >
                  <format.icon className={`h-6 w-6 ${selectedFormat === format.id ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="text-sm font-medium">{format.label}</span>
                  <span className="text-xs text-muted-foreground">{format.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <Button onClick={handleExport} disabled={isExporting} className="w-full">
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? 'Exporting...' : `Export ${reportTypes.find((r) => r.id === selectedReport)?.name}`}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
