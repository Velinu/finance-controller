import { UploadForm } from '@/features/uploads/components/UploadForm';

export default function UploadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Uploads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Import your Nubank CSV to create transactions.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
