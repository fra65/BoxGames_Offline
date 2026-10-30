# Box Games — Party Game Offline per Android

**Box Games** è un'applicazione mobile nativa offline-first sviluppata con **React Native**, **Expo** ed **Expo Router**, pensata per gruppi di amici (supporta agevolmente da 2 ad oltre 20 partecipanti).

Funziona su **un solo smartphone condiviso**, senza richiedere alcuna connessione internet, né account, né backend, né pubblicità, né chiamate API esterne.

---

## 📱 Giochi Inclusi

1. **Quanto sei fuori?**
   - *Meccanica*: Estrazione casuale ponderata del protagonista. Passaggio protetto del telefono ("SONO IO"). Visualizzazione privata della domanda e selezione di un voto intero da 1 a 10 tramite selettore visuale dedicato. Conferma e blindatura immediata del segreto. Il gruppo discute e cerca di indovinare. Tasto "RIVELA RISPOSTA" per mostrare la verità e passare al turno successivo.
2. **Siamo davvero amici?**
   - *Meccanica*: Struttura ad alta privacy identica a *Quanto sei fuori?*, ma con risposta a testo libero (limite 200 caratteri, validazione anti-vuoto, gestione sicura della tastiera). Nessuna risposta privata viene mai salvata nello storage del telefono.
3. **Chi è il più probabile?**
   - *Meccanica*: Party game corale ultra-rapido. L'app mostra una situazione assurda a tutto schermo; al tre tutti i presenti puntano fisicamente il dito contro il colpevole. Zero votazioni digitali farraginose, zero timer inutili: solo risate, discussioni e tasto "PROSSIMA DOMANDA".
4. **L'Impostore (Modulo Nativo Integrato)**:
   - *Meccanica*: Modulo nativo completo integrato direttamente in BoxGames.
     - **Modalità Classica (Parole)**: Tutti i partecipanti ricevono la stessa parola segreta. Gli impostori non la conoscono e ricevono (se attivo) un indizio per aiutarli a bluffare. Discussione dal vivo e verdetto finale.
     - **Modalità Domanda (Numerica & Bluff)**: Tutti i partecipanti ricevono una domanda numerica. Gli impostori ne ricevono una differente ma con la stessa unità di misura. Rivelata la domanda originale, gli impostori devono giustificare il numero fornito.
     - *Caratteristiche*: Passaggio del telefono protetto con impronta ("tieni premuto per scoprire"), supporto da 3 a 15 giocatori, da 1 a 3 impostori, 11 categorie tematiche (incluse *Gli Sbandati*), categorie personalizzate con importazione massiva (bulk parser), storico anti-ripetizione e selezione casuale ponderata degli impostori.
5. **Vietato dirlo** *(In arrivo / Predisposto)*:
   - Modulo predisposto per la futura espansione tabù/parole vietate.

---

## 🏗️ Architettura del Progetto

