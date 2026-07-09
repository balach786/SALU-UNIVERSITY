import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { UNIVERSITY_NAME, APP_SHORT_NAME } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { useAuthStore } from '@/store/auth-store';
import { createDemoToken } from '@/store/auth-store';
import { authApi } from '@/api/auth';

const DEMO_ADMIN = { email: 'admin@salu.edu.pk', password: 'admin123' };

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { setUser } = useAuthStore();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setApiError(null);

    try {
      /* ---- Step 1: Try the live GAS backend ---- */
      console.log(`[${APP_SHORT_NAME}] Admin login attempt:`, email);
      const response = await authApi.login({ email, password });

      if (response.success && response.data) {
        const { user, token } = response.data;
        if (user.role !== 'admin') {
          setApiError('This account does not have admin privileges.');
          addToast({ title: 'Access denied', description: 'Not an admin account', variant: 'destructive' });
          return;
        }
        console.log(`[${APP_SHORT_NAME}] Admin API login successful:`, user.email);
        setUser(user, token);
        addToast({ title: 'Welcome, Admin!', variant: 'success' });
        navigate('/admin/dashboard');
        return;
      }

      /* ---- Step 2: API failed — try demo fallback ---- */
      const apiErrorMsg = response.error || 'Invalid credentials';
      console.warn(`[${APP_SHORT_NAME}] Admin API login failed:`, apiErrorMsg);

      if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
        console.log(`[${APP_SHORT_NAME}] Falling back to demo admin account`);
        const user = { id: 'admin-1', email: DEMO_ADMIN.email, role: 'admin' as const };
        const token = createDemoToken(user);
        setUser(user, token);
        addToast({
          title: 'Demo Admin Mode',
          description: 'Logged in with demo credentials (API unavailable)',
          variant: 'success',
        });
        navigate('/admin/dashboard');
        return;
      }

      /* ---- Step 3: Both failed ---- */
      setApiError(apiErrorMsg);
      addToast({ title: 'Invalid admin credentials', description: apiErrorMsg, variant: 'destructive' });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Login failed';
      console.error(`[${APP_SHORT_NAME}] Admin login exception:`, error);

      // Demo fallback
      if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
        const user = { id: 'admin-1', email: DEMO_ADMIN.email, role: 'admin' as const };
        const token = createDemoToken(user);
        setUser(user, token);
        addToast({
          title: 'Demo Admin Mode',
          description: 'Logged in with demo credentials (API unavailable)',
          variant: 'success',
        });
        navigate('/admin/dashboard');
        return;
      }

      setApiError(errorMsg);
      addToast({ title: 'Login failed', description: errorMsg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <ShieldCheck className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">Admin Portal</h1>
          <p className="mt-1 text-muted-foreground">{UNIVERSITY_NAME} Administration</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@salu.edu.pk"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* API Error Display */}
              {apiError && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
                  {apiError}
                </div>
              )}

              <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                <p className="font-medium mb-1">Demo Credentials:</p>
                <p>Email: {DEMO_ADMIN.email}</p>
                <p>Password: {DEMO_ADMIN.password}</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In as Admin'}
              </Button>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">
                ← Back to Applicant Login
              </Link>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
