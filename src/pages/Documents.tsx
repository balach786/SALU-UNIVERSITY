import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Trash2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StepIndicator } from '@/components/shared/step-indicator';
import { APPLICATION_STEPS, DOCUMENT_TYPE_LABELS, MAX_FILE_SIZE, ALLOWED_FILE_TYPES } from '@/lib/constants';
import { useToast } from '@/components/ui/toast';
import { useAppStore } from '@/store/app-store';
import type { DocumentRecord, DocumentType } from '@/types';

const requiredDocuments: DocumentType[] = [
  'passport_photo',
  'cnic',
  'matric_certificate',
  'intermediate_certificate',
  'domicile_certificate',
  'father_cnic',
];

const optionalDocuments: DocumentType[] = [
  'bachelor_degree',
  'master_degree',
  'migration_certificate',
  'character_certificate',
  'equivalence_certificate',
];

interface UploadedDoc {
  type: DocumentType;
  file: File;
  name: string;
  size: number;
}

export default function DocumentsPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { currentApplication, setCurrentApplication } = useAppStore();
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>(
    (currentApplication?.documents || []).map((d) => ({
      type: d.documentType,
      file: new File([], d.fileName),
      name: d.fileName,
      size: d.fileSize,
    }))
  );
  const [isUploading, setIsUploading] = useState<DocumentType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeDocType, setActiveDocType] = useState<DocumentType | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDocType) return;

    if (file.size > MAX_FILE_SIZE) {
      addToast({ title: 'File too large (max 5MB)', variant: 'destructive' });
      return;
    }
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      addToast({ title: 'Invalid file type (PDF, JPG, PNG only)', variant: 'destructive' });
      return;
    }

    setIsUploading(activeDocType);
    try {
      // Simulate upload
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newDoc: UploadedDoc = {
        type: activeDocType,
        file,
        name: file.name,
        size: file.size,
      };

      setUploadedDocs((prev) => [
        ...prev.filter((d) => d.type !== activeDocType),
        newDoc,
      ]);
      addToast({ title: `${DOCUMENT_TYPE_LABELS[activeDocType]} uploaded`, variant: 'success' });
    } catch {
      addToast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setIsUploading(null);
      setActiveDocType(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeDocument = (type: DocumentType) => {
    setUploadedDocs((prev) => prev.filter((d) => d.type !== type));
  };

  const getDocStatus = (type: DocumentType) => {
    return uploadedDocs.find((d) => d.type === type);
  };

  const handleContinue = () => {
    const missingRequired = requiredDocuments.filter(
      (type) => !uploadedDocs.find((d) => d.type === type)
    );
    if (missingRequired.length > 0) {
      addToast({
        title: 'Missing required documents',
        description: `Please upload: ${missingRequired.map((t) => DOCUMENT_TYPE_LABELS[t]).join(', ')}`,
        variant: 'warning',
      });
      return;
    }

    const docs: DocumentRecord[] = uploadedDocs.map((d) => ({
      id: Date.now().toString() + d.type,
      applicationId: currentApplication?.id || '',
      documentType: d.type,
      fileName: d.name,
      fileUrl: '',
      fileSize: d.size,
      mimeType: d.file.type,
      uploadedAt: new Date().toISOString(),
      status: 'pending',
    }));

    if (currentApplication) {
      setCurrentApplication({
        ...currentApplication,
        documents: docs,
      });
    }
    addToast({ title: 'Documents saved', variant: 'success' });
    navigate('/apply/preview');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold">Document Upload</h1>
        <p className="text-muted-foreground">Upload all required documents</p>
      </div>

      <StepIndicator
        steps={APPLICATION_STEPS.map((s) => ({ id: s.id, label: s.label }))}
        currentStep={4}
      />

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={handleFileSelect}
      />

      {/* Required Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Required Documents
            <Badge variant="destructive" className="text-xs">Required</Badge>
          </CardTitle>
          <CardDescription>Upload all mandatory documents in PDF, JPG, or PNG format (max 5MB each)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {requiredDocuments.map((type) => {
            const doc = getDocStatus(type);
            const isUploadingThis = isUploading === type;
            return (
              <div key={type} className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  {doc ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{DOCUMENT_TYPE_LABELS[type]}</p>
                    {doc && (
                      <p className="text-xs text-muted-foreground">
                        {doc.name} ({(doc.size / 1024).toFixed(1)} KB)
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {doc ? (
                    <>
                      <Badge variant="success">Uploaded</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDocument(type)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isUploadingThis}
                      onClick={() => {
                        setActiveDocType(type);
                        fileInputRef.current?.click();
                      }}
                    >
                      {isUploadingThis ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      Upload
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Optional Documents */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Additional Documents
            <Badge variant="secondary" className="text-xs">Optional</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {optionalDocuments.map((type) => {
            const doc = getDocStatus(type);
            const isUploadingThis = isUploading === type;
            return (
              <div key={type} className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{DOCUMENT_TYPE_LABELS[type]}</p>
                    {doc && (
                      <p className="text-xs text-muted-foreground">
                        {doc.name} ({(doc.size / 1024).toFixed(1)} KB)
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {doc ? (
                    <>
                      <Badge variant="success">Uploaded</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDocument(type)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isUploadingThis}
                      onClick={() => {
                        setActiveDocType(type);
                        fileInputRef.current?.click();
                      }}
                    >
                      {isUploadingThis ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      Upload
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => navigate('/apply/qualifications')}>
          Back
        </Button>
        <Button onClick={handleContinue}>Continue to Preview</Button>
      </div>
    </div>
  );
}
