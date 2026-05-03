'use client';
import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useUpload } from '../hooks/useUpload';

export function UploadForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { mutate: upload, isPending, data: result } = useUpload();

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFile) upload(selectedFile);
  };

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Upload Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-10 cursor-pointer transition-colors',
              dragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50',
            )}
          >
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            {selectedFile ? (
              <p className="text-sm font-medium">{selectedFile.name}</p>
            ) : (
              <>
                <p className="text-sm font-medium">Drag & drop or click to select</p>
                <p className="text-xs text-muted-foreground">Nubank CSV only</p>
              </>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={!selectedFile || isPending}
          >
            {isPending ? 'Importing…' : 'Import'}
          </Button>

          {result && (
            <div className="rounded-lg border border-border bg-card p-4 text-sm space-y-1">
              <p className="text-emerald-400 font-medium">{result.data.imported} imported</p>
              <p className="text-muted-foreground">{result.data.skipped} skipped · {result.data.total} total</p>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
