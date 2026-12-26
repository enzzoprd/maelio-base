-- Refuse aussi côté serveur les types de fichiers inattendus dans l'espace « documents ».
-- À lancer dans Supabase au moment de la mise en ligne de la version qui filtre les fichiers dans la page.
update storage.buckets
set allowed_mime_types = array[
  'application/pdf', 'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif', 'image/heic', 'image/heif',
  'text/plain', 'text/markdown', 'text/csv', 'application/rtf', 'text/rtf',
  'application/msword', 'application/vnd.ms-excel', 'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.*', 'application/vnd.oasis.opendocument.*', 'audio/*'
]
where id = 'documents';
