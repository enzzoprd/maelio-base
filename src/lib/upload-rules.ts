import { tr } from '@/lib/i18n';
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'heic', 'heif', 'txt', 'md', 'csv', 'rtf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'mp3', 'm4a', 'wav'];

export const ACCEPTED_FILES = EXTENSIONS.map(e => `.${e}`).join(',');

const starts = (bytes: Uint8Array, ...signature: number[]) => signature.every((b, i) => bytes[i] === b);

/** Les premiers octets doivent correspondre au type annoncé, pour les formats faciles à reconnaître. */
function matchesContent(extension: string, b: Uint8Array): boolean {
  switch (extension) {
    // Un PDF peut commencer par quelques octets parasites : on cherche « %PDF » au début du fichier.
    case 'pdf': return new TextDecoder('latin1').decode(b).includes('%PDF');
    case 'png': return starts(b, 0x89, 0x50, 0x4e, 0x47);
    case 'jpg':
    case 'jpeg': return starts(b, 0xff, 0xd8, 0xff);
    case 'gif': return starts(b, 0x47, 0x49, 0x46, 0x38);
    case 'webp': return starts(b, 0x52, 0x49, 0x46, 0x46);
    case 'docx':
    case 'xlsx':
    case 'pptx':
    case 'odt':
    case 'ods':
    case 'odp': return starts(b, 0x50, 0x4b);
    default: return !starts(b, 0x4d, 0x5a); // jamais un programme Windows renommé
  }
}

/** Message d'erreur en français si le fichier est refusé, sinon null. */
export async function fileError(file: File): Promise<string | null> {
  if (file.size === 0) return tr('Ce fichier est vide.');
  if (file.size > MAX_UPLOAD_BYTES) return tr('Ce fichier dépasse 50 Mo. Choisis un fichier plus léger.');
  const extension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
  if (!EXTENSIONS.includes(extension)) return tr('Ce type de fichier n’est pas accepté. Ajoute un PDF, une image, un document ou un fichier audio.');
  const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return matchesContent(extension, head) ? null : tr('Le contenu de ce fichier ne correspond pas à son nom. Vérifie-le avant de l’ajouter.');
}
