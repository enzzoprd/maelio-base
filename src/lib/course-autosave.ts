import { tr } from '@/lib/i18n';
import type { SaveState } from '@/lib/note-autosave';

export type CourseDraft = { title: string; content: string };

const same = (a: CourseDraft, b: CourseDraft) => a.title === b.title && a.content === b.content;

/** Version envoyée à la base : titre nettoyé et limité, contenu limité. */
export function cleanCourseDraft(d: CourseDraft, maxTitle = 200, maxContent = 200000): CourseDraft {
  return { title: d.title.trim().slice(0, maxTitle) || tr('Chapitre sans titre'), content: d.content.slice(0, maxContent) };
}

/** Une file par chapitre ouvert : les anciennes écritures se terminent avant les nouvelles. */
export function createCourseAutosave(
  initial: CourseDraft,
  write: (draft: CourseDraft) => Promise<void>,
  onState: (state: SaveState) => void,
  delay = 800,
) {
  let draft = initial;
  let revision = 0;
  let savedRevision = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | undefined;
  const dirty = () => revision !== savedRevision;

  async function drain() {
    while (dirty()) {
      const snapshot = cleanCourseDraft(draft);
      const version = revision;
      onState('saving');
      try {
        await write(snapshot);
        savedRevision = version;
      } catch (error) {
        onState('error');
        throw error;
      }
    }
    onState('saved');
  }

  function flush(): Promise<void> {
    clearTimeout(timer);
    if (running) return running;
    if (!dirty()) return Promise.resolve();
    running = drain().finally(() => { running = undefined; });
    return running;
  }

  return {
    dirty,
    flush,
    update(next: CourseDraft) {
      if (same(next, draft)) return;
      draft = next;
      revision += 1;
      onState('pending');
      clearTimeout(timer);
      timer = setTimeout(() => { void flush().catch(() => undefined); }, delay);
    },
    dispose() { clearTimeout(timer); },
  };
}
