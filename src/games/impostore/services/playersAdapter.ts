import { Player } from '../../../types/player';

/**
 * Adapter per convertire e sincronizzare i partecipanti tra il formato globale di BoxGames
 * (Player[]) e il formato nativo string[] richiesto dal modulo dell'Impostore.
 */
export const PlayersAdapter = {
  /**
   * Converte i giocatori attivi di BoxGames in string[] pulito per l'Impostore.
   */
  fromBoxGamesActivePlayers(activePlayers: Player[]): string[] {
    return activePlayers
      .map((p) => p.name.trim())
      .filter((name) => name.length > 0)
      .slice(0, 15);
  },

  /**
   * Verifica se la lista dei giocatori attivi di BoxGames è compatibile per essere importata nell'Impostore (minimo 3, massimo 15 nomi unici).
   */
  canImportFromBoxGames(activePlayers: Player[]): {
    canImport: boolean;
    cleanNames: string[];
    reason?: string;
  } {
    const cleanNames = this.fromBoxGamesActivePlayers(activePlayers);

    // Verifica unicità case-insensitive
    const seen = new Set<string>();
    const uniqueNames: string[] = [];
    for (const name of cleanNames) {
      const lower = name.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        uniqueNames.push(name);
      }
    }

    if (uniqueNames.length < 3) {
      return {
        canImport: false,
        cleanNames: uniqueNames,
        reason: 'Servono almeno 3 giocatori attivi in BoxGames.',
      };
    }

    return {
      canImport: true,
      cleanNames: uniqueNames,
    };
  },
};