```text
BoxGames/
├── app/                                # Route file-based gestite da Expo Router
│   ├── _layout.tsx                     # Layout principale (Providers, StatusBar, Stack navigation)
│   ├── index.tsx                       # Home Screen (Logo, selezione giochi, barra giocatori)
│   ├── players.tsx                     # Gestione partecipanti BoxGames (Aggiunta, modifica, toggle)
│   ├── settings.tsx                    # Impostazioni, reset e info app
│   └── games/
│       ├── [gameId]/
│       │   └── category-select.tsx     # Selezione categorie e statistiche mazzo per QSF, SDA, CPP
│       ├── quanto-sei-fuori/
│       │   └── play.tsx                # Gameplay Quanto sei fuori? (modalità numerica)
│       ├── siamo-davvero-amici/
│       │   └── play.tsx                # Gameplay Siamo davvero amici? (modalità testo)
│       ├── chi-e-il-piu-probabile/
│       │   └── play.tsx                # Gameplay Chi è il più probabile?
│       └── impostore/
│           ├── index.tsx               # Entry point Expo Router per il gioco dell'Impostore
│           └── play.tsx                # Route alias per compatibilità
├── src/
│   ├── games/
│   │   └── impostore/                  # MODULO NATIVO ISOLATO DELL'IMPOSTORE
│   │       ├── ImpostoreGameModule.tsx # Controller orchestratore del ciclo di gioco
│   │       ├── components/
│   │       │   └── PassPhoneSecret.tsx # Passaggio sicuro con "tieni premuto" e protezione leak
│   │       ├── screens/
│   │       │   ├── HomeScreen.tsx      # Selezione modalità Classica / Domande + link a BoxGames
│   │       │   ├── SetupScreen.tsx     # Configurazione giocatori, impostori, categorie e indizi
│   │       │   ├── DiscussionScreen.tsx# Fase di discussione dal vivo e rivelazione
│   │       │   ├── RevealScreen.tsx    # Esito partita, ruoli, parole/domande e nuova partita
│   │       │   ├── CustomCategoriesScreen.tsx # Gestione categorie personalizzate e bulk input
│   │       │   └── SettingsScreen.tsx  # Reset storico anti-ripetizione e preferenze
│   │       ├── engine/
│   │       │   └── gameEngine.ts       # Logica di gioco, selezione casuale ponderata ruoli
│   │       ├── services/
│   │       │   ├── storage.ts          # Storage AsyncStorage con namespace e migrazione sicura
│   │       │   ├── playersAdapter.ts   # Adapter per partecipanti tra BoxGames e Impostore
│   │       │   └── customCategoryParser.ts # Parser bulk per parole e coppie di domande
│   │       ├── data/
│   │       │   ├── categories.ts       # 11 categorie tematiche
│   │       │   ├── categories.all.json # Dataset categorie
│   │       │   ├── words.ts            # Loader parole
│   │       │   ├── words.all.json      # 2.250 parole con indizi
│   │       │   ├── questions.ts        # Loader domande
│   │       │   └── questions.all.json  # 500 coppie di domande numeriche con unità
│   │       ├── types/
│   │       │   └── index.ts            # Tipi TypeScript del modulo Impostore
│   │       ├── theme/
│   │       │   └── index.ts            # Design system scuro del modulo
│   │       └── index.ts                # Esportazioni pubbliche del modulo
│   ├── types/                          # Contratti TypeScript strict BoxGames
│   │   ├── game.ts                     # Categorie, contratti domande, GameManifest
│   │   ├── player.ts                   # Player, pesi selezione, cronologia
│   │   └── session.ts                  # Fasi di gioco segrete, sessioni
│   ├── data/
│   │   └── games/                      # Dataset JSON incorporati nell'app
│   │       ├── quanto-sei-fuori.json
│   │       ├── siamo-davvero-amici.json
│   │       └── chi-e-il-piu-probabile.json
│   ├── registry/
│   │   └── gamesRegistry.ts            # Registro centrale dei giochi (disponibili e futuri)
│   ├── core/
│   │   ├── weightedPlayerPicker.ts     # Algoritmo di estrazione casuale ponderata BoxGames
│   │   ├── questionDeckEngine.ts       # Motore mazzo mescolato (Fisher-Yates) anti-ripetizione
│   │   └── storage.ts                  # Wrapper sicuro per AsyncStorage con fallback
│   ├── context/
│   │   ├── PlayersContext.tsx          # Gestione stato giocatori e turni BoxGames
│   │   └── DeckHistoryContext.tsx      # Gestione storico domande e categorie BoxGames
│   ├── components/
│   │   ├── common/                     # Componenti UI (Button, Card, Badge, Header, Modal)
│   │   ├── game/                       # SecretPassGame, NumericSelector, DeckExhaustedView
│   │   └── home/                       # GameCard con badge di stato
│   ├── theme/
│   │   └── colors.ts                   # Dark mode antracite, palette colori accesi
│   └── utils/
│       ├── microcopy.ts                # Frasi irriverenti alternate dinamicamente
│       └── validation.ts               # Logica di validazione JSON
├── scripts/
│   └── validate-datasets.mjs           # Script CLI con validazione integrale di tutti i dataset
├── tests/                              # Suite di test automatizzati (Jest + TypeScript)
│   ├── weightedPlayerPicker.test.ts
│   ├── questionDeckEngine.test.ts
│   ├── datasetSchema.test.ts
│   └── impostoreEngine.test.ts         # Test suite completa del modulo Impostore
├── eas.json                            # Configurazione build APK Android preview
├── package.json
└── tsconfig.json                       # TypeScript in modalità strict
```

---

## 🎭 Selezione degli Impostori (Non Deterministica & Casuale Ponderata)

Nel modulo dell'Impostore, la selezione degli infiltrati soddisfa i seguenti principi matematici:

1. **Probabilità sempre strettamente positiva ($> 0$) per tutti i partecipanti eleggibili**: nessun partecipante viene mai matematicamente escluso.
2. **Chi è già stato impostore può esserlo nuovamente**: le ripetizioni consecutive sono consentite.
3. **Ripetizioni immediate sfavorite ma possibili**: se un giocatore è stato impostore nella partita immediatamente precedente, il suo peso nella selezione casuale viene ridotto ($0.45$ rispetto al peso base $1.0$).
4. **Nessuna turnazione obbligatoria**: non è in alcun modo possibile dedurre con certezza chi sarà l'impostore del turno successivo.
5. **Campionamento ponderato senza reinserimento**: se la partita prevede 2 o 3 impostori, vengono estratti impostori distinti senza alcun duplicato tra i ruoli della stessa manche.
6. **Vincolo di equilibrio**: il numero di impostori è limitato a un massimo di $\min(3, N - 2)$, garantendo sempre almeno 2 giocatori normali per consentire la discussione e il confronto.

