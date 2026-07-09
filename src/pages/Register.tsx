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

const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { setUser } = useAuthStore();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setApiError(null);

    try {
      /* ---- Step 1: Try the live GAS backend ---- */
      console.log(`[${APP_SHORT_NAME}] Register attempt:`, data.email);
      const response = await authApi.register({
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        role: 'applicant',
      });

      if (response.success && response.data) {
        const { user, token } = response.data;
        console.log(`[${APP_SHORT_NAME}] API registration successful:`, user.email);
        setUser(user, token);
        addToast({ title: 'Registration successful!', variant: 'success' });
        navigate('/dashboard');
        return;
      }

      /* ---- Step 2: API returned an error — try demo mode ---- */
      const apiErrorMsg = response.error || 'Registration failed';
      console.warn(`[${APP_SHORT_NAME}] API registration failed:`, apiErrorMsg);

      // Create a local demo account
      const demoUser = { id: `applicant-${Date.now()}`, email: data.email, role: 'applicant' as const };
      const demoToken = createDemoToken(demoUser);
      setUser(demoUser, demoToken);
      addToast({
        title: 'Registered (Demo Mode)',
        description: 'API unavailable — your account is stored locally only',
        variant: 'success',
      });
      navigate('/dashboard');
    } catch (error) {
      /* ---- Unexpected error — create demo account ---- */
      const errorMsg = error instanceof Error ? error.message : 'An unexpected error occurred';
      console.error(`[${APP_SHORT_NAME}] Registration exception:`, error);

      const demoUser = { id: `applicant-${Date.now()}`, email: data.email, role: 'applicant' as const };
      const demoToken = createDemoToken(demoUser);
      setUser(demoUser, demoToken);
      addToast({
        title: 'Registered (Demo Mode)',
        description: 'API unavailable — your account is stored locally only',
        variant: 'success',
      });
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <GraduationCap className="h-12 w-12 text-primary mx-auto" />
          <h1 className="mt-4 text-2xl font-bold">Create an Account</h1>
          <p className="mt-1 text-muted-foreground">Register to apply at {UNIVERSITY_NAME}</p>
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
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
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
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>}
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
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  Sign In
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
