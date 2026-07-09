import {
  Users, FileText, GraduationCap, Building2, CreditCard, CheckCircle2, DollarSign, List, Lock, Unlock, Ban,
} from 'lucide-react';
import { StatsCard } from '@/components/shared/stats-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { getStatusColor, getStatusLabel, formatCurrency } from '@/lib/utils';
import { UNIVERSITY_NAME, UNIVERSITY_CHAIRMAN } from '@/lib/constants';
import { useAcademicStore } from '@/store/academic-store';

const recentApps = [
  { id: '1', name: 'Ahmed Ali', program: 'BS Computer Science', dept: 'Computer Science', status: 'submitted', date: '2026-07-08' },
  { id: '2', name: 'Fatima Khan', program: 'BS Business Administration', dept: 'Business Administration', status: 'documents_verified', date: '2026-07-08' },
  { id: '3', name: 'Usman Sheikh', program: 'BS Computer Science', dept: 'Computer Science', status: 'fee_paid', date: '2026-07-07' },
  { id: '4', name: 'Ayesha Malik', program: 'BS English', dept: 'English', status: 'admitted', date: '2026-07-07' },
  { id: '5', name: 'Hassan Raza', program: 'BS Business Administration', dept: 'Business Administration', status: 'under_review', date: '2026-07-06' },
];

const demoStats = {
  totalApplicants: 224,
  totalApplications: 387,
  pendingVerifications: 29,
  paidFees: 168,
  meritListed: 142,
  admitted: 87,
  revenue: 630000,
};

export default function AdminDashboardPage() {
  const { departments, programs, getApplicantCountForDept, getApplicantCountForProgram } = useAcademicStore();

  const totalDepts = departments.length;
  const activeDepts = departments.filter((d) => d.isActive).length;
  const inactiveDepts = totalDepts - activeDepts;
  const totalProgs = programs.length;
  const openProgs = programs.filter((p) => p.status === 'open').length;
  const closedProgs = programs.filter((p) => p.status === 'closed').length;

  const appsPerDept = departments
    .map((d) => ({ name: d.name, count: getApplicantCountForDept(d.id) }))
    .sort((a, b) => b.count - a.count);

  const appsPerProgram = programs
    .map((p) => ({ name: p.name, count: getApplicantCountForProgram(p.id) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const maxDeptApps = Math.max(...appsPerDept.map((d) => d.count), 1);
  const maxProgApps = Math.max(...appsPerProgram.map((p) => p.count), 1);

  return (
    <div className="space-y-6">
      {/* University Header */}
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">{UNIVERSITY_NAME}</p>
        <p className="text-xs text-muted-foreground">Chairman: {UNIVERSITY_CHAIRMAN}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Applicants" value={demoStats.totalApplicants.toLocaleString()} icon={Users} />
        <StatsCard title="Total Applications" value={demoStats.totalApplications.toLocaleString()} icon={FileText} />
        <StatsCard title="Pending Verifications" value={demoStats.pendingVerifications} icon={CheckCircle2} description="Documents & fees" />
        <StatsCard title="Total Departments" value={totalDepts} icon={Building2} description={`${activeDepts} active, ${inactiveDepts} inactive`} />
        <StatsCard title="Active Departments" value={activeDepts} icon={Unlock} description={`of ${totalDepts} total`} />
        <StatsCard title="Inactive Departments" value={inactiveDepts} icon={Ban} />
        <StatsCard title="Total Programs" value={totalProgs} icon={GraduationCap} />
        <StatsCard title="Open Programs" value={openProgs} icon={Unlock} description={`${closedProgs} closed`} />
        <StatsCard title="Closed Programs" value={closedProgs} icon={Lock} />
        <StatsCard title="Fees Paid" value={demoStats.paidFees.toLocaleString()} icon={CreditCard} />
        <StatsCard title="Merit Listed" value={demoStats.meritListed.toLocaleString()} icon={List} />
        <StatsCard title="Total Revenue" value={formatCurrency(demoStats.revenue)} icon={DollarSign} description="From application fees" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Applications per Department */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Applications per Department</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {appsPerDept.map((dept) => (
              <div key={dept.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{dept.name}</span>
                  <span className="text-muted-foreground">{dept.count}</span>
                </div>
                <Progress value={(dept.count / maxDeptApps) * 100} className="h-2" />
              </div>
            ))}
            {appsPerDept.length === 0 && <p className="text-sm text-muted-foreground">No data</p>}
          </CardContent>
        </Card>

        {/* Applications per Program */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Applications per Program</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {appsPerProgram.map((prog) => (
              <div key={prog.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium truncate mr-2">{prog.name}</span>
                  <span className="text-muted-foreground shrink-0">{prog.count}</span>
                </div>
                <Progress value={(prog.count / maxProgApps) * 100} className="h-2" />
              </div>
            ))}
            {appsPerProgram.length === 0 && <p className="text-sm text-muted-foreground">No data</p>}
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Program</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentApps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.name}</TableCell>
                  <TableCell>{app.program}</TableCell>
                  <TableCell>{app.dept}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(app.status)}>{getStatusLabel(app.status)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{app.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
