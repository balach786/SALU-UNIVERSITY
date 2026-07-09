import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  FileText,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  Trophy,
  Bell,
  UserCheck,
} from 'lucide-react';
import { StatsCard } from '@/components/shared/stats-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/auth-store';
import { useAppStore } from '@/store/app-store';
import { useAcademicStore } from '@/store/academic-store';
import { applicantApi } from '@/api/applicants';
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils';
import type { Application } from '@/types';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { applicant, applications, setApplicant, setApplications } = useAppStore();
  const { getProgramById, getDepartmentById } = useAcademicStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, appsRes] = await Promise.all([
          applicantApi.getProfile(),
          applicantApi.getApplications(),
        ]);
        if (profileRes.success && profileRes.data) setApplicant(profileRes.data);
        if (appsRes.success && appsRes.data) setApplications(appsRes.data);
      } catch {
        // Use demo data on API failure
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [setApplicant, setApplications]);

  const draftCount = applications.filter((a) => a.status === 'draft').length;
  const submittedCount = applications.filter((a) => a.status === 'submitted').length;
  const admittedCount = applications.filter((a) => a.status === 'admitted').length;
  const feePaidCount = applications.filter((a) => a.status === 'fee_paid' || a.status === 'fee_pending').length;

  const recentApps = applications.slice(0, 5);

  // Profile completion
  const profileComplete = applicant?.isProfileComplete ?? false;
  const profilePercent = profileComplete ? 100 : applicant ? 40 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome, {applicant?.firstName || user?.email || 'Applicant'}!
        </h1>
        <p className="text-muted-foreground">Here's an overview of your admission applications.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Applications"
          value={applications.length}
          icon={FileText}
          description="All programs applied"
        />
        <StatsCard
          title="Drafts"
          value={draftCount}
          icon={Clock}
          description="Incomplete applications"
        />
        <StatsCard
          title="Submitted"
          value={submittedCount}
          icon={GraduationCap}
          description="Awaiting review"
        />
        <StatsCard
          title="Admitted"
          value={admittedCount}
          icon={CheckCircle2}
          description="Successfully admitted"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Application Status Overview */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">My Applications</CardTitle>
            <Link to="/applications">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentApps.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No applications yet</p>
                <Link to="/apply/personal">
                  <Button size="sm" className="mt-3">Start Application</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApps.map((app: Application) => {
                  const program = getProgramById(app.programId);
                  const department = getDepartmentById(app.departmentId);
                  return (
                    <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{app.applicationNumber}</p>
                          <Badge className={getStatusColor(app.status)}>
                            {getStatusLabel(app.status)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {program && (
                            <span className="flex items-center gap-1">
                              <GraduationCap className="h-3 w-3" />
                              {program.name}
                            </span>
                          )}
                          {department && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {department.name}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(app.createdAt)}
                          </span>
                        </div>
                      </div>
                      <Link to="/application-status">
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Admission Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Profile Completion */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium flex items-center gap-1">
                  <UserCheck className="h-4 w-4" /> Profile
                </span>
                <span className="text-xs text-muted-foreground">{profilePercent}%</span>
              </div>
              <Progress value={profilePercent} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {profileComplete ? 'Profile complete' : 'Profile incomplete — please complete your profile'}
              </p>
            </div>

            <Separator />

            {/* Fee Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1">
                <CreditCard className="h-4 w-4" /> Fee Status
              </span>
              <Badge variant={feePaidCount > 0 ? 'success' : 'secondary'}>
                {feePaidCount > 0 ? `${feePaidCount} pending/paid` : 'No fees'}
              </Badge>
            </div>

            <Separator />

            {/* Merit Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1">
                <Trophy className="h-4 w-4" /> Merit Status
              </span>
              <Badge variant="secondary">
                {admittedCount > 0 ? 'Admitted' : 'Pending'}
              </Badge>
            </div>

            <Separator />

            {/* Notifications */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1">
                <Bell className="h-4 w-4" /> Notifications
              </span>
              <Link to="/notifications">
                <Button variant="ghost" size="sm">View</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <Link to="/apply/personal" className="block">
              <Button variant="outline" className="w-full justify-start">
                <FileText className="mr-2 h-4 w-4" /> New Application
              </Button>
            </Link>
            <Link to="/profile" className="block">
              <Button variant="outline" className="w-full justify-start">
                <GraduationCap className="mr-2 h-4 w-4" /> Complete Profile
              </Button>
            </Link>
            <Link to="/fee-challan" className="block">
              <Button variant="outline" className="w-full justify-start">
                <CreditCard className="mr-2 h-4 w-4" /> View Fee Challan
              </Button>
            </Link>
            <Link to="/merit-list" className="block">
              <Button variant="outline" className="w-full justify-start">
                <CheckCircle2 className="mr-2 h-4 w-4" /> Check Merit List
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Profile Completion Alert */}
      {applicant && !applicant.isProfileComplete && (
        <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
          <CardContent className="flex items-center gap-4 p-4">
            <AlertCircle className="h-6 w-6 text-yellow-600 shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-yellow-800 dark:text-yellow-200">Complete your profile</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">
                Please complete your profile before submitting applications.
              </p>
            </div>
            <Link to="/profile">
              <Button size="sm">Go to Profile</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
