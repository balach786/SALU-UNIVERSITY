import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { useAppStore } from '@/store/app-store';
import { applicantApi } from '@/api/applicants';
import { PROVINCES, BLOOD_GROUPS, RELIGIONS } from '@/lib/constants';
import type { Applicant } from '@/types';

const profileSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  cnic: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, 'Invalid CNIC format (XXXXX-XXXXXXX-X)'),
  dob: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other']),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  province: z.string().min(1, 'Province is required'),
  country: z.string().min(2, 'Country is required'),
  fatherName: z.string().min(2, "Father's name is required"),
  fatherCnic: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, "Invalid father's CNIC format"),
  fatherPhone: z.string().min(10, "Father's phone is required"),
  fatherOccupation: z.string().min(2, "Father's occupation is required"),
  domicile: z.string().min(2, 'Domicile is required'),
  religion: z.string().min(1, 'Religion is required'),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  disability: z.string(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { applicant, setApplicant } = useAppStore();
  const { addToast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    defaultValues: {
      country: 'Pakistan',
      gender: 'male',
      disability: '',
    },
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await applicantApi.getProfile();
        if (response.success && response.data) {
          setApplicant(response.data);
          reset(response.data as ProfileFormData);
        }
      } catch {
        // Use defaults
      } finally {
        setIsFetching(false);
      }
    };
    fetchProfile();
  }, [reset, setApplicant]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const response = await applicantApi.updateProfile(data as Partial<Applicant>);
      if (response.success && response.data) {
        setApplicant(response.data);
        addToast({ title: 'Profile updated successfully', variant: 'success' });
      } else {
        addToast({
          title: 'Failed to update profile',
          description: response.error,
          variant: 'destructive',
        });
      }
    } catch {
      addToast({ title: 'Something went wrong', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Profile Management</h1>
        <p className="text-muted-foreground">Complete your personal information</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Your personal details as per your official documents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input id="firstName" {...register('firstName')} placeholder="Muhammad" />
                {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input id="lastName" {...register('lastName')} placeholder="Ali" />
                {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cnic">CNIC *</Label>
                <Input id="cnic" {...register('cnic')} placeholder="XXXXX-XXXXXXX-X" />
                {errors.cnic && <p className="text-sm text-destructive">{errors.cnic.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth *</Label>
                <Input id="dob" type="date" {...register('dob')} />
                {errors.dob && <p className="text-sm text-destructive">{errors.dob.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Gender *</Label>
              <RadioGroup
                value={watch('gender')}
                onValueChange={(v) => setValue('gender', v as 'male' | 'female' | 'other')}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="male" />
                  <Label htmlFor="male">Male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="female" />
                  <Label htmlFor="female">Female</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="other" id="other" />
                  <Label htmlFor="other">Other</Label>
                </div>
              </RadioGroup>
              {errors.gender && <p className="text-sm text-destructive">{errors.gender.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" {...register('phone')} placeholder="+92-300-1234567" />
                {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="bloodGroup">Blood Group *</Label>
                <Select value={watch('bloodGroup')} onValueChange={(v) => setValue('bloodGroup', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.bloodGroup && <p className="text-sm text-destructive">{errors.bloodGroup.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="religion">Religion *</Label>
                <Select value={watch('religion')} onValueChange={(v) => setValue('religion', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {RELIGIONS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.religion && <p className="text-sm text-destructive">{errors.religion.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="disability">Disability (if any)</Label>
                <Input id="disability" {...register('disability')} placeholder="None" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Father's Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Father's Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fatherName">Father's Name *</Label>
                <Input id="fatherName" {...register('fatherName')} placeholder="Father's full name" />
                {errors.fatherName && <p className="text-sm text-destructive">{errors.fatherName.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="fatherCnic">Father's CNIC *</Label>
                <Input id="fatherCnic" {...register('fatherCnic')} placeholder="XXXXX-XXXXXXX-X" />
                {errors.fatherCnic && <p className="text-sm text-destructive">{errors.fatherCnic.message}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fatherPhone">Father's Phone *</Label>
                <Input id="fatherPhone" {...register('fatherPhone')} placeholder="+92-300-1234567" />
                {errors.fatherPhone && <p className="text-sm text-destructive">{errors.fatherPhone.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="fatherOccupation">Father's Occupation *</Label>
                <Input id="fatherOccupation" {...register('fatherOccupation')} placeholder="Government / Private" />
                {errors.fatherOccupation && <p className="text-sm text-destructive">{errors.fatherOccupation.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Address Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input id="address" {...register('address')} placeholder="House #, Street, Area" />
              {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input id="city" {...register('city')} placeholder="Shahdadkot" />
                {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province *</Label>
                <Select value={watch('province')} onValueChange={(v) => setValue('province', v)}>
                  <SelectTrigger><SelectValue placeholder="Select Province" /></SelectTrigger>
                  <SelectContent>
                    {PROVINCES.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.province && <p className="text-sm text-destructive">{errors.province.message}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input id="country" {...register('country')} placeholder="Pakistan" />
                {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="domicile">Domicile *</Label>
                <Input id="domicile" {...register('domicile')} placeholder="Sindh (Urban)" />
                {errors.domicile && <p className="text-sm text-destructive">{errors.domicile.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Profile
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
