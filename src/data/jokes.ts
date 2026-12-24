import { CLASSIQUES_JOKES } from './categories/classiques';
import { JEUX_DE_MOTS_JOKES } from './categories/jeuxDeMots';
import { ANIMAUX_JOKES } from './categories/animaux';
import { ABSURDE_JOKES } from './categories/absurde';
import { ENTRE_AMIS_JOKES } from './categories/entreAmis';

export type JokeCategoryId =
  | 'classiques'
  | 'jeux-de-mots'
  | 'animaux'
  | 'absurde'
  | 'entre-amis';

export interface Joke {
  id: string;
  setup: string;
  punchline: string;
  category: JokeCategoryId;
  spicy: boolean;
}

export interface JokeCategoryMeta {
  id: JokeCategoryId;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
  color: string;
  bgTint: string;
  spicy: boolean;
}

export const CATEGORIES: JokeCategoryMeta[] = [
  {
    id: 'classiques',
    label: 'Classiques de Papa',
    shortLabel: 'Classiques',
    emoji: '🧔',
    description: 'Les incontournables de table et de famille',
    color: '#FF5A36',
    bgTint: '#FFE8E2',
    spicy: false,
  },
  {
    id: 'jeux-de-mots',
    label: 'Jeux de mots',
    shortLabel: 'Jeux de mots',
    emoji: '🎭',
    description: 'Calembours fins et chutes qui font soupirer',
    color: '#00A896',
    bgTint: '#DDF6F2',
    spicy: false,
  },
  {
    id: 'animaux',
    label: 'Animaux & Nature',
    shortLabel: 'Animaux',
    emoji: '🦆',
    description: 'Des bêtes, des fruits et beaucoup de bêtises',
    color: '#E09100',
    bgTint: '#FFF1C9',
    spicy: false,
  },
  {
    id: 'absurde',
    label: 'Absurde & Courtes',
    shortLabel: 'Absurde',
    emoji: '🤪',
    description: 'Ultra-courtes, imprévisibles et efficaces',
    color: '#635BFF',
    bgTint: '#EAE8FF',
    spicy: false,
  },
  {
    id: 'entre-amis',
    label: 'Entre amis / Plus piquant',
    shortLabel: 'Entre amis',
    emoji: '🌶️',
    description: 'Humour apéro, couple et taquin (bon enfant)',
    color: '#D6285A',
    bgTint: '#FFE0EA',
    spicy: true,
  },
];

export const CATEGORY_MAP: Record<JokeCategoryId, JokeCategoryMeta> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<JokeCategoryId, JokeCategoryMeta>
);

export const JOKES: Joke[] = [
  ...CLASSIQUES_JOKES,
  ...JEUX_DE_MOTS_JOKES,
  ...ANIMAUX_JOKES,
  ...ABSURDE_JOKES,
  ...ENTRE_AMIS_JOKES,
];
