export type GameCategory =
  | 'assurde'
  | 'tra-amici'
  | 'figuracce'
  | 'serate-disastri'
  | 'gli-sbandati';

export const ALL_CATEGORIES: { id: GameCategory; label: string; description: string }[] = [
  { id: 'assurde', label: 'Assurde', description: 'Situazioni e dilemmi surreali e fuori controllo' },
  { id: 'tra-amici', label: 'Tra Amici', description: 'Dinamiche, segreti e verità scomode del gruppo' },
  { id: 'figuracce', label: 'Figuracce', description: 'Momenti di cringe puro e imbarazzo universale' },
  { id: 'serate-disastri', label: 'Serate & Disastri', description: 'Alcol, notti folli e decisioni discutibili' },
  { id: 'gli-sbandati', label: 'Gli Sbandati', description: 'Comportamenti al limite e degenerazione pura' },
];

export const VALID_CATEGORIES = new Set<string>(ALL_CATEGORIES.map((c) => c.id));

export interface GameQuestion {
  id: string;
  category: GameCategory;
  text: string;
}

export type GameId =
  | 'quanto-sei-fuori'
  | 'siamo-davvero-amici'
  | 'chi-e-il-piu-probabile'
  | 'impostore'
  | 'vietato-dirlo';

export type GameMode = 'secret-numeric' | 'secret-text' | 'group-prompt' | 'custom';

export type GameStatus = 'available' | 'coming-soon';

export interface GameManifest {
  id: GameId;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  accentColor: string;
  secondaryColor: string;
  glowColor: string;
  borderColor: string;
  status: GameStatus;
  mode: GameMode;
  minPlayers: number;
  maxPlayers: number;
  route: string;
  questionPrefix: string;
}

