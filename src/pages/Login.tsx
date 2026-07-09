import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { UNIVERSITY_NAME, APP_SHORT_NAME } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { useAuthStore } from '@/store/auth-store';
import { createDemoToken } from '@/store/auth-store';
import { authApi } from '@/api/auth';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

/* Demo accounts that work when the GAS backend is unreachable */
const DEMO_ACCOUNTS: Record<string, { id: string; role: 'applicant' | 'admin'; password: string }> = {
  'admin@salu.edu.pk': { id: 'admin-1', role: 'admin', password: 'admin123' },
  'applicant@salu.edu.pk': { id: 'applicant-1', role: 'applicant', password: 'applicant123' },
};

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { setUser } = useAuthStore();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setApiError(null);

    try {
      /* ---- Step 1: Try the live GAS backend ---- */
      console.log(`[${APP_SHORT_NAME}] Login attempt:`, data.email);
      const response = await authApi.login(data);

      if (response.success && response.data) {
        const { user, token } = response.data;
        console.log(`[${APP_SHORT_NAME}] API login successful:`, user.email, user.role);
        setUser(user, token);
        addToast({ title: 'Welcome back!', variant: 'success' });
        navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        return;
      }

      /* ---- Step 2: API returned an error — try demo mode ---- */
      const apiErrorMsg = response.error || 'Invalid credentials';
      console.warn(`[${APP_SHORT_NAME}] API login failed:`, apiErrorMsg);

      const demo = DEMO_ACCOUNTS[data.email];
      if (demo && demo.password === data.password) {
        console.log(`[${APP_SHORT_NAME}] Falling back to demo account:`, data.email);
        const user = { id: demo.id, email: data.email, role: demo.role };
        const token = createDemoToken(user);
        setUser(user, token);
        addToast({
          title: 'Demo Mode',
          description: 'Logged in with demo credentials (API unavailable)',
          variant: 'success',
        });
        navigate(demo.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        return;
      }

      /* ---- Step 3: Neither API nor demo worked ---- */
      setApiError(apiErrorMsg);
      addToast({
        title: 'Login failed',
        description: apiErrorMsg,
        variant: 'destructive',
      });
    } catch (error) {
      /* ---- Unexpected error — try demo fallback ---- */
      const errorMsg = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error(`[${APP_SHORT_NAME}] Login exception:`, error);

      const demo = DEMO_ACCOUNTS[data.email];
      if (demo && demo.password === data.password) {
        console.log(`[${APP_SHORT_NAME}] Exception — falling back to demo account:`, data.email);
        const user = { id: demo.id, email: data.email, role: demo.role };
        const token = createDemoToken(user);
        setUser(user, token);
        addToast({
          title: 'Demo Mode',
          description: 'Logged in with demo credentials (API unavailable)',
          variant: 'success',
        });
        navigate(demo.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        return;
      }

      setApiError(errorMsg);
      addToast({
        title: 'Login failed',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <GraduationCap className="h-12 w-12 text-primary mx-auto" />
          <h1 className="mt-4 text-2xl font-bold">Welcome Back</h1>
          <p className="mt-1 text-muted-foreground">Sign in to {UNIVERSITY_NAME}</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>

              {/* API Error Display */}
              {apiError && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
                  {apiError}
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary hover:underline font-medium">
                  Register
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>

        {/* Demo credentials & Admin link */}
        <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <p className="font-medium mb-1">Demo Credentials:</p>
          <p>Applicant: applicant@salu.edu.pk / applicant123</p>
          <p>Admin: admin@salu.edu.pk / admin123</p>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/admin/login" className="hover:underline">Admin Login</Link>
        </p>
      </div>
    </div>
  );
}
