import { tr } from '@/lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { SubjectFile } from '@/lib/workspace';

/** Lecteur de fichier : PDF et images s'affichent ici, les autres types s'ouvrent dans un onglet. */
export function FileViewer({ file, onClose }: { file: SubjectFile | null; onClose: () => void }) {
  const name = file?.file_name.toLowerCase() ?? '';
  const isPdf = file?.mime_type === 'application/pdf' || name.endsWith('.pdf');
  const isImage = Boolean(file?.mime_type.startsWith('image/')) || /\.(png|jpe?g|gif|webp|avif)$/.test(name);
  const { data: url, isLoading, isError } = useQuery({
    queryKey: ['file-url', file?.id],
    enabled: Boolean(file),
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage.from('documents').createSignedUrl(file!.storage_path, 3600);
      if (error || !data) throw error ?? new Error('url');
      return data.signedUrl;
    },
  });

  return (
    <Dialog open={Boolean(file)} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="flex h-[90vh] max-w-5xl flex-col gap-3">
        <DialogTitle className="truncate pr-8">{file?.file_name}</DialogTitle>
        <DialogDescription className="sr-only">{tr('Lecteur de fichier')}</DialogDescription>
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border bg-muted/30">
          {isLoading && <p className="p-6 text-muted-foreground">{tr('Chargement…')}</p>}
          {isError && <p className="p-6 text-destructive">{tr('Impossible d’ouvrir le fichier. Réessaie.')}</p>}
          {url && isPdf && <iframe src={url} title={file?.file_name} className="h-full w-full"/>}
          {url && isImage && <img src={url} alt={file?.file_name} className="mx-auto max-h-full max-w-full object-contain"/>}
          {url && !isPdf && !isImage && (
            <div className="p-6 text-center">
              <p className="mb-3 text-muted-foreground">{tr('Ce type de fichier ne peut pas s’afficher ici.')}</p>
              <Button asChild><a href={url} target="_blank" rel="noopener noreferrer"><Download/>{tr('Ouvrir dans un nouvel onglet')}</a></Button>
            </div>
          )}
        </div>
        {url && (isPdf || isImage) && (
          <div className="text-right">
            <Button variant="outline" asChild><a href={url} target="_blank" rel="noopener noreferrer"><Download/>{tr('Ouvrir dans un nouvel onglet')}</a></Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
