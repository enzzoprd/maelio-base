import type { ComponentType } from 'react';
import {
  Atom, BookOpen, Brain, Briefcase, Calculator, Code, Cpu, Dna, Dumbbell, FlaskConical, Folder, Globe, HeartPulse, Landmark, Languages,
  Leaf, Lightbulb, Map as MapIcon, Music, Palette, PenTool, Scale, Theater, TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SUBJECT_ICON_KEYS, SUBJECT_ICON_LABELS, guessIcon, resolveIcon, type SubjectIconKey } from '@/lib/subject-icons';
import { subjectColorHex } from '@/lib/subject-colors';

const ICONS: Record<SubjectIconKey, ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>> = {
  calculator: Calculator, atom: Atom, flask: FlaskConical, dna: Dna, globe: Globe, landmark: Landmark, book: BookOpen, languages: Languages,
  brain: Brain, scale: Scale, briefcase: Briefcase, trending: TrendingUp, code: Code, cpu: Cpu, palette: Palette, music: Music, theater: Theater,
  dumbbell: Dumbbell, heart: HeartPulse, leaf: Leaf, map: MapIcon, pen: PenTool, lightbulb: Lightbulb, folder: Folder,
};

export function SubjectIcon({ name, icon, color, size = 22 }: { name: string; icon?: string | null; color?: string | null; size?: number }) {
  const Icon = ICONS[resolveIcon(name, icon)];
  const hex = subjectColorHex(color);
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-primary" style={hex ? { color: hex } : undefined}>
      <Icon size={size} aria-hidden={true}/>
    </span>
  );
}

/** Choix de l'icône : « Auto » suit le nom de la matière, sinon l'élève en choisit une. */
export function IconPicker({ name, value, onChange }: { name: string; value: string | null; onChange: (icon: string | null) => void }) {
  const AutoIcon = ICONS[guessIcon(name)];
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Icône</legend>
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" size="sm" variant={value === null ? 'secondary' : 'outline'} aria-pressed={value === null} onClick={() => onChange(null)}>
          <AutoIcon size={16} aria-hidden={true}/>Auto
        </Button>
        {SUBJECT_ICON_KEYS.map(key => {
          const Icon = ICONS[key];
          return (
            <Button key={key} type="button" size="icon" variant={value === key ? 'secondary' : 'outline'} aria-pressed={value === key} aria-label={SUBJECT_ICON_LABELS[key]} title={SUBJECT_ICON_LABELS[key]} onClick={() => onChange(key)}>
              <Icon size={18} aria-hidden={true}/>
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
}
