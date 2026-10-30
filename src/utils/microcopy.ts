const MICROCOPY = {
  passPhone: [
    'Passa il telefono al fenomeno.',
    'Tocca a te, vedi di non deludere il gruppo.',
    'Consegna il dispositivo al prescelto.',
    'Passa il telefono e non guardare lo schermo.',
    'È il tuo momento di gloria (o di vergogna).',
  ],
  secretGuard: [
    'Niente sbirciate, infami.',
    'Occhi solo per te. Se qualcuno allunga il collo, schiaffeggialo.',
    'Modalità riservata: digita senza far vedere nulla a nessuno.',
    'Rispondi con sincerità spietata, non se lo aspetteranno.',
    'Tieniti per te la risposta finché non confermi.',
  ],
  discussion: [
    'Vediamo quanto siete rincoglioniti a indovinare.',
    'Il dado è tratto. Ora scatenate le ipotesi più infami.',
    'Discutete pure, tanto probabilmente non ci azzeccherete.',
    'Cercate di capire cosa gli frulla in quella testolina.',
    'Sparate a raffica: qual è il verdetto del gruppo?',
  ],
  revelation: [
    'Ora potete prendervi per il culo.',
    'Ecco la dura verità.',
    'Nessuna pietà per chi ha sparato a vuoto.',
    'Guardatevi negli occhi e giudicate.',
    'Sincerità disarmante o paraculata storica?',
  ],
  nextTurn: [
    'Prossima cazzata.',
    'Avanti il prossimo coraggioso.',
    'Nuovo giro, nuove figuracce.',
    'Continuiamo il massacro.',
    'Altro giro di giostra.',
  ],
  groupPrompt: [
    'Al tre, indicate il colpevole.',
    'Uno, due, tre: puntate il dito senza pietà!',
    'Puntate il dito contro il peggiore.',
    'Chi ha il coraggio di negare?',
  ],
};

export type MicrocopyCategory = keyof typeof MICROCOPY;

export function getRandomMicrocopy(category: MicrocopyCategory, seed?: number): string {
  const options = MICROCOPY[category];
  if (!options || options.length === 0) return '';
  const index =
    seed !== undefined
      ? Math.abs(seed) % options.length
      : Math.floor(Math.random() * options.length);
  return options[index];
}

