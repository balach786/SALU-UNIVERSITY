import { useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';

interface Settings {
  universityName: string;
  admissionSession: string;
  applicationFee: string;
  lastDate: string;
  allowMultipleApplications: boolean;
  allowSelfFinanced: boolean;
  allowEveningShift: boolean;
  requireDocumentVerification: boolean;
  autoGenerateChallan: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  maintenanceMode: boolean;
}

const defaultSettings: Settings = {
  universityName: 'Shah Abdul Latif University, Shahdadkot Campus',
  admissionSession: '2026-2027',
  applicationFee: '1500',
  lastDate: '2026-08-15',
  allowMultipleApplications: true,
  allowSelfFinanced: true,
  allowEveningShift: true,
  requireDocumentVerification: true,
  autoGenerateChallan: true,
  emailNotifications: true,
  smsNotifications: false,
  maintenanceMode: false,
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const handleSave = async () => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    addToast({ title: 'Settings saved successfully', variant: 'success' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">System Settings</h1>
        <p className="text-muted-foreground">Configure the admission portal</p>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Basic portal configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>University Name</Label>
            <Input value={settings.universityName} onChange={(e) => setSettings({ ...settings, universityName: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Admission Session</Label>
              <Input value={settings.admissionSession} onChange={(e) => setSettings({ ...settings, admissionSession: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Last Date to Apply</Label>
              <Input type="date" value={settings.lastDate} onChange={(e) => setSettings({ ...settings, lastDate: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Application Fee (PKR)</Label>
            <Input type="number" value={settings.applicationFee} onChange={(e) => setSettings({ ...settings, applicationFee: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      {/* Application Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Application Settings</CardTitle>
          <CardDescription>Control application behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Allow Multiple Applications</p>
              <p className="text-xs text-muted-foreground">Applicants can apply to multiple programs</p>
            </div>
            <Switch checked={settings.allowMultipleApplications} onCheckedChange={(v) => setSettings({ ...settings, allowMultipleApplications: v })} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Allow Self-Financed Admission</p>
              <p className="text-xs text-muted-foreground">Enable self-financed category</p>
            </div>
            <Switch checked={settings.allowSelfFinanced} onCheckedChange={(v) => setSettings({ ...settings, allowSelfFinanced: v })} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Allow Evening Shift</p>
              <p className="text-xs text-muted-foreground">Enable evening shift applications</p>
            </div>
            <Switch checked={settings.allowEveningShift} onCheckedChange={(v) => setSettings({ ...settings, allowEveningShift: v })} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Require Document Verification</p>
              <p className="text-xs text-muted-foreground">Documents must be verified before proceeding</p>
            </div>
            <Switch checked={settings.requireDocumentVerification} onCheckedChange={(v) => setSettings({ ...settings, requireDocumentVerification: v })} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Auto-Generate Fee Challan</p>
              <p className="text-xs text-muted-foreground">Automatically generate challan on application submission</p>
            </div>
            <Switch checked={settings.autoGenerateChallan} onCheckedChange={(v) => setSettings({ ...settings, autoGenerateChallan: v })} />
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Email Notifications</p>
              <p className="text-xs text-muted-foreground">Send notifications via email</p>
            </div>
            <Switch checked={settings.emailNotifications} onCheckedChange={(v) => setSettings({ ...settings, emailNotifications: v })} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">SMS Notifications</p>
              <p className="text-xs text-muted-foreground">Send notifications via SMS</p>
            </div>
            <Switch checked={settings.smsNotifications} onCheckedChange={(v) => setSettings({ ...settings, smsNotifications: v })} />
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Mode */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Maintenance Mode</p>
              <p className="text-xs text-muted-foreground">Temporarily disable the portal for maintenance</p>
            </div>
            <Switch checked={settings.maintenanceMode} onCheckedChange={(v) => setSettings({ ...settings, maintenanceMode: v })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Settings
        </Button>
      </div>
    </div>
  );
}
