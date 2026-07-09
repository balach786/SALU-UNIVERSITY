import { Link } from 'react-router-dom';
import { GraduationCap, Users, BookOpen, Award, ArrowRight, CheckCircle2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAcademicStore } from '@/store/academic-store';
import { formatCurrency } from '@/lib/utils';
import { UNIVERSITY_NAME, UNIVERSITY_CHAIRMAN } from '@/lib/constants';

const features = [
  {
    icon: GraduationCap,
    title: 'Online Applications',
    description: 'Apply to multiple programs with a single account. Track your application status in real-time.',
  },
  {
    icon: Users,
    title: 'Merit-Based Admissions',
    description: 'Transparent merit calculation and list generation ensuring fair admission process.',
  },
  {
    icon: BookOpen,
    title: 'Program Discovery',
    description: 'Explore programs across departments and find the perfect fit for your career.',
  },
  {
    icon: Award,
    title: 'Secure & Reliable',
    description: 'Your data is protected with industry-standard encryption and secure authentication.',
  },
];

const steps = [
  { step: '01', title: 'Register Account', desc: 'Create your account with email and password' },
  { step: '02', title: 'Complete Profile', desc: 'Fill in your personal and academic details' },
  { step: '03', title: 'Apply to Programs', desc: 'Select programs and upload required documents' },
  { step: '04', title: 'Track Status', desc: 'Monitor your application and merit status' },
];

export default function HomePage() {
  const { departments, programs } = useAcademicStore();

  const activeDepts = departments.filter((d) => d.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  const openPrograms = programs.filter((p) => p.isActive && p.status === 'open').sort((a, b) => a.displayOrder - b.displayOrder);

  const stats = [
    { value: String(activeDepts.length), label: 'Departments' },
    { value: String(openPrograms.length), label: 'Open Programs' },
    { value: String(programs.filter((p) => p.isActive).length), label: 'Total Programs' },
    { value: '90%', label: 'Placement Rate' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/70 py-20 sm:py-28">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {UNIVERSITY_NAME}
            </h1>
            <p className="mt-4 text-lg text-primary-foreground/80">
              Chairman: {UNIVERSITY_CHAIRMAN}
            </p>
            <p className="mt-4 text-lg text-primary-foreground/80 max-w-2xl">
              Apply online to {UNIVERSITY_NAME}. Our streamlined admission portal makes it easy to submit applications, track status, and secure your place in our prestigious programs.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/register">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                  Apply Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/programs">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                  View Programs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-muted/50 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Programs */}
      {openPrograms.length > 0 && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold">Open Admissions</h2>
              <p className="mt-2 text-muted-foreground">Currently accepting applications for these programs</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {openPrograms.map((program) => {
                const dept = departments.find((d) => d.id === program.departmentId);
                return (
                  <Card key={program.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <GraduationCap className="h-6 w-6 text-primary" />
                        </div>
                        <Badge variant="success">Open</Badge>
                      </div>
                      <h3 className="font-semibold text-lg">{program.name}</h3>
                      {dept && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Building2 className="h-3 w-3" />
                          {dept.name}
                        </p>
                      )}
                      <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                        <div><span className="text-muted-foreground">Duration:</span> {program.duration}</div>
                        <div><span className="text-muted-foreground">Seats:</span> {program.totalSeats}</div>
                        <div><span className="text-muted-foreground">Fee:</span> {formatCurrency(program.admissionFee)}</div>
                        <div><span className="text-muted-foreground">Level:</span> {program.level}</div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2"><span className="font-medium">Eligibility:</span> {program.eligibility}</p>
                      <Link to="/register" className="block mt-4">
                        <Button className="w-full" size="sm">Apply Now</Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Active Departments */}
      {activeDepts.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold">Our Departments</h2>
              <p className="mt-2 text-muted-foreground">Explore academic departments at {UNIVERSITY_NAME}</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeDepts.map((dept) => {
                const deptPrograms = programs.filter((p) => p.departmentId === dept.id && p.isActive);
                return (
                  <Card key={dept.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{dept.name}</h3>
                          <p className="text-xs text-muted-foreground">{dept.code} · {deptPrograms.length} program{deptPrograms.length !== 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      {dept.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{dept.description}</p>
                      )}
                      {dept.headName && (
                        <p className="text-xs text-muted-foreground mt-2">Head: {dept.headName}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Why Choose Our Portal</h2>
            <p className="mt-2 text-muted-foreground">A modern, efficient, and transparent admission process</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="mt-2 text-muted-foreground">Follow these simple steps to apply</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to Begin Your Journey?</h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Admissions for the upcoming session are now open. Don't miss the deadline!
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg">Start Application <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
            <Link to="/contact">
              <Button size="lg" variant="outline">Contact Us</Button>
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> No application fee for initial submission</span>
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Multiple program applications</span>
            <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Real-time status tracking</span>
          </div>
        </div>
      </section>
    </div>
  );
}