---

## 👥 Gestione Partecipanti & PlayersAdapter

- **BoxGames PlayersContext**: gestisce la lista globale dei partecipanti condivisa tra i giochi da tavolo (*Quanto sei fuori?*, *Siamo davvero amici?*, *Chi è il più probabile?*).
- **PlayersAdapter**: modulo di interscambio (`src/games/impostore/services/playersAdapter.ts`) che permette con un solo tocco in `SetupScreen` dell'Impostore di importare i partecipanti attivi di BoxGames, verificando che siano tra 3 e 15 con nomi univoci.
- L'utente rimane libero in qualunque momento di personalizzare la lista specifica per l'Impostore senza intaccare la lista globale di BoxGames.

---

## 💾 Persistenza Locale & Namespace

Per garantire l'assenza totale di collisioni con i dati degli altri giochi:
- Le chiavi dell'Impostore utilizzano il namespace dedicato:
  - `@boxgames_impostore_players`
  - `@boxgames_impostore_settings`
  - `@boxgames_impostore_history`
  - `@boxgames_impostore_custom_categories`
  - `@boxgames_impostore_dataset_version`
- È presente un meccanismo di fallback trasparente che legge le vecchie chiavi legacy `@impostore_...` qualora presenti sul dispositivo, preservando eventuali dati preesistenti.
- Tutte le operazioni sono 100% offline su `AsyncStorage`.

---

## 🔒 Navigazione e Protezione Anti-Leak

- **Android Hardware BackHandler**: Durante le fasi con informazioni riservate (`distribution`, `discussion`, `reveal`), la pressione del tasto Indietro fisico di Android o dell'icona di uscita attiva un popup di conferma abbandono. Se confermato, lo stato dei ruoli e dei segreti viene azzerato istantaneamente, impedendo di rivelare ruoli passati.
- **AppState Background Detection**: Se l'utente blocca lo schermo o mette l'app in background durante la consultazione del segreto, la visualizzazione viene oscurata all'istante.
- **Expo Router Stack**: La route `/games/impostore` ha `gestureEnabled: false` per evitare gesti di swipe laterale accidentali durante le schermate private.
- **Uscita pulita**: Dalla schermata principale dell'Impostore è sempre presente il pulsante freccia in alto a sinistra per tornare alla Home di BoxGames.

---

## 📂 Dataset Inclusi

I dataset dell'applicazione contano:
- **Quanto sei fuori?**: 250 domande divise in 5 categorie
- **Siamo davvero amici?**: 250 domande divise in 5 categorie
- **Chi è il più probabile?**: 300 situazioni divise in 5 categorie
- **L'Impostore**:
  - **2.250 parole** complete di indizio tematico
  - **500 coppie di domande** numeriche con unità di misura
  - **11 categorie**: Classici e quotidianità, Cibo e bevande, Cinema serie e TV, Meme e Internet, Trash italiano, Serate e feste, Hot e doppi sensi, Amore e relazioni, Assurdità, Luoghi e viaggi, Gli Sbandati.

Per validare l'integrità strutturale di tutti i dataset:

```bash
npm run validate:datasets
```

---

## 🛠️ Comandi Principali

| Comando | Descrizione |
|---|---|
| `npm run start` | Avvia il server di sviluppo Metro di Expo |
| `npm run android` | Avvia l'applicazione su emulatore o dispositivo Android |
| `npm test` | Esegue l'intera suite di test automatizzati (34 test passanti) |
| `npm run typecheck` | Esegue il controllo di tipo TypeScript strict (`tsc --noEmit`) |
| `npm run validate:datasets` | Valida tutti i file JSON (BoxGames + Impostore) |

---

## 📦 Come Compilare l'APK Android (EAS Build)

Il progetto è configurato per generare una sola APK nativa contenente tutti e 4 i giochi.

Nel file `eas.json`:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

### Procedura di compilazione:

1. Installa EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. Effettua il login:
   ```bash
   eas login
   ```
3. Lancia la generazione dell'APK:
   ```bash
   eas build --platform android --profile preview
   ```
4. Scarica e installa l'APK generato sul tuo smartphone Android.
