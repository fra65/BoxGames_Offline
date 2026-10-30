import { Colors } from '../theme/colors';
import { GameId, GameManifest, GameQuestion } from '../types/game';

import qsfQuestions from '../data/games/quanto-sei-fuori.json';
import sdaQuestions from '../data/games/siamo-davvero-amici.json';
import cppQuestions from '../data/games/chi-e-il-piu-probabile.json';

export const GAMES_REGISTRY: Record<GameId, GameManifest> = {
  'quanto-sei-fuori': {
    id: 'quanto-sei-fuori',
    title: 'Quanto sei fuori?',
    tagline: 'Segreti, numeri e figure di merda',
    description:
      'Il prescelto risponde in segreto con un numero da 1 a 10. Tutti gli altri discutono e cercano di indovinare la sua stima prima del verdetto.',
    icon: 'speedometer-outline',
    accentColor: Colors.qsf.primary,
    secondaryColor: Colors.qsf.secondary,
    glowColor: Colors.qsf.glow,
    borderColor: Colors.qsf.border,
    status: 'available',
    mode: 'secret-numeric',
    minPlayers: 2,
    maxPlayers: 20,
    route: '/games/quanto-sei-fuori/play',
    questionPrefix: 'qsf-',
  },
  'siamo-davvero-amici': {
    id: 'siamo-davvero-amici',
    title: 'Siamo davvero amici?',
    tagline: 'Le verità che nessuno ha il coraggio di dire',
    description:
      'Una domanda imbarazzante, una risposta testuale privata. Il gruppo prova a indovinare cosa ha scritto prima che il segreto venga rivelato a schermo intero.',
    icon: 'chatbubbles-outline',
    accentColor: Colors.sda.primary,
    secondaryColor: Colors.sda.secondary,
    glowColor: Colors.sda.glow,
    borderColor: Colors.sda.border,
    status: 'available',
    mode: 'secret-text',
    minPlayers: 2,
    maxPlayers: 20,
    route: '/games/siamo-davvero-amici/play',
    questionPrefix: 'sda-',
  },
  'chi-e-il-piu-probabile': {
    id: 'chi-e-il-piu-probabile',
    title: 'Chi è il più probabile?',
    tagline: 'Al tre, puntate il dito contro il colpevole',
    description:
      'Una situazione assurda appare a schermo. Al tre, tutti puntano contemporaneamente il dito contro la persona del gruppo più capace di farlo.',
    icon: 'hand-left-outline',
    accentColor: Colors.cpp.primary,
    secondaryColor: Colors.cpp.secondary,
    glowColor: Colors.cpp.glow,
    borderColor: Colors.cpp.border,
    status: 'available',
    mode: 'group-prompt',
    minPlayers: 3,
    maxPlayers: 25,
    route: '/games/chi-e-il-piu-probabile/play',
    questionPrefix: 'cpp-',
  },
  impostore: {
    id: 'impostore',
    title: "L'Impostore",
    tagline: 'Trova il bugiardo prima che sia tardi',
    description:
      'Tutti conoscono la parola segreta o la domanda, tranne gli infiltrati. Discutete dal vivo e smascherate chi sta bluffando!',
    icon: 'finger-print-outline',
    accentColor: Colors.impostore.primary,
    secondaryColor: Colors.impostore.secondary,
    glowColor: Colors.impostore.glow,
    borderColor: Colors.impostore.border,
    status: 'available',
    mode: 'custom',
    minPlayers: 3,
    maxPlayers: 15,
    route: '/games/impostore',
    questionPrefix: 'imp-',
  },
  'vietato-dirlo': {
    id: 'vietato-dirlo',
    title: 'Vietato dirlo',
    tagline: 'Descrivi la parola senza nominare i tabù',
    description:
      'Fai indovinare il termine alla tua squadra evitando la lista nera di parole proibite. Modulo predisposto per espansione futura.',
    icon: 'volume-mute-outline',
    accentColor: Colors.vietatodirlo.primary,
    secondaryColor: Colors.vietatodirlo.secondary,
    glowColor: Colors.vietatodirlo.glow,
    borderColor: Colors.vietatodirlo.border,
    status: 'coming-soon',
    mode: 'custom',
    minPlayers: 4,
    maxPlayers: 20,
    route: '/games/vietato-dirlo/play',
    questionPrefix: 'vd-',
  },
};

export const GAME_DATASETS: Record<string, readonly GameQuestion[]> = {
  'quanto-sei-fuori': qsfQuestions as unknown as GameQuestion[],
  'siamo-davvero-amici': sdaQuestions as unknown as GameQuestion[],
  'chi-e-il-piu-probabile': cppQuestions as unknown as GameQuestion[],
};

export function getGameManifest(gameId: GameId): GameManifest | undefined {
  return GAMES_REGISTRY[gameId];
}

export function getAllGames(): GameManifest[] {
  return Object.values(GAMES_REGISTRY);
}

export function getAvailableGames(): GameManifest[] {
  return getAllGames().filter((g) => g.status === 'available');
}

export function getComingSoonGames(): GameManifest[] {
  return getAllGames().filter((g) => g.status === 'coming-soon');
}

export function getQuestionsForGame(gameId: string): readonly GameQuestion[] {
  return GAME_DATASETS[gameId] ?? [];
}

