# DanoFitness23 - Product Requirements Document

## Descrizione
App di fitness per la gestione di lezioni, prenotazioni, abbonamenti e gamification per DanoFitness23. 
- **Frontend**: React Native (Expo) con deploy su Vercel
- **Backend**: FastAPI + MongoDB con deploy su Render
- **Dominio produzione**: `danofitness23.vercel.app` → `diobestia.onrender.com`

## Architettura
- Frontend: Expo Router, React Native Web, TypeScript
- Backend: FastAPI, Motor (async MongoDB), bcrypt, PyJWT
- Database: MongoDB
- AI: OpenAI GPT via emergentintegrations (piano nutrizione)

## Configurazione URL
- **Preview**: `EXPO_PUBLIC_BACKEND_URL` da `.env`  
- **Produzione**: Fallback hardcoded a `https://diobestia.onrender.com`
- **CORS**: Include `danofitness23.vercel.app`, `danofitness26.vercel.app`

## Funzionalità Implementate
- Login/Registrazione con JWT
- Dashboard Home con saluti, ricetta del giorno, banner nutrizione
- Prenotazione lezioni (circuito, funzionale, pilates, yoga)
- Gestione abbonamenti (pacchetto lezioni, mensile, trimestrale)
- Lotteria mensile + Ruota della Fortuna
- Quiz fitness giornaliero
- Chat/Comunicazioni
- Classifica settimanale + Medaglie
- Consigli del Maestro + Consigli Musicali
- Piano nutrizione AI (GPT)
- Pannello Admin (gestione utenti, statistiche, piani AI)
- Pannello Istruttore
- Livello settimanale
- Date bloccate
- Performance optimization (cache, indici MongoDB, asyncio.gather)

## Fix Critici (16 Marzo 2026)
- Rimosso proxy code rotto che crashava il backend
- Corretti URL env vars (EXPO_PUBLIC_BACKEND_URL + fallback produzione)
- Rimosso public/index.html CRA che bloccava rendering Expo
- Eliminato nginx.conf inutile
- Verificato CORS produzione

## Miglioramento Admin Piani AI (16 Marzo 2026)
- Aggiunta barra di ricerca per filtrare piani per nome/cognome cliente
- Card profilo cliente con: sesso, età, altezza, peso, obiettivo, calorie, macro (P/C/G), intolleranze
- Rimossa visualizzazione piano completo dalla lista (performance)
- Backend ottimizzato: restituisce tutti i campi profilo senza il testo del piano
- Pulsante "Azzera Piano" funzionante su ogni card

## Pulsanti Copia & Stampa Piano (16 Marzo 2026)
- Pulsante "Copia Piano" per copiare il testo del piano negli appunti (con fallback)
- Pulsante "Stampa" (solo web) apre finestra di stampa formattata con titolo e stile
- Entrambi visibili sotto il piano generato nella pagina Dieta AI del cliente

## Dieta AI visibile per Istruttori (17 Marzo 2026)
- Tab "Dieta AI" ora accessibile anche agli istruttori (prima era nascosta)
- Backend già supportava il ruolo istruttore, modifica solo frontend _layout.tsx

## Sistema Annullamento Lezioni da Admin (20 Marzo 2026)
- Nuova collection `cancelled_lessons` nel DB
- Admin può annullare/ripristinare lezioni singole dal tab "Oggi" → "Gestione Lezioni della Settimana"
- Vista settimanale completa: tutte le lezioni da lunedì a sabato con pulsante Annulla/Ripristina
- Giorni passati senza pulsanti (non modificabili), giorni futuri con Annulla
- Prenotazioni esistenti cancellate automaticamente all'annullamento
- Nuove prenotazioni bloccate per lezioni annullate
- Banner dinamico nella Home + "ANNULLATA" nella pagina Lezioni
- Endpoint: POST/DELETE /api/admin/cancel-lesson, GET /api/cancelled-lessons

## Sistema Lotteria a 3 Vincitori e 3 Premi (26 Marzo 2026)
- Lotteria mensile aggiornata: ora estrae 3 vincitori distinti (1°, 2°, 3° posto)
- Admin può configurare 3 premi distinti per ogni mese (premio_1, premio_2, premio_3)
- Estrazione senza reinserimento: chi vince il 1° premio viene rimosso dal pool prima del 2° posto
- Ogni vincitore riceve il premio associato alla propria posizione
- Sia estrazione automatica (1° del mese ore 12:00) che manuale (admin) estraggono 3 vincitori
- Frontend mostra 3 premi con medaglie nella sezione premi, countdown e vincitori
- Albo d'Oro mostra 3 vincitori per mese con i rispettivi premi

## Riorganizzazione Pagina Lotteria (26 Marzo 2026)
- Premi mostrati UNA SOLA VOLTA (eliminata tripla ripetizione)
- Struttura: Premi → Countdown → Avviso abbonamento attivo

## Quiz a 4 Categorie (26 Marzo 2026)
- Rimosso vecchio quiz fitness con 65 domande
- 4 nuove categorie: GOSSIP, CULTURA GENERALE, CINEMA & SERIE TV, MUSICA
- 25 domande diverse per categoria (100 totali) in file separato `quiz_domande.py`
- Flusso: Gira ruota → Scegli categoria → Rispondi alla domanda
- Nuovo endpoint `POST /quiz/select-category` per salvare la scelta
- UI con griglia 2x2 per la selezione categoria, badge categoria sopra la domanda
- Ogni utente riceve una domanda diversa ogni giorno (hash user_id + data)

## Prova Gratuita 7 Giorni (26 Marzo 2026)
- Admin attiva manualmente la prova per nuovi clienti dal pannello Utenti
- Utente in prova vede tutto TRANNE il piano alimentare AI (riservato agli abbonati)
- Tab Abbonamento mostra card "PROVA" con date inizio/scadenza
- Tab Alimentazione mostra avviso per utenti in prova
- Admin può disattivare la prova in qualsiasi momento
- Trial users partecipano alle prenotazioni ma NON alla lotteria mensile
- Endpoints: POST /admin/activate-trial/{user_id}, POST /admin/deactivate-trial/{user_id}

## Credenziali Test
- Email: danielebrufani@gmail.com
- Password: Mariavittoria23

## Alert Nuove Registrazioni Admin (26 Marzo 2026)
- Popup modale al login admin se ci sono nuovi utenti registrati
- Mostra nome e cognome di ogni nuovo iscritto
- Pulsante "OK, VISTO!" per chiudere e marcare come visti
- Endpoints: GET /admin/new-registrations, POST /admin/mark-registrations-seen

## Bug Fix: Pulsante Prova 7gg non visibile (26 Marzo 2026)
- Il pulsante "Prova 7gg" non appariva per utenti con ruolo "utente" (solo per "client")
- Fix: condizione cambiata da `role === 'client'` a `role !== 'admin' && role !== 'istruttore'`

## Prova 7 Giorni come Tipo Abbonamento (26 Marzo 2026)
- "Prova 7 Giorni - Gratis" aggiunta come 5° tipo abbonamento (accanto a 8 Lezioni, 16 Lezioni, Mensile, Trimestrale)
- Accessibile da Admin > Abbon. > Nuovo Abbonamento > Prova 7 Giorni
- Selezionandola: toggle pagamento nascosto, info box verde con limitazioni prova
- Backend: crea subscription con scadenza 7 giorni + attiva flag prova_attiva sull'utente
- Rimosso pulsante "Prova 7gg" dal tab Utenti (non più necessario)
- Test: Backend 6/6 passati, Frontend code review OK

## Redesign Completo - Tactical Obsidian / Kinetic Orange (27 Aprile 2026)
- Chiamato `design_agent_full_stack` per blueprint completo (salvato in `/app/design_guidelines.json`)
- **Nuova palette**: Obsidian #0A0A0A + Kinetic Orange #FF4500 (primary) + Neon Green #00E676 (streak/success) + Electric Blue #00B0FF (accent) — tema Functional/CrossFit
- **Font custom caricati**: `BebasNeue_400Regular` (headlines) + `Montserrat_{400,600,700,800,900}` (body) via `@expo-google-fonts/*`
- `app/_layout.tsx` rifatto per caricare font con splash `ActivityIndicator`
- `src/utils/constants.ts`: COLORS ampliati (primary/secondary/accent/surface/glow/…) + export `FITNESS_IMAGES` (6 URL Pexels/Unsplash per hero, circuito, funzionale, pilates, yoga, sfondo astratto)
- Aggiornati colori delle lezioni in `ATTIVITA_INFO` con immagini Pexels/Unsplash
- Creato `src/theme.ts` con FONTS, SPACING, RADII, glow helper cross-platform
- Nuovi componenti riusabili:
  - `FitButton.tsx` - pulsante con spring-scale on press + glow, 5 varianti
  - `FitCard.tsx` - card animata (fade-in + slide-up staggered)
  - `CountUp.tsx` - numeri animati per KPI (requestAnimationFrame easeOutCubic)
  - `ConfettiBurst.tsx` - coriandoli full-screen via canvas-confetti (CDN lazy-load)
- **Home cliente**: hero image con overlay scuro + kicker + greeting Bebas Neue + accent bar + quote (sostituisce la vecchia "Star Wars card")
- **Home admin**: KPI cards con CountUp animation + bordo sinistro colorato (primary/success/accent) + font Bebas Neue
- **Pagina Premi**: colori "VEGAS_COLORS" riallineati al Functional theme (Gold → Kinetic Orange). Confetti esplode quando si vincono biglietti alla ruota
- **Bottom tab bar**: colori tab Dieta/Premi/Classifica ricollegati a COLORS.primary/secondary
- Verificato via bundle: `FF4500`, `BebasNeue`, `Montserrat` presenti nell'HTML/JS finali

## Bonus Streak Settimanale (27 Aprile 2026)
- Nuovo sistema di bonus biglietti lotteria per allenamenti consecutivi
- Settimana ISO Lunedì → Domenica, reset automatico ogni lunedì
- 3 giorni consecutivi di allenamento → +3 biglietti (una volta/settimana)
- 5 giorni consecutivi → +3 biglietti extra (aggiuntivi, una volta/settimana)
- Skip di un giorno → streak azzerata (ricomincia da 1)
- Funzione `check_and_award_streak_bonus` agganciata ai 3 hook di `lezione_scalata: True`:
  - confirm-presence (admin)
  - process-day (auto)
  - process-started-lessons (cron)
- Nuovo endpoint `GET /api/streak/status`: ritorna streak corrente, giorni allenati, soglie, biglietti ottenuti
- Collection `streak_bonuses`: `{user_id, settimana (ISO), streak_attuale, bonus_3_dato, bonus_5_dato, mese}`
- I biglietti bonus vengono aggiunti al mese corrente in `wheel_tickets` (contano per la lotteria)
- Nuovo componente frontend `StreakBanner.tsx` nella Home cliente:
  - Card fiamma 🔥 animata con streak corrente
  - Pallini giorni settimana (Lun-Dom) con ✓ sui giorni allenati
  - 2 badge soglia (3gg +3🎟️ / 5gg +3🎟️) che diventano verdi quando raggiunti
  - Progress bar verso la prossima soglia
  - Modal "Come funziona?" con spiegazione dettagliata + esempio
- Test backend: tutte le casistiche passate ✅

## Modalità Bozza + Pubblicazione Lotteria (27 Aprile 2026)
- L'estrazione (auto il 1° del mese ore 12:00, o manuale admin) salva con `pubblicato: false`
- Solo l'admin vede i vincitori in bozza (campo `bozza_in_attesa` in `/lottery/status`)
- Nuovo box UI admin nella pagina Premi: mostra vincitori, premi, partecipanti + pulsanti PUBBLICA / RI-ESTRAI
- Endpoint: `POST /admin/lottery/publish/{mese}` rende visibili i vincitori a tutti
- Endpoint: `POST /admin/lottery/re-extract/{mese}` cancella la bozza e ri-estrae (solo su mese corrente non pubblicato)
- Retrocompatibilità: estrazioni esistenti senza campo `pubblicato` sono considerate pubblicate
- Test end-to-end: admin vede bozza, cliente NO; dopo publish cliente vede tutto ✅

## Tab Shop con Merchandise Sprint Design (29 Aprile 2026)
Nuovo tab Shop per vendita merchandise, con catalogo, ordini e invio automatico al produttore via WhatsApp.

**Backend (`server.py`):**
- 2 nuove collection: `shop_products`, `shop_orders`
- 10 endpoint: CRUD prodotti admin (`POST/PUT/DELETE /admin/shop/products`), lista pubblica (`GET /shop/products`), ordini (`POST /shop/orders`, `GET /shop/orders/me`, `GET /admin/shop/orders`, `PATCH/DELETE /admin/shop/orders/{id}`)
- `POST /shop/orders` ritorna sia l'ordine sia un **`whatsapp_text` con intro casuale sarcastica** (12 varianti) + scheda dettagliata cliente/prodotto/taglia/colore/quantità/totale/rif.

**Frontend (`shop.tsx` + `_layout.tsx`):**
- Header: logo Sprint Design (immagine fornita), info attività (Bastia Umbra, indirizzo, telefono cliccabile, orari)
- Catalogo prodotti grid 2 colonne con foto, prezzo Bebas Neue
- Modal acquisto: foto grande, descrizione, scelta taglia/colore, note → confermando apre `wa.me/393487397979` con testo precompilato
- Sezione "I Miei Ordini" (cliente) con stato colorato
- Pannello admin: pulsante "Nuovo Prodotto" → modal con upload foto (compressa via canvas API a max 800px JPEG 75%), taglie/colori CSV, switch magazzino e attivo
- Sezione admin "Tutti gli Ordini" con azioni: Evadi da Magazzino / Inviato a Produttore / In Consegna / Consegnato / Cancella
- Footer "SOLO PRODOTTINI DI QUALITÀ" in arancione fluo gigante con glow

**Pagamento:** nessuno in app — paga in palestra alla consegna.

**Testato:** creazione prodotto, ordine end-to-end con scheda WhatsApp generata correttamente, cleanup ordine/prodotto OK ✅

## Auto-Cleanup Flag Prova Scaduta/Convertita (29 Aprile 2026)
Risolve il bug in cui un cliente, dopo aver finito la settimana di prova o aver ricevuto un abbonamento vero, manteneva il badge "PROVA" verde nella scheda admin.

**Backend (`server.py`):**
1. **`create_subscription`**: quando viene assegnato un abbonamento NON-`prova_7gg`, se l'utente aveva `prova_attiva=True`, il flag viene automaticamente impostato a `False` con `prova_terminata_il=oggi`
2. **`check_user_is_trial`**: se la prova è scaduta (`prova_scadenza < today`), il flag viene auto-disattivato al primo check
3. **Startup cleanup**: all'avvio del backend, scansiona tutti gli utenti con `prova_attiva=True` e disattiva il flag se (a) la prova è scaduta o (b) hanno un abbonamento vero attivo
- Verificato: log mostra "1 utenti puliti dal flag prova_attiva" (Daniele Brufani in Preview)

⚠️ Per il caso specifico Manuela Uster (in DB Production): il fix verrà applicato automaticamente al primo deploy su Render dopo "Save to Github"

## Aggiunta/Rimozione Manuale Clienti su Lezioni — Admin (28 Aprile 2026)
Permette all'admin di gestire retroattivamente le prenotazioni (bypass dei controlli normali) per:
- aggiungere un cliente che si è dimenticato di prenotare (anche a lezione iniziata)
- rimuovere un cliente e riaccreditargli la lezione se erroneamente scalata

**Backend (`server.py`):**
- `GET /lessons/{lesson_id}/participants/{lesson_date}` ora include `booking_id`, `user_id`, `lezione_scalata` solo se chi chiama è admin (campi nascosti ai client)
- `POST /admin/bookings/force-add` body `{user_id, lesson_id, data_lezione, scala_lezione}` → crea booking bypassando validazioni (settimana, ora, abbonamento). Se `scala_lezione=true`, scala 1 lezione dal pacchetto attivo (`lezione_singola`/`lezioni_8`/`lezioni_16`)
- `DELETE /admin/bookings/{booking_id}/admin-remove?riaccredita=bool` → rimuove booking. Se `riaccredita=true` e la prenotazione era `lezione_scalata=true`, riaccredita +1 al pacchetto più recente

**Frontend (`admin.tsx` tab Riepilogo → Gestione Lezioni Attive):**
- Mostrate ora TUTTE le lezioni della settimana (passate + oggi + future) — prima erano filtrate solo le future
- Card lezione: tap sull'header → espande lista partecipanti (con badge "SCALATA" verde se la lezione era stata scalata)
- ➕ arancione → modale "Aggiungi Cliente": ricerca cliente + checkbox "Scala lezione"
- ➖ rosso accanto a ogni partecipante → conferma rimozione, poi (se era scalata) chiede se riaccreditare

**Testato via curl:** force-add e admin-remove funzionano correttamente, scala/riaccredito coerenti ✅

## Fix Reset Giorno Selezionato dopo Prenotazione (28 Aprile 2026)
- `useEffect` con dipendenza `[lessons]` re-triggerava `setSelectedDate(firstAvailableDay)` dopo ogni reload — il cliente tornava al primo giorno disponibile dopo ogni prenotazione
- Fix: guardia `selectedDate === null` → auto-select solo al primo caricamento; la scelta dell'utente viene preservata dopo prenotazione/cancellazione

## Lezione Singola + Card Riepilogo Migliorata (28 Aprile 2026)
- Nuovo tipo abbonamento `lezione_singola` (1 lezione, 10€, validità 365gg)
  - Backend: aggiunto a `SubscriptionType` enum, `calculate_expiry_date`, `get_initial_lessons`; tutte le query `{"$in": ["lezioni_8","lezioni_16"]}` aggiornate per includerlo
  - Frontend: voce nel modale di creazione admin (`admin.tsx`) e nel rinnovo rapido dalla Home (`home.tsx`)
- Card riepilogo abbonamenti (tab Abbon. admin):
  - Mensile / Trimestrale → mostra solo `Scadenza: DD/MM/YYYY`
  - Lezione Singola / 8 Lezioni / 16 Lezioni → mostra `Lezioni residue: X/N`
  - Prova 7gg → mostra la scadenza
- Testato via API: `POST /api/subscriptions` con tipo `lezione_singola` ritorna `lezioni_rimanenti: 1` e scadenza +365gg ✅

## Fix Layout Partecipanti Prenota (28 Aprile 2026)
- Bug: quando si espandeva il dropdown "Chi partecipa?" in una lezione prenotata, il card si deformava (la sezione partecipanti era il 4° figlio di un container `flexDirection: row` e si allargava di lato anziché in basso)
- Fix: `lessonCard` passa da `flexDirection: row` a `column`; introdotto nuovo contenitore `lessonRow` (row) che raggruppa colorBar + lessonContent + bookButton; la `participantsSection` è ora full-width sotto la riga principale
- `participantsToggle` con borderTop per separazione visuale; `participantsList` con padding interno uniforme
- Risultato: l'espansione del dropdown cresce verticalmente senza alterare la griglia della card

## Esclusione Vincitori Mese Precedente (27 Aprile 2026)
- I 3 vincitori del mese precedente (1°, 2°, 3°) vengono esclusi dall'estrazione successiva
- Applicato sia all'estrazione automatica (`run_lottery_extraction`) che manuale admin (`/admin/lottery/extract-winner`)
- Aggiornato regolamento lotteria in premi.tsx per comunicare la regola agli utenti
- Testato: su 5 utenti, 3 ex-vincitori correttamente esclusi, solo 2 nuovi ammessi

## UI/UX Redesign FASE 2 (27 Aprile 2026)
Applicato il design system Tactical Obsidian / Kinetic Orange a TUTTE le pagine principali rimanenti:
- **`prenota.tsx`**: titoli in Bebas Neue (PRENOTA LEZIONE 38px), date selector con bordo Obsidian, lesson cards con border 1px #2C2C2E + barra colore 4px, button "PRENOTA" Montserrat Black uppercase, "MIE PRENOTAZIONI" banner Bebas Neue
- **`admin.tsx`**: title 38px Bebas Neue, tab pills uppercase Montserrat, statsCard con borderLeft 4px primary, KPI numbers Bebas Neue 32px, dayName uppercase, lessonTime Bebas Neue 18px, sectionTitle Bebas Neue 22px, subscription cards con bordo + borderLeft on expired
- **`profilo.tsx`**: PROFILO 38px Bebas Neue, userCard con border-top 4px orange, userName Bebas Neue uppercase, sectionTitle Bebas Neue, infoCard con border 1px, AMMINISTRATORE pill Montserrat Black uppercase, contactNumber Bebas Neue, ESCI button outline rosso
- **`alimentazione.tsx`**: rimosso COLORS locale (teal #4ECDC4) — ora usa COLORS globale (orange), header Bebas Neue 38px, infoCard con borderLeft 4px primary, calcCard con borderLeft 4px success (Neon Green) per macro values, button text bianco Montserrat Black uppercase
- Mantenuta retrocompatibilità: tutti i ref a COLORS.card e COLORS.cardLight continuano a funzionare (alias in constants.ts)
- Verificato via screenshot: home/profilo/admin/dieta tutti renderizzano col nuovo theme; bundler OK senza errori


## Task Futuri
### Night Beach Dark Theme — Mare Notturno Estivo (16 Giugno 2026)
Restyle dopo feedback utente che trovava il light theme poco leggibile. Switch da "Tropical Pop Light" → **"Night Beach"** (dark + tropical neon).

**Palette aggiornata (`constants.ts`):**
- primary: `#00C8FF` Turchese neon
- secondary: `#FF1493` Fucsia neon
- accent: `#FFEA00` Banana lemon
- background: `#0D1B2A` Deep night sea
- surface: `#1A2B3D` Card navy
- text: `#FFFFFF` (bianco su navy = alto contrasto)
- success: `#39FF14` Lime neon
- error: `#FF4D6D`

**Ombre Night Beach:** glow turchese (rgba(0,200,255,0.18-0.35))
**Hero overlay:** `rgba(13,27,42,0.55)` (navy translucido)
**Premi/VEGAS:** background navy notte, gold giallo neon, fucsia accent
**StreakBanner:** card navy, fiamma gialla, dots fucsia, glow turchese
**Silhouette estive mantenute** — risaltano bellissimo su navy

## Tropical Pop Light Restyling Completo (8 Giugno 2026)
Restyling completo dell'app da "Dark Obsidian + Kinetic Orange" → **"Tropical Pop Italian Riviera Summer 2026"** (tema chiaro/solare).

**Nuova palette centrale (`constants.ts`):**
- primary: `#0099DD` Azzurro Mare (sostituisce Kinetic Orange)
- secondary: `#FF1493` Fucsia POP
- accent: `#FFEA00` Banana Yellow
- background: `#F0F9FF` Sky Tint White (era #0A0A0A obsidian)
- surface: `#FFFFFF` Pure White cards
- text: `#0C2333` Deep Navy (era #FFFFFF)
- coral, sand, accentLime per pop estivo
- Gradient sunset (fucsia → arancio) + sea (azzurro → cyan)

**Nuovo Sistema Ombre (`theme.ts`):**
- summerSoft: `0 8px 24px rgba(0,153,221,0.12)` (più morbide)
- RADII bumped: sm 6→12, md 10→16, lg 14→24

**Nuovo componente decorativo:**
- `/app/frontend/src/components/SummerSilhouettes.tsx` — overlay assoluto con silhouette estive (palme, sole, onde, ombrelloni, gelati, occhiali, fiamme cuori) a opacity 11-20%, 8 varianti per schermata (home/altro/shop/maestro/prenota/classifica/eventi/login)

**Hero immagine aggiornata:** Pool/beach Unsplash + overlay azzurro mare (rgba(0,153,221,0.35))

**Schermate aggiornate manualmente:**
- `home.tsx`: hero overlay blu, kicker giallo banana shadow, silhouette estive
- `login.tsx`: silhouette login (sole 220px, palme, ombrelloni)
- `altro.tsx`: silhouette variant altro
- `maestro.tsx`: silhouette cuori/fiamme/sole
- `premi.tsx`: VEGAS_COLORS aggiornato tropical (background F0F9FF, fucsia/sunset gold), bulk replace di tutti i rgba(0,0,0,X) → rgba(255,255,255,X)
- `StreakBanner.tsx`: card bianca con ombra azzurra, dots blu/giallo, modal tropical

## Top 3 della Settimana — Maestro Curated (1 Maggio 2026)
Pubblicazione settimanale anonima delle 3 risposte più divertenti del Maestro, curate da Daniele.

**Backend (`server.py`):**
- Helper `_iso_week_key(dt)` → "YYYY-Www" (settimana ISO Monday-based, anchor jan4)
- `GET /api/admin/maestro/week-pool?settimana=YYYY-Www` (default = scorsa) — restituisce tutte le domande della settimana per l'admin (con user_nome)
- `POST /api/admin/maestro/publish-top` body `{settimana, question_ids: [1-3]}` — upsert in `maestro_top` (idempotente)
- `GET /api/maestro/top` — pubblica anonima per tutti gli utenti (ritorna SOLO `argomento`, `domanda`, `risposta` — niente nomi/ID/date)
- `DELETE /api/admin/maestro/publish-top/{settimana}` — admin rimuove pubblicazione
- Privacy verificata server-side: nessun leak di `user_nome`/`user_id`/`data`/`created_at`

**Frontend (`maestro.tsx`):**
- Box collassabile **"COME FUNZIONA"** in cima con 4 regole numerate (3 argomenti + 250 caratteri, +1 biglietto/1 al giorno, lunedì Top 3 anonima, sarcasmo + off-topic respinte)
- Sezione **"TOP X DELLA SETTIMANA"** sotto il form: card con medaglia oro numerata, badge argomento colorato, chip "ANONIMO" (eye-off), DOMANDA citazione + RISPOSTA DEL MAESTRO. Nessun nome utente nel DOM.
- **Pannello Admin** condizionale: gold-bordered con switch toggle SCORSA/CORRENTE settimana, lista domande selezionabili (max 3 → checkbox oro), pulsante "PUBBLICA TOP (n/3)", "Ricarica" + messaggi di feedback. Form domanda nascosto per admin.
- Card "CHIEDI AL MAESTRO" in Altro ora visibile anche all'admin (per accedere al pannello curation)

**Test:** 15/15 backend pytest + 12/12 frontend checkpoint passati ✅

## Chiedi al Maestro — Q&A AI Sarcastico (1 Maggio 2026)
Nuova feature in tab "Altro": l'utente può fare 1 domanda al giorno al "Maestro" su Amore, Sesso o Lavoro e riceve risposta sarcastica AI in stile palestra.

**Backend (`server.py`):**
- 4 endpoint: `POST /api/maestro/ask`, `GET /api/maestro/today`, `GET /api/maestro/history`, `GET /api/admin/maestro/all`
- Modello: `gpt-4.1-mini` via Emergent LLM Key (HTTPx pattern già in uso per la dieta), temperature 0.95, max 220 token
- Prompt sistema "MAESTRO_SYSTEM_PROMPT": tono bastardo-affettuoso, 3 argomenti only (amore/sesso/lavoro), rifiuta fuori-tema con sarcasmo, max 100 parole, riferimenti palestra graditi
- Limite 1 domanda/giorno per utente (key `{user_id, data}`), HTTP 429 al secondo tentativo
- **+1 biglietto lotteria** automatico nel mese corrente (atomic upsert su `wheel_tickets`)
- Validazione: 5 ≤ caratteri ≤ 250, argomento ∈ {amore,sesso,lavoro}
- Collection `maestro_questions`: `{user_id, user_nome, argomento, domanda, risposta, data, mese, biglietto_dato, created_at}`

**Frontend:**
- Nuova schermata `app/(tabs)/maestro.tsx`: hero "CHIEDI AL MAESTRO" Bebas Neue 44px + 3 chip colorati (AMORE rosa, SESSO arancio, LAVORO blu), TextInput multiline + counter 250, submit "CHIEDI AL MAESTRO" arancione
- Stato bloccato (post-domanda): card risposta animata con badge argomento + "TU HAI CHIESTO" (citazione) → divider → "IL MAESTRO RISPONDE", banner +1 biglietto giallo
- Archivio personale ultime 30 risposte sotto la domanda di oggi
- Card "CHIEDI AL MAESTRO" in cima al tab Altro (rosa, icona chatbubble), nascosta per admin/istruttore
- Tab `maestro` in `_layout.tsx` con `href: null` (route esiste, non in bottom bar)

**Costo:** ~0.035 cent/domanda → **~1€/mese** anche con 80 utenti tutti i giorni.

**Test:** 11/11 backend pytest + 16/16 frontend checkpoint passati ✅

## Riorganizzazione Bottom Tab Bar + Banda KPI Home (1 Maggio 2026)
Bottom bar passa da 10+ tab a SOLO 5 tab fisse per il cliente:
- 🏠 Home • 📅 Prenota • 🎁 Premi • 🛒 Shop • ⋯ Altro
Per admin: Home, Lezioni, Admin, Premi, Shop, Altro (Profilo accessibile da Altro).

**Nuovi file:**
- `app/(tabs)/altro.tsx` — griglia 2-col animata (stagger 60ms, spring on press) con 6 card: DIETA AI, CLASSIFICA, CURIOSITÀ, EVENTI, ABBONAMENTO, PROFILO. Routing via `router.push()`.
- `src/components/KPIBanner.tsx` — banner Home (solo cliente): 🔥 STREAK / 🎟️ BIGLIETTI / ⏳ GIORNI/LEZIONI. Carica in parallelo `/streak/status`, `/lottery/status`, `/subscriptions/me` con graceful fallback.

**Modifiche `_layout.tsx`:** 6 tab nascoste con `href: null` (alimentazione, abbonamento, curiosita, classifica, eventi, profilo) + nuova `altro` con icona `apps`.

**Test agent:** 13/13 PASS su mobile (390x844) e desktop (1280x900).


## Riattivazione Account via WhatsApp per Utenti Archiviati (30 Giugno 2026)
Quando l'admin archivia un cliente, il cliente all'ingresso vede la schermata "Account Sospeso" (in `app/(tabs)/profilo.tsx`). Aggiunta una CTA verde WhatsApp **"RIATTIVA ACCOUNT E ABBONAMENTO"** sopra il pulsante logout.

**Flow:**
1. Click sulla CTA → si apre un Modal con 5 opzioni di abbonamento (radio): Lezione Singola (10€), 8 Lezioni (55€), 16 Lezioni (95€), Mensile (65€), Trimestrale (175€).
2. Selezionata una opzione, il pulsante "APRI WHATSAPP E INVIA" diventa attivo.
3. Click → apre `wa.me/393395020625` con messaggio pre-compilato:  
   `Ciao Daniele! Sono [Nome Cognome] e vorrei riattivare il mio account su DanoFitness.\n\nAbbonamento scelto: [tipo] ([prezzo])\n\nFammi sapere come procedere. Grazie!`

**File modificato:** `app/(tabs)/profilo.tsx` (import `Linking` + `Platform`, state `showReactivateModal`/`selectedReactivateKey`, costanti `DANIELE_WA_NUMBER` e `REACTIVATION_OPTIONS`, helper `buildReactivationMessage`/`handleOpenWhatsAppReactivation`, Modal con radio list e stili).

**Test:** Verifica e2e tramite Playwright — `wait_for_selector('text=Account Sospeso')` + click testID `archived-reactivate-btn` + selezione `reactivate-option-mensile` → tutti i selector trovati, modal funzionante. TypeScript compile pulito su `profilo.tsx`.

## Pannello Avvisi Popup — Admin Self-Service (2 Luglio 2026)
Sistema completo per gestire i popup di avviso dall'Admin senza dover richiedere modifiche al codice.

**Backend (`backend/server.py`)**: nuova collezione `admin_announcements` + endpoints:
- `GET /api/announcements/active` → lista annunci ATTIVI + non scaduti (visibile ad ogni utente loggato non archiviato)
- `GET /api/admin/announcements` → lista completa (admin)
- `POST /api/admin/announcements` → crea
- `PUT /api/admin/announcements/{id}` → modifica (con flag `scadenza_clear` per rimuovere scadenza)
- `PATCH /api/admin/announcements/{id}/toggle` → attiva/disattiva
- `DELETE /api/admin/announcements/{id}` → elimina definitivo

**Campi annuncio:** `titolo`, `messaggio`, `colore` (orange/red/yellow/blue/green), `lampeggiante` (bool), `attivo` (bool), `scadenza` (datetime opzionale).

**Frontend:**
- `src/components/AdminAnnouncementPopup.tsx` — fetcha annunci attivi all'apertura app, mostra i popup **a cascata (uno alla volta)**, con contatore "Avviso X di N". Titolo lampeggiante se abilitato. Pulsante "OK, ho letto" (chiude solo la sessione) + "Non mostrarmi più oggi" (localStorage per ID, reset a mezzanotte).
- `src/components/AdminAnnouncementsPanel.tsx` — pannello: form completo (titolo/messaggio/scelta colore/switch lampeggiante/switch attivo/scadenza YYYY-MM-DD + HH:MM), lista card con badge stato (ATTIVO/OFF/SCADUTO), azioni per card (Attiva/Disattiva, Modifica, Elimina).
- Nuova route `app/(tabs)/avvisi.tsx` con header dedicato — la tab compare **in fondo nella barra bottom** con icona 📢 (visibile solo admin, href `null` per gli altri).
- `<AdminAnnouncementPopup />` renderizzato in `app/(tabs)/_layout.tsx` per tutti gli utenti non archiviati.

**Test:** Backend testato end-to-end via curl (create × 2, list active, toggle, delete). Popup client visibile all'apertura app (Playwright: `wait_for_selector('[data-testid^="announcement-popup-"]')` ✅). Route `/avvisi` renderizza correttamente. TypeScript compile pulito.

**Come si usa (dal telefono di Daniele):**
1. Tap sulla tab **Avvisi** 📢 nella barra in basso → click **NUOVO**
2. Compila titolo, messaggio, sceglie colore, opzionale lampeggio + scadenza
3. Salva → il popup appare a **tutti** i clienti/istruttori alla prossima apertura app
4. Per rimuoverlo: Disattiva (rimane in archivio) o Elimina (definitivo)

**Aggiornamento (2 Luglio 2026 - richiesto da Daniele):** la voce "Avvisi" è stata **spostata dalla sub-tab interna del pannello Admin alla barra di navigazione in basso** (perché "si leggeva malissimo" tra le altre sub-tab). Ora è una tab dedicata top-level tipo Home/Prenota/Admin, visibile solo per l'admin.

## Pannello Orari & Lezioni — Admin Self-Service (7 Luglio 2026)
Nuova tab dedicata `📅 Orari` (icona calendar) nella barra bottom, visibile solo per admin.

**Backend** (`server.py` sezioni ATTIVITÀ e ADMIN LESSONS CRUD):
- Nuova collection `activities` con seed automatico di 6 attività di default (circuito, funzionale, pilates, yoga, acquapower, acquagag) su startup se collezione vuota. Ogni doc: `key`, `nome`, `colore`, `icona`, `is_default`.
- Endpoints attività: `GET /api/activities`, `POST/PUT/DELETE /api/admin/activities`. Delete guard: rifiuta se attività ancora in uso da lezioni.
- Endpoints lezioni: `POST/PUT/DELETE /api/admin/lessons` con validazione giorno (VALID_DAYS) + orario HH:MM regex + tipo_attivita esistente + no duplicati (stesso giorno+orario). Cache `all_lessons` invalidata su ogni CUD.

**Frontend:**
- `src/components/LessonScheduleManager.tsx` — componente principale: vista lista raggruppata per giorno (Lunedì..Domenica) con card lezione (orario, attività, coach, descrizione, Modifica/Elimina). Header con pulsanti "NUOVA LEZIONE" (form completo) e "Gestisci Attività" (sotto-modale). Ogni giorno ha un "Aggiungi" quick-shortcut.
- Sotto-modale `ActivitiesModal`: aggiungi/rimuovi attività (nome + palette 10 colori). Attività default hanno badge "DEFAULT".
- `app/(tabs)/orari.tsx` — route dedicata con `isAdmin` gate + `<LessonScheduleManager />`.
- Tab bar entry in `_layout.tsx` con `href` admin-only + icona 📅.
- `api.ts` aggiornato con tipi `Activity`, `ActivityPayload`, `LessonPayload` + 7 nuovi metodi API.

**Test (iteration_13.json):** Backend 100% (6/6 pytest passati) — seed, CRUD, duplicate/in-use guards, validation, cache invalidation, admin auth. Frontend 100% — tab visibile, route caricata, lezioni renderizzate correttamente, modal creazione OK. Cleanup automatico. Nessun bug trovato.

**Come si usa:**
1. Tap sulla tab 📅 **Orari** nella barra in basso.
2. **NUOVA LEZIONE** → scegli giorno chip, digita orario (HH:MM), scegli attività chip, coach, opzionale descrizione, SALVA.
3. **Gestisci Attività** → aggiungi nuove tipologie (Zumba, Spinning, ecc.) con colore custom. Le default non si eliminano se usate.
4. **Modifica/Elimina** dalla card della singola lezione.


## Duplica Settimana + Notifiche Sonore (7 Luglio 2026)

### Duplica Settimana (Backup/Restore Orario)
Nuova collezione `schedule_snapshots` con endpoints admin CRUD:
- `POST /api/admin/schedule-snapshots` → crea snapshot dell'orario corrente (nome opzionale, default "Backup DD/MM/YYYY HH:MM")
- `GET /api/admin/schedule-snapshots` → lista (proiezione senza campo pesante `lessons`)
- `POST /api/admin/schedule-snapshots/{id}/restore` → delete tutte le lezioni correnti + insert dallo snapshot + cache invalidation
- `DELETE /api/admin/schedule-snapshots/{id}` → elimina snapshot
- Cap alzato a 2000 lezioni per sicurezza future.

Frontend: nuovo sotto-modale `SnapshotsModal` in `LessonScheduleManager.tsx` accessibile via pulsante "Duplica Settimana" nel pannello Orari. UI: form nome + salva + lista backup con azioni Ripristina/Elimina. Confirm dialog al restore (avviso di sostituzione totale).

### Notifiche Sonore + Badge Tab Avvisi
- **Web Audio API ding** (`src/utils/notificationSound.ts`): 2 note (C6 + G5 con 80ms delay) per un effetto campanella. Cross-browser, senza asset esterni. No-op su native.
- **`AdminAnnouncementPopup`** ora suona il ding UNA volta per ogni avviso nuovo mai visto. Traccia gli ID in localStorage key `announce_sounds_played` (permanente, cap 500 ID). Non risuona su riaperture app.
- **Badge tab Avvisi** in `_layout.tsx`: state `activeAnnouncementCount` con polling 60s. Se N > 0 mostra pallino rosso con numero sul tab 📢.

### Test (iteration_14.json)
- Backend 100% — 13/13 pytest passati (auth gating, CRUD, list projection, restore E2E preserva giorno/orario/tipo/coach, error handling 400/404).
- Frontend 100% — pulsante Duplica Settimana visibile, modale creazione OK, restore/delete verificati. Ding: localStorage popolato al primo popup, NON re-fired al reload. Badge Avvisi: numero corretto nel bottom bar.
- Test file: `/app/backend/tests/test_schedule_snapshots.py`.



## Task Pianificati Futuri
### P1
- Sistema Notifiche In-App (icona campanella) per lezioni cancellate, abbonamenti in scadenza, classifica
- "Porta un Amico" (sistema referral per biglietti lotteria bonus)
- Gamification avanzata (streak e milestone)

### P2  
- Integrazione Instagram per bonus
- UI/UX: Dark/Light mode, calendario visuale, pagina statistiche personali
- Aggiornamento dipendenze frontend outdated

### P3
- Modularizzazione server.py (~5400 righe) in router separati


## Web Push Notifications (7 Luglio 2026)

**Obiettivo**: notifiche di sistema sul telefono dei clienti **anche ad app chiusa** quando l'admin pubblica un avviso.

### Backend (`server.py` sezione WEB PUSH NOTIFICATIONS)
- Aggiunta libreria `pywebpush==2.3.0` in requirements.txt.
- VAPID keys generate una tantum (secp256r1) e salvate in `/app/backend/.env`: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:danielebrufani@gmail.com`.
- Nuova collezione `push_subscriptions` (fields: user_id, endpoint, p256dh, auth, created_at, updated_at).
- Endpoints:
  - `GET /api/push/vapid-public-key` (pubblico, no auth) → chiave VAPID per il client
  - `GET /api/push/status` (auth) → { subscribed, devices }
  - `POST /api/push/subscribe` (auth) → upsert idempotente per (user_id, endpoint)
  - `POST /api/push/unsubscribe` (auth) → rimuove sub
- Helper `send_push_to_all_users(title, body, tag)` → itera su tutte le sub (escluse archiviate), invia webpush, cleanup automatico su 404/410 (subscription scadute).
- Hook nell'endpoint `POST /admin/announcements` e `PATCH /admin/announcements/{id}/toggle`: se l'annuncio viene creato/riattivato con `attivo=true`, invia push a tutti in tempo reale. Response include `push_stats={sent, failed, expired_cleaned}`.

### Frontend
- Service worker `/app/frontend/public/sw.js` (già esistente, patchato per `data.tag` dinamico dal backend). Gestisce `push` event (mostra notification con vibrate + sound), `notificationclick` (apre l'app o focus).
- Nuovo componente `src/components/PushNotificationButton.tsx`:
  - Detection stabile del support browser via `useState(lazy)` (fix bug iter_15).
  - Legge `Notification.permission` all'apertura.
  - Rendering condizionale: `push-btn-unsupported` (no serviceWorker/PushManager), `push-btn-denied` (permission=denied), `push-btn-subscribe` (default, CTA arancione), `push-btn-unsubscribe` (già attivo, verde).
  - Flow subscribe: `Notification.requestPermission()` → `serviceWorker.register('/sw.js')` → `getVapidPublicKey()` → `pushManager.subscribe({applicationServerKey})` → `pushSubscribe(endpoint+keys)` a backend.
- Pulsante integrato in `app/(tabs)/altro.tsx` in fondo alla schermata (visibile a tutti gli utenti non archiviati).
- 4 nuovi metodi `apiService`: `getVapidPublicKey`, `getPushStatus`, `pushSubscribe`, `pushUnsubscribe`.

### Test
- **Iteration_15**: Backend 100% (10/10 pytest). Frontend bug: pulsante non renderizzato per `checking` gate.
- **Iteration_16 (retest)**: Frontend 100% dopo fix del gate + stabilizzazione `isSupported`. Card `push-btn-denied` visibile in chromium headless (permission=denied by default), tutte le grid altro-card restano visibili sopra.

### Limitazioni note
- iOS Safari richiede che l'app sia stata **"aggiunta a Home"** dal browser prima di poter ricevere push (iOS 16.4+). Il messaggio nel card `push-btn-unsupported` guida l'utente.
- Broadcast attualmente sincrono all'interno della create/toggle announcement handler. Con centinaia di subscriber sarà da spostare in `BackgroundTasks`. Cap 5000 sub per broadcast.

### Come si usa (Daniele)
1. Ogni cliente apre l'app → tab **Altro** → in fondo trova il pulsante arancione **"ATTIVA NOTIFICHE PUSH"** → tap → il browser chiede il permesso → conferma.
2. D'ora in avanti, ogni volta che Daniele pubblica un nuovo annuncio dalla tab **Avvisi**, quel cliente riceve una notifica di sistema sul telefono (con suono) anche se l'app è chiusa.
3. Per disattivare: tap sul pulsante verde "NOTIFICHE ATTIVE ✓".

## Popup Opt-in Notifiche per Utenti Esistenti (7 Luglio 2026)

**Obiettivo**: al prossimo accesso, tutti i VECCHI utenti che non hanno ancora attivato le notifiche push vedono un popup con pulsante "ATTIVA NOTIFICHE". Frequenza scelta dall'utente: **una volta al giorno** finché non attivano (opzione b).

### Implementazione
- Nuovo util condiviso `src/utils/pushSubscribe.ts`: `isPushSupported()` + `subscribeToPush()` (logica estratta da `PushNotificationButton`, ora usata da entrambi i componenti — niente duplicazione).
- Nuovo componente `src/components/PushOptInPopup.tsx` (Modal, palette arancione #FF6B00, titolo Bebas "NON PERDERTI NIENTE!"):
  - Mostra SOLO se: web + push supportate + `Notification.permission !== 'denied'` + non già subscribed (check `GET /push/status`) + non dismissato oggi (localStorage `push_optin_dismissed_date`).
  - Skip per nuovissimi iscritti (`onboardingStatus.is_brand_new && can_self_activate_trial`) perché hanno già il pulsante nel WelcomeGate. Il check onboarding è SALTATO per admin/istruttore (non vedono mai il gate ma l'endpoint li segna brand_new).
  - CTA "ATTIVA NOTIFICHE" → `subscribeToPush()`; successo = stato verde "NOTIFICHE ATTIVE!" + auto-chiusura 2.2s; permesso negato dal prompt = dismiss silenzioso; errore = messaggio inline.
  - "Non ora, ricordamelo domani" / X = salva data odierna in localStorage → riappare domani.
  - testIDs: `push-optin-popup`, `push-optin-activate`, `push-optin-dismiss`, `push-optin-close`.
- Montato in `app/(tabs)/_layout.tsx` dopo `AdminAnnouncementPopup` (`!isArchived`).

### Test (self-test Playwright, 7 Lug 2026)
- Admin login → popup visibile, CTA+dismiss presenti, dismiss chiude e salva localStorage, reload → non riappare oggi. ✓
- Client nuovissimo → NO popup, WelcomeGate col suo pulsante push (refactor intatto). ✓
- Nota headless: `Notification.permission` è 'denied' di default in chromium headless → testato con override init-script a 'default'.
- Nota ambiente: dopo la creazione dei nuovi file Metro serviva un bundle stale → risolto con `supervisorctl restart frontend`.

## Debug: popup non appare in produzione (7 Luglio 2026, sera)

**Segnalazione utente**: dopo "Save to Github", aprendo un profilo vecchio su Android/PC il popup notifiche non appare.

### Diagnosi (verificata con curl sul live)
- Frontend Vercel (danofitness23.vercel.app): AGGIORNATO ✓ (il bundle `entry-83da404e...js` contiene `push-optin-popup`).
- Backend Render (https://diobestia.onrender.com): **VECCHIO** ✗ — `/api/push/status` → 404, `/api/push/vapid-public-key` → `{"publicKey":"temp"}` (stub legacy pre-13:06 del 7/7).
- Il popup chiama `GET /push/status` prima di mostrarsi → 404 → catch silenzioso → popup nascosto. Comportamento coerente col codice.
- Causa: il deploy Render non è partito/è fallito dopo il push. In più su Render MANCANO le env `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (sono solo nel .env locale, gitignorato).

### Fix applicati in preview
- Rimossi endpoint push LEGACY duplicati in `server.py` (ex righe 4608-4638: GET vapid con `publicKey`, POST subscribe su `users.push_subscription`, DELETE unsubscribe). Restano solo i nuovi (righe ~1144-1195, collection `push_subscriptions`). Endpoint expo-token e helper legacy `send_push_notification` intatti (usati in 5 punti).
- Sanity check preview: vapid-public-key restituisce `public_key` corretto, push/status 200 con auth. ✓

### Azioni RICHIESTE ALL'UTENTE su Render (dashboard servizio "diobestia")
1. Environment → aggiungere: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (valori nel .env backend locale).
2. Manual Deploy → "Deploy latest commit" (o verificare perché l'auto-deploy è fallito negli Events).
3. Verifica: https://diobestia.onrender.com/api/push/vapid-public-key deve rispondere `{"public_key":"BEWmP8..."}` e NON `{"publicKey":"temp"}`.
4. Nuovo "Save to Github" per portare online anche la pulizia dei duplicati.

### Root cause CONFERMATA dai log Render forniti dall'utente (7 Lug 2026)
- Build Render FALLITA: `ERROR: No matching distribution found for emergentintegrations==0.1.0` — il pip freeze della sessione precedente ha incluso `emergentintegrations` in requirements.txt SENZA l'extra index CDN.
- Render usava anche Python 3.14.3 (default) vs 3.11.15 del pod.

### Fix applicati
1. `backend/requirements.txt`: aggiunta prima riga `--extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/` (verificato: tutte le altre 126 pin esistono su PyPI pubblico, incluso google-auth==2.49.0.dev0; solo emergentintegrations sta sul CDN). Dry-run pip OK.
2. Creato `backend/.python-version` = `3.11.15` per allineare Render all'ambiente di sviluppo (alternativa: env var PYTHON_VERSION su Render).

### Prossimi step utente: Save to Github → Render deploy → aggiungere 3 env VAPID su Render → verificare /api/push/vapid-public-key.

### Fix definitivo VAPID senza intervento su Render (7 Lug 2026, sera)
- Utente ha chiesto "fallo tu" (non vuole/riesce a modificare le env su Render, dove VAPID_PUBLIC_KEY è settata al placeholder "temp").
- Soluzione: in `server.py` (sezione WEB PUSH) le chiavi VAPID ora hanno fallback nel codice: `_vapid_from_env()` usa l'env solo se presente e != "temp", altrimenti le chiavi ufficiali del progetto (_DEFAULT_VAPID_PUBLIC_KEY/_DEFAULT_VAPID_PRIVATE_KEY, le stesse del .env locale). VAPID_SUBJECT default mailto:danielebrufani@gmail.com.
- Testato: env="temp" → chiave vera; env mancante → chiave vera; env custom → rispettata. Endpoint preview OK.
- NOTA: dopo il prossimo Save to Github, Render risponderà con la chiave vera SENZA toccare le env. Se in futuro si ruotano le chiavi, basta settare le env su Render (hanno precedenza, tranne "temp").
- NOTA BROWSER: l'utente usa Brave su Android → per ricevere push serve attivare "Usa i servizi Google per la messaggistica push" in brave://settings/privacy (di default è OFF su Brave).

## RIMOZIONE Popup Opt-in Notifiche (7 Lug 2026, sera - richiesta utente)
- Utente: "togli le notifiche danno problemi" → rimosso il popup opt-in all'accesso.
- Eliminato `src/components/PushOptInPopup.tsx`; rimossi import+mount da `app/(tabs)/_layout.tsx`; aggiornato commento in `pushSubscribe.ts`.
- RESTA ATTIVO: tutto il sistema web push (backend + service worker + pulsante "ATTIVA NOTIFICHE PUSH" nel tab Altro e nel WelcomeGate + fallback chiavi VAPID in server.py). Solo il popup automatico è stato tolto.
- Verificato con screenshot: login admin → nessun popup, dashboard OK.
- Se in futuro l'utente rivuole il popup: recuperabile da git history (commit del 7/7 pomeriggio, componente PushOptInPopup).

## Ricerca Utenti Admin: inclusi gli ARCHIVIATI (9 Lug 2026)
- Richiesta: "inserisci nella ricerca utenti ANCHE GLI UTENTI ARCHIVIATI".
- `admin.tsx`: `filteredUsers` ora, SOLO quando c'è una query di ricerca, unisce `users` + `archivedUsers` (dedup per id). Senza query la lista mostra solo gli attivi come prima (gli archiviati hanno la loro tab "Archivio").
- Card utente archiviato nei risultati: badge viola "ARCHIVIATO" (testID `archived-badge-{id}`), pulsante verde "Riattiva" (testID `restore-user-{id}`, chiama `handleRestoreUser`) al posto di "Archivia"; nascosto il pulsante "Istruttore" per gli archiviati. Contatore "X di N" ora usa attivi+archiviati come denominatore.
- Test Playwright: ricerca "Test Client" archiviato → badge+Riattiva OK; ricerca "Marco" attivo → nessun badge, Archivia presente. Utente di test poi ripristinato.
- NOTA: 2 errori TS pre-esistenti in admin.tsx righe ~1205/1215 (prop 'cognome' su tipo booking) NON introdotti da questa modifica, non bloccanti per Metro.

## Lezioni SPECIALI una tantum + Acquagym venerdì 17/07 (13 Lug 2026)
- Richiesta: "lezione speciale solo per questa settimana venerdì 18.30 acquagym ALLA PISCINA CAMPING". Oggi (orologio server) = lunedì 13/07/2026 → venerdì = 2026-07-17. (Primo tentativo con 10/07 corretto: era già passato.)
- **Backend** (`server.py`):
  - Campo `data_specifica` (YYYY-MM-DD, opzionale) su lessons: LessonCreate/Update/Response.
  - `_lesson_is_visible()`: le lezioni una tantum spariscono da GET /lessons e /lessons/day dopo la loro data.
  - `_validate_data_specifica()`: valida formato e DERIVA il giorno della settimana dalla data (GIORNI_IT_ORDER).
  - Dup-check giorno+orario ora include data_specifica (una speciale può coesistere con una ricorrente stesso slot).
  - `create_booking`: se lesson.data_specifica != data_lezione → 400 "lezione speciale valida solo il DD/MM/YYYY".
  - Startup migration idempotente: attività "acquagym" (#00C8FF, pool) + upsert lezione {venerdi, 18:30, data_specifica 2026-07-17, coach Daniele, descr Piscina Camping} + cleanup tentativo 10/07. Girerà su PROD al prossimo deploy Render.
- **Frontend**: `Lesson`/`LessonPayload` +data_specifica; `constants.ts` ATTIVITA_INFO +acquagym; `prenota.tsx` getLessonsForDate (filtra per data, 3 call sites) + badge giallo "⭐ LEZIONE SPECIALE · SOLO QUESTA SETTIMANA"; `LessonScheduleManager.tsx` campo form "Lezione speciale: solo per una data (opzionale)" (testID lesson-form-data-specifica) + badge "SOLO DD/MM" nella lista (testID lesson-oneoff-{id}).
- **Test**: curl prenotazione data sbagliata → 400 ✓; data giusta 17/07 → creata (poi cancellata) ✓; screenshot prenota: venerdì 17 mostra Acquagym+badge, lunedì no ✓. TSC pulito.
- NOTA: testclient_kpi@test.com ora ha PROVA 7 GIORNI attiva (scade 20/07) — attivata per il test.
- L'admin può creare future lezioni una tantum da Orari → Nuova Lezione → campo data.

## Rimozione lezione speciale scaduta + fix viste (27 Lug 2026)
- Segnalazione: nel profilo admin restava la lezione venerdì 18:30 (acquagym speciale del 17/07, ormai scaduta).
- Cause trovate: (1) la migrazione upsert la RICREAVA ad ogni riavvio del server (Render riavvia spesso); (2) tre viste leggevano le lezioni senza filtro data_specifica: /admin/weekly-bookings (riga ~3449), scheduler lezioni (riga ~3921), vista settimana istruttore (riga ~4361).
- Fix in server.py: filtro `data_specifica == data del giorno` nelle 3 viste; migrazione sostituita con CLEANUP (delete_many acquagym data_specifica 10/07+17/07). Cancellazione sicura: lo storico prenotazioni gestisce lesson=None e usa lesson_data embedded.
- Azione diretta su PROD: eliminata via DELETE /admin/lessons/6a5556d3a5b57eb614b79cb9 → vista settimanale prod ora mostra venerdì solo 08:30 e 20:15. ✓
- ⚠️ Serve Save to Github: senza deploy, la vecchia migrazione su Render ricreerà la lezione al prossimo riavvio! Col deploy: cleanup automatico + fix permanenti.

## Bug riaccredito lezione a pacchetto ESAURITO (27 Lug 2026)
- Segnalazione: admin non riusciva a riaccreditare una lezione a Giacomo Betti (pacchetto lezioni_16 esaurito: ultima lezione scalata oggi per la 20:15, rimanenti=0, "scaduto").
- ROOT CAUSE: `GET /subscriptions` (lista admin) SALTAVA tutti gli abbonamenti scaduti/esauriti → il pacchetto spariva dalla tab Abbonamenti e non c'era NESSUN modo di modificarlo/riaccreditarlo dall'app. (Lo state `expiredSubscriptions` nel frontend non era mai renderizzato; la UI card supportava già badge SCADUTO + matita.)
- Flussi verificati SANI: admin-remove booking con riaccredita (+1 ok), force-add con scala, PUT /subscriptions.
- FIX backend `get_all_subscriptions`: ora include anche l'ULTIMO abbonamento scaduto/esaurito per ogni utente che NON ha un abbonamento valido (esclusi archiviati), con scaduto=True → l'admin lo vede con badge SCADUTO e può modificarlo (matita → +1 lezioni).
- DATO PROD SISTEMATO subito via API: Giacomo Betti rimanenti 0→1, ora visibile in lista. La prenotazione di stasera resta valida e già scalata.
- Test preview: pacchetto a 0 → visibile scaduto:true → PUT +1 → scaduto:false. ✓
- ⚠️ Save to Github necessario per portare il fix visibilità sull'app live.

## Prenotazione manuale = stessa modalità dei clienti (28 Lug 2026)
- Richiesta: la prenotazione manuale admin NON deve scalare subito la lezione; deve seguire le regole delle prenotazioni clienti (scalatura via SCHEDULER ~30 min dopo l'inizio lezione).
- Backend: `AdminForceBookingCreate.scala_lezione` default True→False (endpoint /admin/bookings/force-add).
- Frontend admin.tsx: rimosso checkbox "Scala lezione dall'abbonamento" e stato `addParticipantScala`; la modale ora mostra nota informativa "Scalatura automatica"; handleConfirmAddParticipant invia sempre scala_lezione:false; messaggio aggiornato.
- DATI PROD corretti per Anna Bertinelli (prenotata oggi 28/07 18:30 acquapower con scalatura immediata errata): rimossa con riaccredito (3→4 rimanenti) e ri-aggiunta senza scalatura → stasera ~19:00 lo scheduler scalerà normalmente (4→3).
- BONUS FIX: rimossa corruzione in coda a admin.tsx (righe duplicate spezzate dopo StyleSheet, causava errori TS1005) — probabilmente residuo di un write precedente.
- Test: force-add senza param → scalata False ✓; TSC pulito (restano solo 2 warning pre-esistenti 'cognome' righe ~1197/1207) ✓.
- ⚠️ Save to Github necessario: sull'app live il vecchio toggle (default ON) scala ancora subito finché non deploya.

## Popup + Banner NUOVI ORARI INVERNALI 2026/27 (21 Ago 2026)
- Richiesta: popup all'apertura con "nuovi orari" + finestra per aprire/salvare l'immagine dello schema; popup SOLO alla prima apertura; poi banner in evidenza in home che apre lo schema consultabile.
- Immagine schema (fornita dall'utente, orari invernali dal 8 settembre): salvata in `/app/frontend/public/orari-invernali-2026.png` (1024x572, servita staticamente anche su Vercel).
- Nuovo componente `src/components/NuoviOrariBanner.tsx` con 3 export:
  - `OrariSchemaModal`: viewer fullscreen con immagine + pulsante "SALVA IMMAGINE" (download via anchor, solo web) (testID orari-schema-modal, orari-save-btn, orari-close-btn).
  - `NuoviOrariPopup`: popup SOLO PRIMA APERTURA (localStorage `nuovi_orari_2026_popup_seen`, marcato al dismiss), anteprima cliccabile "TOCCA PER INGRANDIRE", CTA "GUARDA LO SCHEMA", link "OK, visto! Lo ritrovi in Home" (testID nuovi-orari-popup, -view, -dismiss, -close, -preview). Montato in `(tabs)/_layout.tsx` per !isArchived.
  - `NuoviOrariBanner`: banner arancione in home.tsx subito dopo l'hero (solo vista client, riga ~1084), apre il viewer (testID nuovi-orari-banner).
- Test Playwright 5 step: popup prima apertura ✓, viewer+salva ✓, dismiss ✓, banner home→viewer ✓, reload→popup non riappare ✓.
- NOTA: quando gli orari invernali entreranno in vigore (8 set) le lezioni nel DB andranno aggiornate (l'utente può farlo dal tab Orari admin o chiedere migrazione).
- ⚠️ Save to Github per pubblicare su Vercel (immagine inclusa nell'export).

### Sostituzione immagine orari (21 Ago 2026)
- Sostituita `/app/frontend/public/orari-invernali-2026.png` con la nuova versione fornita (1375x768, "da Lunedì 7 Settembre" invece di 8).
- `NuoviOrariBanner.tsx`: IMG_URL con cache-buster `?v=2`, IMG_RATIO 1375/768, testi aggiornati 8→7 settembre (popup, viewer, banner).
- Verificato con screenshot: popup e anteprima mostrano la nuova immagine e "lunedì 7 settembre". ✓

## Flusso approvazione prova + WhatsApp benvenuto/bentornato (24 Ago 2026)
- Richiesta: alla registrazione l'admin decide se concedere la settimana di prova (nuovi) o dare il bentornato (vecchi clienti che tornano, senza prova). Messaggi WhatsApp precompilati per entrambi i casi. Notifica push all'admin ad ogni registrazione. Il nuovo iscritto in attesa vede schermata "account in attivazione" con WhatsApp.
- **Backend**: campo `prova_autorizzata` (None=in_attesa/True/False) settato a None alla registrazione; helper `_prova_stato()`; `send_push_to_users()` + `send_push_to_admins()`; push admin "🆕 Nuovo iscritto!" su register (asyncio.create_task); onboarding/status ritorna `prova_stato` e can_self_activate solo se None(legacy)|concessa; self-activate-trial → 403 se non concessa; nuovo endpoint `POST /admin/users/{id}/prova-decisione` {decisione: concedi|nega} (+push "🎁 Settimana di prova sbloccata!" al cliente se concedi); UserResponse.prova_stato in /admin/users.
- **Frontend**: WelcomeGate con `mode: 'prova'|'attesa'` — schermata attesa (testID welcome-waiting-screen/-whatsapp/-refresh) con CTA WhatsApp (wa.me/393395020625) e "Controlla di nuovo"; admin.tsx badge giallo "DA APPROVARE" (pending-badge-{id}) + pulsanti "Concedi prova 7gg" (concedi-prova-{id}) e "Vecchio cliente" (bentornato-{id}) con confirm → API → proposta messaggio WhatsApp precompilato (benvenuto+istruzioni prova / bentornato+scelta abbonamento); api.ts adminProvaDecisione + tipi.
- **Fix collaterale**: NuoviOrariPopup ora salta i nuovissimi col gate attivo (in_attesa o prova da attivare) per evitare sovrapposizione — check onboardingStatus saltato per admin/istruttore (useAuth).
- **Retrocompatibilità**: utenti registrati PRIMA del flusso (campo assente) → comportamento vecchio (prova self-service).
- **Test**: curl completo (register→in_attesa→403→concedi→concessa→attiva OK; nega→403) ✓; screenshot schermata attesa pulita ✓; screenshot admin badge+pulsanti ✓. Push helper loggato (sent=0 in preview: nessuna subscription). Utenti test eliminati tranne demo attesa_ui@test.com.
- NOTA DEBUG: i click Playwright falliti erano intercettati dal modal admin pre-esistente "PROVA ATTIVATA!" sovrapposto — non era un bug.

## FIX Migrazione Orario Invernale 2026/27 (24 Ago 2026)
Bug P0: la migrazione invernale (dry-run trigger 24/08) inseriva le 12 lezioni ma le vecchie migrazioni hardcoded le cancellavano subito (estiva rimuoveva i 17:30 mar/gio, rimozione Pilates cancellava i Pilates di Toto). DB corrotto a 10 lezioni miste.

**Fix in `server.py`:**
1. Migrazione ESTIVA: attiva solo fino al 28/08 (`< 2026-08-29`) E solo se il flag `orario_invernale_2026` NON esiste in `db.migrations` (guard anti-conflitto).
2. Migrazione INVERNALE estratta in `apply_winter_schedule_if_due()`: trigger `>= 2026-08-29` (inizio pausa estiva, prenotazioni congelate), one-shot via flag DB + cache in-memory `_winter_migration_applied`. Chiamata sia da `startup_event` sia dal background task `auto_process_lessons_task` (ogni 2 min) → su Render parte anche SENZA restart. Crea anche l'attività `interval_step` (#FF1493) oltre a circuito/pilates.
3. Rimozione Pilates: gated `< 2026-08-29` + flag DB assente (dal 29/08 il Pilates torna con Toto, non va più rimosso).
4. Frontend `constants.ts`: aggiunta entry `interval_step` in ATTIVITA_INFO (nome, icona fitness-center, colore #FF1493, immagine Unsplash classe fitness).

**Orario invernale (12 lezioni, verificato 1:1 con l'immagine orari-invernali-2026.png):**
- Lun: 13:15 Circuito, 20:15 Funzionale (Daniele)
- Mar: 08:30 Funzionale, 17:30 Circuito (Daniele), 20:15 Pilates (Toto)
- Mer: 13:15 Funzionale, 20:15 Circuito (Daniele)
- Gio: 08:30 Circuito, 17:30 Funzionale (Daniele), 20:15 Pilates (Toto)
- Ven: 13:15 Circuito (Daniele), 20:15 Interval Step (Chiara)

**DB preview riparato manualmente** (12 lezioni + attività interval_step, flag mantenuto) e verificato stabile dopo restart.

**Test:** simulazione prod su DB temporaneo (`/tmp/test_winter_migration.py`): 28/08 → estivo intatto ✓; 29/08 → 12 lezioni, una-tantum preservate, flag+attività creati ✓; 2ª esecuzione idempotente ✓. API `/api/lessons` = 12 lezioni corrette ✓. Screenshot tab Orari: tutte le lezioni renderizzate, Interval Step fucsia OK ✓.

**Comportamento PROD (dopo Save to Github):** fino al 28/08 orario estivo invariato; dal 29/08 (primo restart Render O entro 2 min dal background task) switch automatico all'orario invernale. Prenotazioni riaprono domenica 6/9 ore 9:00 col nuovo orario.

**Task in sospeso:** integrazione Gemini Chat — l'utente ha chiesto "a cosa serve la chat?" → in attesa di conferma se procedere o accantonare.

## Certificato Medico — upload, archiviazione e scadenze (26 Ago 2026)
Richiesta: caricare e archiviare il certificato medico nella scheda cliente, sempre disponibile. Scelte: carica il cliente dal profilo (admin gestisce dalla scheda), gestione scadenza con badge, PDF+JPG/PNG. Sprone: +2 biglietti lotteria alla prima consegna + banner promemoria in Home.

**Storage:** Emergent Object Storage (playbook integration_expert). File su `danofitness23/certificati/{user_id}/{uuid}.{ext}`. Init non bloccante allo startup con retry al primo uso (`_storage_init`, httpx async, fallback URL `https://integrations.emergentagent.com` se `INTEGRATION_PROXY_URL` assente — funziona anche su Render). ⚠️ Su Render serve `EMERGENT_LLM_KEY` nelle env (già usata dalla dieta AI: se la dieta funziona in prod, c'è già).

**Backend (`server.py` sezione CERTIFICATI MEDICI, prima di include_router):**
- Upload CHUNKED base64 (bypass limiti proxy): `POST /api/certificato/upload/start` (valida tipo/chunks/scadenza, admin può passare `target_user_id`) → `upload/chunk` (upsert su `cert_upload_chunks`) → `upload/finish` (assembla, max 10MB, put su storage, upsert `medical_certificates` 1 doc per utente).
- Bonus: +2 biglietti (`wheel_tickets` mese corrente) SOLO alla prima consegna self-service del cliente (flag `users.certificato_bonus_dato`); push agli admin "📄 Certificato medico caricato!" ad ogni upload del cliente.
- `GET /api/certificato/me` (stato+bonus), `GET /api/certificato/me/file` (bytes inline).
- Admin: `GET/PUT/DELETE /api/admin/certificato/{user_id}` (PUT solo scadenza), `GET .../file`.
- Stati calcolati da `_cert_status_from_doc`: mancante | valido | in_scadenza (≤30gg) | scaduto. `GET /admin/users` ora include `certificato_stato` + `certificato_scadenza` (bulk map).
- Indici: `medical_certificates.user_id` unique; TTL 24h su `cert_uploads`/`cert_upload_chunks`.

**Frontend:**
- `src/components/CertificatoMedico.tsx`: `CertificatoCard` (profilo cliente: stato colorato, scadenza, Visualizza via blob+window.open, Carica/Sostituisci con modal, banner bonus, confetti alla vincita), `CertificatoBanner` (Home, visibile se status ≠ valido, CTA → profilo), `CertUploadForm` condiviso (input file dinamico web, compressione immagini canvas 1600px JPEG 82%, PDF raw, progress bar, scadenza GG/MM/AAAA), helper `parseDataIt/formatDataIt/openCertificatoBlob`.
- `src/components/CertificatoAdminModal.tsx`: modal admin (stato, Visualizza, Carica/Sostituisci, modifica Scadenza, Elimina con confirm).
- `admin.tsx`: badge su card utente (verde medkit=valido, giallo CERT IN SCAD., rosso CERT SCADUTO, arancio NO CERT — testID `cert-badge-{id}`) per tutti i non-admin/istruttore (inclusi ruoli legacy 'utente'); pulsante "Cert." (`cert-btn-{id}`) apre il modal; reload lista alla chiusura se cambiato.
- `profilo.tsx` (~473): CertificatoCard solo clienti. `home.tsx` (~1101): CertificatoBanner.
- `api.ts`: tipo `CertificatoInfo`, campi User certificato_*, 9 metodi apiService.

**Fix collaterali trovati dai test:**
- **KPIBanner Home**: leggeva `l.biglietti` ma l'API ritorna `biglietti_utente` → il contatore BIGLIETTI era sempre 0 (bug pre-esistente). Fixato e verificato (mostra 3 con 3 biglietti in DB).
- Badge cert: `data-testid` su View react-native-web non arriva al DOM → migrato a `testID` (fix del testing agent).
- Badge cert esteso ai ruoli legacy 'utente' (nel DB esistono role 'client' E 'utente').

**Test:** backend 24/24 via API reale (upload chunked 900KB→download byte-identico, bonus una tantum, stati scadenza, 403 security, upload admin senza bonus, delete). Testing agent frontend (iteration_18.json): 8/8 scenari UI passati (banner, card, upload con filechooser, confetti+bonus, validazione data, badge admin, modifica scadenza, delete). Cleanup completo: client test tornato a stato pulito.

**Debiti noti (non bloccanti):**
- Warning console "Unexpected text node: ." (~4 occorrenze, appare solo con certi popup admin, pre-esistente, cosmetico — fonte non individuata via grep, tutti i '.' trovati sono correttamente dentro <Text>).
- ~63 `data-testid=` su componenti RN in /app/frontend/app invisibili nel DOM (usare testID) — migrazione massiva rimandata.
- 'Visualizza' blob, path JPG/PNG con compressione e layout mobile 390x844 non coperti dal testing agent (funzionano da codice, da verificare manualmente).

## Fix UI Certificato Medico v2 — popup, countdown, blocco Prenota (26 Ago 2026)
Risolti i 4 bug frontend da iteration_19.json (retest iteration_20.json: 6/6 PASS, 100%).
1. **Popup blocco ricorrente**: il popup rosso 'PRENOTAZIONI BLOCCATE' ora riappare ad OGNI apertura app; il throttle giornaliero localStorage `cert_info_popup_date` si applica SOLO alla variante informativa pre-stagione.
2. **Countdown prioritario**: nuova funzione pura esportata `getPopupVariant(info, oggi)` in `CertificatoMedico.tsx` (priorità: bloccato > countdown se `blocco.motivo && status!=='mancante'` > preObbligo). Con cert scaduto in pre-stagione ora appare il countdown 'X GIORNI RIMASTI'. Rimosso `&& !preObbligo` da `cert-countdown-hint` nella card profilo.
3. **Popup mai per admin/istruttore**: `CertificatoObbligoPopup` attende il caricamento auth (`authLoading`/`user` guard nel useEffect) e ritorna `null` se isAdmin/isIstruttore — eliminata la race condition che bloccava i click nel pannello admin.
4. **Feedback blocco in Prenota** (`prenota.tsx`): helper `showAlert` (window.alert su web, Alert.alert su native) usato in tutto `handleBook`; nuovo state `certBlockInfo` caricato in loadData; banner rosso `prenota-block-banner` (tap → profilo); bottoni lezione con testID `book-btn-{id}`/`cancel-btn-{id}`, se bloccato mostrano lucchetto+'Bloccato' e al click spiegano il motivo; catch 403 ora visibile + refresh stato.
5. **Minore**: modal admin non mostra più '· scade il ...' quando lo stato è RIFIUTATO.
- NOTA AMBIENTE: expo web può servire bundle stale — se una modifica non appare, `sudo supervisorctl restart frontend`.
- Helper test aggiornato: `/app/tests/cert_helper.py` (nuovo comando `upload`).
- ⚠️ Save to Github necessario per portare i fix su Vercel.

## Regola nuovi iscritti — 30gg dal primo abbonamento vero (26 Ago 2026)
Richiesta utente: per i nuovi iscritti i 30 giorni per consegnare il certificato partono dalla data del PRIMO ABBONAMENTO (la prova gratuita NON conta). Confermato da Daniele: chi non ha mai avuto un abbonamento vero non vede countdown né blocco.
- Nuovo campo `users.primo_abbonamento_il` (YYYY-MM-DD): settato in `create_subscription` (server.py ~1450) al primo abbonamento con tipo != prova_7gg (solo se il campo non esiste già); NON settato dalla prova self-activate.
- Backfill idempotente in startup_event: aggregazione min(data_inizio) su subscriptions (tipo != prova_7gg) → set campo per utenti che ne sono privi.
- `_cert_blocco_info` (server.py ~7740): per status mancante/rifiutato l'anchor è max(07/09/2026, primo_abbonamento_il); se il campo manca → nessun motivo/countdown/blocco. Status 'scaduto' invariato (anchor = scadenza cert).
- Testato via curl (4 scenari, tutti PASS): cliente storico → blocco dal 07/10; utente senza abbonamento → nessun countdown; primo abbonamento 15/10 → blocco dal 14/11; solo prova 7gg → nessun countdown. Utenti di test rimossi dal DB.

## Auto-scroll alla sezione certificato (26 Ago 2026)
Richiesta: cliccando il banner certificato si finiva sul profilo ma la card era in fondo, invisibile.
- `profilo.tsx`: param `?cert=<timestamp>` via useLocalSearchParams; ref sullo ScrollView + onLayout sulla wrapper View di `<CertificatoCard />` (certY); doppio scrollTo temporizzato (400ms/1300ms) per gestire il layout che si assesta dopo il load.
- Tutti e 3 gli entry point ora passano il param: banner home (`certificato-banner`), banner Prenota (`prenota-block-banner`), pulsante 'Carica ora' del popup (`goCarica`). Timestamp come valore → il re-tap ri-triggera lo scroll.
- Verificato con screenshot mobile 390x844: dal banner home si atterra direttamente sulla card con pulsante CARICA visibile.

## Scadenza obbligatoria al caricamento (26 Ago 2026)
Richiesta: la data di scadenza al momento del caricamento del certificato deve essere obbligatoria.
- Backend `cert_upload_start` (server.py ~7843): 400 "La data di scadenza del certificato è obbligatoria" se `payload.scadenza` assente.
- Frontend `CertUploadForm` (CertificatoMedico.tsx): label con asterisco, bottone INVIA disabilitato senza data, messaggio di errore se si tenta l'invio senza data. Vale sia per upload cliente che admin (form condiviso).
- Testato: curl 400 senza scadenza / upload_id con scadenza; screenshot conferma label * e bottone disabilitato.
- NOTA RICORRENTE: expo web serve bundle stale dopo modifiche → `sudo supervisorctl restart frontend` prima di verificare.

## Banner admin "Certificato da convalidare" (26 Ago 2026)
Segnalazione: un cliente reale (su APP LIVE) ha caricato un certificato (stato in_verifica) ma l'admin "non ha visto nulla".
- Diagnosi: il push a `send_push_to_admins` funziona a livello di codice ma richiede sottoscrizione push attiva sul device dell'admin; il badge 'DA CONVALIDARE' sulla card utente (tab Utenti) era poco visibile. La prova è avvenuta su PROD (DB preview vuoto).
- Fix: nuovo banner ciano in cima al pannello Admin (`admin.tsx`, dentro lo ScrollView prima del tab riepilogo, quindi visibile su OGNI tab): una riga per ogni utente con `certificato_stato === 'in_verifica'` (testID `cert-pending-banner-{userId}`), tap → apre direttamente `CertificatoAdminModal` (setCertUser). Stili in `adminCertStyles`.
- Testato: upload simulato lato cliente via API (in_verifica) → banner visibile su tab OGGI → tap apre il modal con CONVALIDA/RIFIUTA. Cert di test eliminato.
- Per vederlo su app live serve Save to Github + redeploy Vercel. Il push su live richiede notifiche attivate sul telefono admin.

## Popup admin all'apertura: certificati da convalidare (26 Ago 2026)
Richiesta: "mi basta un messaggio popup quando apro con tutti i nomi dei clienti da convalidare e il link diretto per farlo".
- Backend: nuovo endpoint `GET /api/admin/certificati/da-convalidare` (server.py ~7965, prima di /admin/certificato/{user_id}) → lista {user_id, nome, cognome, uploaded_at} dei cert in_verifica (esclusi archiviati).
- Frontend: nuovo componente `CertificatiDaConvalidarePopup` in CertificatoMedico.tsx (solo admin, appare ad OGNI apertura finché ci sono cert in_verifica, nessun throttle). Riga per cliente (testID `cert-pending-row-{userId}`), tap → `router.push('/admin', {cert_user, t})`.
- Deep-link in admin.tsx: `useLocalSearchParams` legge `cert_user` → quando users caricati, `setCertUser(u)` apre direttamente CertificatoAdminModal.
- Montato in `(tabs)/_layout.tsx` accanto a CertificatoObbligoPopup. api.ts: `adminGetCertificatiDaConvalidare`.
- Testato con screenshot: login admin → popup con nome + data → tap → modal convalida aperto. Cleanup fatto.
- NOTA: errori tsc pre-esistenti in admin.tsx righe ~1254/1264 (cognome su tipo booking) — non runtime, non introdotti da questa modifica.
- VERIFICA LIVE (26 Ago sera): popup admin FUNZIONANTE su danofitness23.vercel.app (screenshot: Carla Starnini in_verifica mostrata all'apertura). Render + Vercel si auto-aggiornano dai push del repo. Se l'utente non lo vede: app vecchia in cache sul telefono → chiudere del tutto e riaprire.

## Popup admin esteso: RICHIESTE IN ATTESA (certificati + nuovi iscritti)
Richiesta: per i nuovi iscritti arrivava solo il push, l'admin vuole anche il popup all'apertura con i nomi e link diretto.
- Backend: nuovo `GET /api/admin/registrazioni/in-attesa` → utenti client non archiviati con `prova_autorizzata` presente e null (= in_attesa). NB: query con $exists per escludere utenti legacy senza campo.
- Popup `CertificatiDaConvalidarePopup` rinominato concettualmente "RICHIESTE IN ATTESA": 2 sezioni — 🆕 nuovi iscritti (righe verdi, testID `reg-pending-row-{id}`, tap → `/admin?user_search=Nome Cognome` → tab Utenti con ricerca precompilata e pulsanti Concedi prova/Vecchio cliente) e 📄 certificati (righe ciano, invariate, tap → modal convalida).
- admin.tsx: nuovo param `user_search` → setActiveTab('utenti') + setUserSearchQuery.
- Fix lint: sostituiti tutti i 20 `except:` bare con `except Exception:` in server.py (pre-esistenti).
- Testato con screenshot: popup con entrambe le sezioni → tap su nuova iscritta → scheda con "Concedi prova 7gg" visibile. Cleanup cert test fatto.

## Azzeramento lotteria — nuova stagione (5 Set 2026)
Richiesta: azzerare la lotteria e ripartire da lunedì 7/9 con la lotteria mensile. Scelte utente: bonus certificato (+2) restano validi; storico vincitori conservato; bonus cert SOLO alla convalida admin (verificato: già così, flag `certificato_bonus_dato` anti-doppione, nessun bonus se rifiutato).
- Migrazione one-shot in startup_event (flag db.migrations `lottery_reset_stagione_2026_27`): `wheel_tickets.delete_many({mese: {$lte: '2026-08'}})`. In preview: 6 doc rimossi. Su PROD si applica da sola al prossimo deploy.
- I doc `streak_bonuses` (flag bonus_3/5_dato) NON vengono toccati → il retro-fix streak allo startup non ri-crea i biglietti cancellati.
- Meccanica invariata: biglietti = allenamenti del mese + bonus (mese corrente '2026-09' parte da 0, prenotazioni possibili solo dal 7/9). Prima estrazione nuova lotteria: 1 OTTOBRE ore 12:00, 3 vincitori, esclusi vincitori estrazione precedente.
- Verificato via API: biglietti_utente 0, totale_biglietti 0, prossima_estrazione 2026-10-01T12:00.

## RESTYLE "WINTER KINETIC OBSIDIAN" — nuova stagione (5 Set 2026)
Richiesta: cambio look d'impatto su sfondo nero, colorato, con immagini grafiche nelle sezioni. Scelte utente: TUTTI i punti, colore dominante ROSSO fuoco (#FF3B30), font maiuscolo, biglietto dorato stile Willy Wonka.
- Design guidelines in /app/design_guidelines.json (design_agent, archetype Performance Pro).
- **Token** (`constants.ts` COLORS): background #0A0A0C, surface #121216, primary #FF3B30, secondary #00E5FF, accent oro #FFD700, lime #39FF14. `theme.ts`: glow rossi. Chiavi invariate (compatibilità totale).
- **8 grafiche custom generate** (Gemini image) hostate su static.prod-images.emergentagent.com, salvate in constants.ts: FITNESS_IMAGES.hero (atleta battle ropes red neon), COURSE_IMAGES{circuito,funzionale,pilates,interval_step}, BRAND_IMAGES{goldenTicket (Willy Wonka DANO FITNESS), premiOroBg, loginBg}.
- **Home** (`home.tsx`): hero 300px "STAGIONE / 2026/27" gigante con banda diagonale rossa glow + saluto; benessereTitle uppercase.
- **KPIBanner.tsx**: riscritto — 3 tiles tattiche separate con bordi glow (verde streak/oro biglietti/rosso abbonamento), numeri Bebas 40.
- **Prenota** (`prenota.tsx`): card lezione = locandina con ImageBackground COURSE_IMAGES per tipo_attivita + overlay nero 0.68 + orario Bebas 32. Struttura: lessonCard > ImageBackground > overlay + lessonRow; partecipanti fuori dall'immagine.
- **Premi** (`premi.tsx`): VEGAS_COLORS → nero #0A0A0C/oro #FFD700/rosso #FF3B30; immagine golden ticket nella card I TUOI BIGLIETTI (import BRAND_IMAGES sopra VEGAS_COLORS).
- **Login** (`login.tsx`): sfondo atleta silhouette rossa full-screen + overlay nero 0.62 (rimosso SummerSilhouettes dal login).
- Nav bar eredita nero+rosso dai token. Admin verificato ok su nero.
- Verifica visiva: 5 screenshot (login/home/prenota-locandine/premi/admin) tutti OK. Per vedere le locandine in Prenota ho temporaneamente spostato PAUSA_FINE e poi RIPRISTINATO a '2026-09-06' (verificato).
- Errori tsc pre-esistenti non correlati: home.tsx 399, admin.tsx 1254/1264.
- NON ancora fatto: restyle schema orari modal (OrariSchemaModal) e admin LessonScheduleManager con immagini; StreakBanner/PausaEstiva/NuoviOrari banner mantengono i loro colori originali (già compatti e neon).

## Tab Abbonamento in barra principale (5 Set 2026)
- `_layout.tsx`: Tabs.Screen "abbonamento" spostato subito dopo "home" (ordine = ordine dichiarazione), title 'Abbonam.', href visibile solo ai clienti (null per admin/istruttore/archiviati).
- `altro.tsx`: rimossa la card ABBONAMENTO dalla griglia.
- Verificato: barra = Home | Abbonam. | Prenota | Ruota Quiz | Shop | Altro; schermata abbonamento ok sul nuovo tema.
- Rimossa anche la card CHIEDI AL MAESTRO da Altro (route /maestro resta nel codice ma non raggiungibile dalla griglia). Altro ora: Dieta AI, Classifica, Curiosità, Eventi, Profilo.

## Restyle sezione Abbonamento (5 Set 2026)
Richiesta: sezione più curata, font più grandi, info chiare circoscritte in quadrati.
- `abbonamento.tsx`: titolo Bebas 32 uppercase; badge stato più grande con bordo glow verde; NUOVA griglia 2x2 di quadrati (tilesGrid/tile): PACCHETTO (rosso), PAGAMENTO Saldato/Da saldare (verde/arancio), INIZIO (ciano), SCADENZA (oro) — icona in cerchio + label + valore Bebas 24; card LEZIONI RIMASTE con numero Bebas 76; pacchetti disponibili con prezzi Bebas 30 e bordi rossi; contatto più grande. Rimossi i vecchi blocchi packageNameCard/datesRow.
- Verificato con screenshot mobile: griglia e font ok, warning "Solo 1 lezione rimaste" intatto.

## Popup Nuova Stagione + Rinnovo WhatsApp (5 Set 2026)
1. **NuovaStagionePopup** (`src/components/NuovaStagionePopup.tsx`, montato in `(tabs)/_layout.tsx`): popup festoso per i clienti dal 07/09 al 21/09, UNA volta (localStorage `stagione_2026_popup_seen`). Hero image + "NUOVA STAGIONE 2026/27", righe: nuovi orari (Pilates Toto/Interval Step Chiara), lotteria azzerata (estrazione 1/10), promemoria certificato. CTA "PRENOTA LA PRIMA LEZIONE" → /prenota. testID: nuova-stagione-popup/-prenota/-close. Testato con POPUP_DAL temporaneo poi RIPRISTINATO a 2026-09-07.
2. **Rinnovo Rapido WhatsApp** (`abbonamento.tsx`): card verde con logo WhatsApp (testID whatsapp-rinnovo-btn) → wa.me/393395020625 con messaggio precompilato (nome+cognome, richiesta rinnovo); nota sotto: "il pagamento si fa in presenza quando incontri il Maestro". window.open su web / Linking su native. Verificato con screenshot.
- LEZIONE IMPARATA: su TouchableOpacity usare `testID` (non `data-testid`) per avere data-testid nel DOM web.

## Rinnovo solo a scaduto + PRENOTAZIONE VISITA MEDICA (8 Set 2026)
1. Il pulsante RINNOVO RAPIDO WhatsApp in abbonamento.tsx ora appare SOLO se `warningStatus.isExpired` (abbonamento scaduto o lezioni finite).
2. **Visita medica sabato 3 OTTOBRE 2026** (certificato non agonistico + elettrocardiogramma, 30€ in contanti al dottore):
   - Backend: `VISITA_MEDICA_DATA='2026-10-03'`, `_visita_slots()` = 30 slot (08:30→12:15 e 14:30→17:45 ogni 15min). Collection `visite_mediche` {data, orario, user_id, nome, cognome, telefono, manuale}. Endpoint: GET /visita-medica/slots, POST /visita-medica/prenota (telefono OBBLIGATORIO, salvato anche su user se mancante; push all'admin), DELETE /visita-medica/prenota/{orario}; admin: GET/POST/DELETE /admin/visita-medica (vede nome+telefono, prenota manualmente con nome/tel, cancella qualsiasi slot). 409 se slot occupato.
   - Regole utente: prenotazioni MULTIPLE consentite, cancellazione autonoma.
   - Frontend `src/components/VisitaMedica.tsx`: VisitaMedicaBanner+Modal (cliente: griglia chip mattina/pomeriggio, verde=mio, conferma con input telefono se mancante) e VisitaMedicaAdminBanner+Modal (oro: lista slot con nome/📞telefono, form prenotazione manuale, cancella). Banner nascosti dopo il 3/10. testID: visita-medica-banner/-modal, visita-slot-HHMM, visita-confirm-btn, visita-telefono-input, visita-medica-admin-banner/-modal, visita-admin-slot-HHMM, visita-admin-action-btn.
   - Montati in home.tsx: sezione client dopo CertificatoBanner + HOME ADMIN separata (branch `if (isAdmin && dashboard)` riga ~741) dopo header.
   - TESTATO: curl tutti i 6 endpoint (400 senza telefono, 409 doppio, cancellazioni) + UI screenshot (prenotazione 10:00 dal client, vista admin con nome+telefono). Cleanup fatto (0 prenotazioni).
   - NOTA: da 8/9 il popup countdown certificato appare a ogni apertura per i clienti senza cert (by design) — nei test UI va chiuso con 'Ricordamelo dopo' prima di cliccare altro.

## FIX: "Non riesco a prenotare un orario" — visita medica (8 Set 2026, fork)
Cause trovate (riprodotte via Playwright mobile 390x844):
1. **Popup stack sovrapposti al login**: NuovaStagionePopup + CertificatoObbligoPopup + NuoviOrariPopup montati insieme in _layout.tsx → i Modal RN-web si sovrappongono in ordine non deterministico (dipende dai tempi delle API); l'overlay in cima intercettava i click sui bottoni dei popup sotto → utente bloccato.
2. **Confirm box fuori viewport**: nel VisitaMedicaModal il box con PRENOTA era in fondo allo ScrollView dopo 30 chip → selezionando uno slot non appariva nulla di visibile.
Fix:
- Nuovo `src/utils/popupQueue.ts` (requestPopup/releasePopup): UN popup alla volta, gli altri in coda. Integrato in: NuovaStagionePopup, CertificatoObbligoPopup, CertificatiDaConvalidarePopup (chiudi()), NuoviOrariPopup, AdminAnnouncementPopup (stato granted). REGOLA: ogni nuovo popup globale DEVE usare popupQueue.
- VisitaMedica.tsx: confirm box spostato FUORI dallo ScrollView come footer fisso sempre visibile; aggiunto messaggio successo verde (testID visita-success-box) dopo prenotazione/cancellazione; success resettato a nuova selezione.
- Fix errori TS che bloccavano il linter della piattaforma: User type (prova_attiva/inizio/scadenza in AuthContext), cognome in admin.tsx participants, display_name in istruttore.tsx Partecipante, splitSlots generico, lezioni_rimanenti != null in home.tsx.
TESTATO e2e Playwright: login → popup in sequenza (stagione→orari→cert) → banner → slot 09:00 → confirm box visibile (y=723) → PRENOTA ok → success box → cancellazione ok. DB pulito.

## FIX: Linter engine piattaforma (8 Set 2026, fork)
Causa: ESLint 9 senza `eslint.config.js` → il linter piattaforma crashava con "linter engine error" bloccando finish/ask_human.
Fix: creato `/app/frontend/eslint.config.js` (flat config, eslint-config-expo/flat) con ignores per i residui template (src/components/ui, src/App.js, src/index.js, craco.config.js, plugins/**, public/sw.js) e regola react/no-unescaped-entities off (testi italiani). Risultato: 0 errori, solo warning.

## FIX: Convalida certificato — scheda che si riapriva (26 Set 2026)
Bug segnalato: dopo CONVALIDA la scheda non si chiudeva subito e "si ripeteva".
Cause: 1) il modal restava aperto col feedback dopo l'approvazione; 2) LOOP di riapertura: onClose → loadData → users ricaricati → useEffect deep-link (cert_user ancora nell'URL) → setCertUser di nuovo → modal riaperto.
Fix: CertificatoAdminModal.handleConvalida chiama onClose(true) subito dopo approvazione riuscita (rifiuto resta aperto col feedback); admin.tsx usa ref processedCertLink (chiave cert_user+t) per processare ogni deep-link UNA sola volta.
TESTATO e2e: cert fittizio in_verifica → popup RICHIESTE IN ATTESA → riga cliente → modal → CONVALIDA → chiuso subito, nessuna riapertura dopo 5s, stato_convalida=convalidato nel DB. Cleanup fatto.

## Proroga certificato vecchi clienti fino a fine ottobre (26 Set 2026)
Richiesta: allungare il tempo di caricamento certificato per i vecchi clienti fino a fine ottobre.
- `server.py`: nuova costante `CERT_PROROGA_VECCHI_FINO = "2026-10-31"`. In `_cert_blocco_info`: se `primo_abbonamento_il <= CERT_OBBLIGO_INIZIO (07/09/2026)` → "vecchio cliente" → `blocco_dal` mai prima del 01/11/2026 (vale sia per cert MANCANTE/RIFIUTATO sia per cert SCADUTO). Nuovi clienti invariati (30gg dal primo abbonamento). La deroga admin oltre il 31/10 vince comunque.
- TESTATO: unit test 6 scenari (vecchio+mancante→1/11, vecchio+scaduto ago→1/11, valido→nessun blocco, nuovo→invariato 30gg, mai abbonato→nessun blocco, deroga 15/11→16/11) + curl /api/certificato/me (giorni_rimanenti 36, blocco_dal 2026-11-01). Frontend countdown/popup si aggiornano da soli (dati dal backend).

## Azzeramento nomi estrazioni lotteria — stagione invernale (26 Set 2026)
Richiesta: via i nomi delle estrazioni passate, il 1/10 riparte la prima della stagione invernale.
- `server.py` startup: nuova migrazione one-shot `lottery_winners_reset_2026_10` → `delete_many` su `lottery_winners` con mese < "2026-10". Idempotente (flag in db.migrations). Al prossimo deploy pulisce anche il DB di PRODUZIONE automaticamente.
- Nessun impatto sull'estrazione automatica del 1/10 ore 12 (biglietti settembre da bookings scalate + wheel_tickets); l'esclusione "vincitori mese precedente" semplicemente non esclude nessuno (fresh start voluto).
- TESTATO: seed 2 estrazioni finte (2026-06, 2026-08) + restart → log "rimosse 2 estrazioni pre-ottobre"; /api/lottery/winners → []; migrazione non si ripete al secondo avvio.

## Visita medica spostata a SABATO 17 OTTOBRE + banner lampeggiante (3 Ott 2026)
Richiesta: azzerare le prenotazioni del 3/10, nuova lista per sabato 17/10 (stessi orari), banner Home lampeggiante "PRENOTAZIONE CERTIFICATO MEDICO SABATO 17 OTTOBRE".
- Backend: `VISITA_MEDICA_DATA = "2026-10-17"`; push admin aggiornata; migrazione one-shot `visite_mediche_reset_2026_10_17` → delete_many prenotazioni data 2026-10-03 (pulisce anche PRODUZIONE al deploy).
- Frontend `VisitaMedica.tsx`: `VISITA_DATA_LIMITE='2026-10-17'` (banner sparisce dopo il 17/10); tutti i testi aggiornati (InfoHeader, conferma, successo, admin). NUOVO banner cliente (stili bigBanner/bigBannerGlow/bigTitle/bigDate): bordo rosso con glow LAMPEGGIANTE (Animated.loop opacity 0.25↔1, 550ms) + data "SABATO 17 OTTOBRE" rossa pulsante Bebas 27.
- TESTATO: migrazione (seed 3/10 → rimossa al restart, idempotente), API slots → data 2026-10-17, 30 slot liberi; screenshot banner Home + modal 17/10. NOTA: hot-reload esegue le migrazioni startup appena si salva server.py.

## ARCHIVIO CERTIFICATI in Admin + auto-rimozione scaduti (3 Ott 2026)
Richiesta: sezione admin dedicata alla raccolta di tutti i certificati (consultabili/scaricabili/stampabili), ricerca per nome/cognome, rimozione automatica alla scadenza con avviso.
- Backend: `GET /api/admin/certificati/archivio` → {attivi (ordinati per cognome, con giorni_alla_scadenza), scaduti_recenti (max 20), totale_attivi}; esclusi rifiutati e scaduti. `_storage_delete()` (NOTA: object storage risponde 405 su DELETE → file fisico NON cancellabile, fallback ok). `process_certificati_scaduti()`: check GIORNALIERO nel background task (flag cert_scaduti_daily_check in db.migrations) → per ogni cert con scadenza < oggi non processato: push admin "⚠️ Certificato scaduto" + set scaduto_processato/file_eliminato. Upload cert resetta i flag (cert_upload_finish).
- Frontend: nuovo `src/components/ArchivioCertificati.tsx` (search bar nome/cognome client-side, badge VALIDO verde / SCADE TRA Xg arancio / IN VERIFICA ciano, pulsanti Apri+Scarica via blob con nome file Certificato_Nome_Cognome.ext, box rosso "SCADUTI — RIMOSSI AUTOMATICAMENTE"). admin.tsx: nuova tab 'certificati' ("Cert.", testID admin-tab-certificati) tra Insoluti e Archivio.
- TESTATO: seed 1 valido + 1 scaduto → restart → push admin + scaduto rimosso dagli attivi e mostrato nel box scaduti; API corretta; UI screenshot (tab, ricerca client/zzzz, badge, bottoni). Cleanup seed fatto.
- LEZIONE: a volte il bundle web servito è vecchio → restart frontend prima dello screenshot se un edit UI non appare.

## Archivio Certificati spostato nel tab ALTRO (3 Ott 2026)
Richiesta: non intasare la barra admin → pulsante dedicato nel tab "Altro".
- Rimossa la tab "Cert." da admin.tsx (bottone, rendering, tipo union, import).
- Nuova pagina `app/(tabs)/certificati.tsx` (guard solo admin, back button, monta ArchivioCertificati) registrata in _layout.tsx con href:null.
- altro.tsx: card "CERTIFICATI — Archivio medico clienti" (icona medkit ciano #00C8FF, show solo isAdmin) in prima posizione.
- TESTATO: screenshot card in Altro → pagina archivio funzionante → tab Cert. assente dall'admin.

## FIX caricamento certificato da telefono (6 Ott 2026)
Bug segnalato su APP LIVE: "non riesco a scegliere il file/foto dal telefono, si blocca, non fa fare nulla".
Cause trovate in CertificatoMedico.tsx (pickFile/fileToBase64):
1. input file creato con createElement MA MAI appeso al DOM né referenziato → su iOS Safari viene garbage-collected mentre l'utente sceglie la foto → onchange mai chiamato ("non fa nulla").
2. accept ristretto 'application/pdf,image/jpeg,image/png,image/webp' → foto HEIC iPhone non selezionabili/convertite.
3. limite 10MB verificato PRIMA della compressione → foto moderne (>10MB) rifiutate inutilmente.
Fix: input appeso al body (hidden) + riferimento module-level activeFileInput + cleanup; accept 'application/pdf,image/*'; limite 50MB per foto (compressione canvas → JPEG 2000px 85%) e 10MB per PDF; fileToBase64 usa URL.createObjectURL (decodifica HEIC su Safari) con revoke; retry automatico (1x) per ogni chunk in uploadCertificato; messaggio d'errore più chiaro.
TESTATO e2e in preview: pick → preview → scadenza → INVIA → IN VERIFICA. IMPORTANTE: il fix va DEPLOYATO per essere attivo sull'app live.

## Card CERTIFICATO MEDICO nella Home cliente (6 Ott 2026)
Richiesta: bottone in Home per inserire/visualizzare/scaricare (per stampa) il certificato.
- CertificatoMedico.tsx: nuovo export `CertificatoHomeCard` (card Home solo client, badge stato colorato live, apre Modal con CertificatoCard completa; badge ricaricato alla chiusura; testID cert-home-btn / cert-home-modal / cert-home-modal-close). Nuovo helper `downloadCertificatoBlob(fileName)` → download "Certificato_Medico.ext". Aggiunto bottone SCARICA verde (testID cert-download-btn) nella CertificatoCard (anche nel profilo). btnRow con flexWrap (3 bottoni su mobile andavano fuori schermo). home.tsx: <CertificatoHomeCard /> sotto i banner visita medica.
- TESTATO e2e: card in Home (badge NON CARICATO) → modal → upload → IN VERIFICA → Visualizza+Scarica (download verificato: Certificato_Medico.png) → chiusura → badge aggiornato. Layout bottoni ok dopo flexWrap. Cleanup fatto.

## FIX WhatsApp "numero sconosciuto" + benvenuto nuovi iscritti (6 Ott 2026)
Bug segnalato: messaggio benvenuto WhatsApp non inviabile a nuovi iscritti con numero non in rubrica (caso Federica Pozzoli).
ROOT CAUSE: normalizzazione numeri buggata — cellulari IT che iniziano con 39 (391/392/393 TIM ecc.) a 10 cifre NON ricevevano il prefisso +39 (il check !startsWith('39') li saltava) → wa.me apriva un numero inesistente → "sconosciuto".
Fix:
- Nuovo helper `src/utils/whatsapp.ts` (waLink/openWhatsApp): normalizzazione robusta (10 cifre con 3→prefisso 39 SEMPRE, gestione 00/+/spazi). Unit test 5 casi ok.
- Sostituita la vecchia normalizzazione in admin.tsx (lista utenti + flusso concedi prova) e AvvisaClasseModal.tsx.
- Popup admin "RICHIESTE IN ATTESA": bottone WhatsApp verde per ogni nuovo iscritto (testID reg-whatsapp-{id}) con messaggio di benvenuto precompilato; endpoint /admin/registrazioni/in-attesa ora include telefono.
- Popup admin home (NUOVO ISCRITTO / PROVE ATTIVATE / ORDINI SHOP) integrati nella popupQueue (si sovrapponevano come il vecchio bug); data-testid→testID sui dismiss.
TESTATO e2e: login admin → popup in sequenza → popup richieste con 2 iscritti + bottoni WA → click apre api.whatsapp.com/send/?phone=39333... con prefisso corretto e testo precompilato. wa.me apre la chat SENZA bisogno della rubrica. Cleanup utente test fatto.

## GIOCO "STOP AL 10" — cronometro (9 Ott 2026)
Richiesta: gioco cronometro da fermare a 10 precisi → 3 biglietti lotteria; giocabile dopo ogni allenamento come ruota/quiz; schermata full-screen d'impatto col logo; regolamento chiaro; vittoria 9.95–10.05; coriandoli su vittoria, messaggio "ci sei quasi" su sconfitta.
- Backend: GET /api/timer-game/status + POST /api/timer-game/play (vinto se 9950<=ms<=10050 → +3 su wheel_tickets mese; 1/die, sbloccato da booking lezione_scalata oggi; validazione 500-120000ms; collection timer_plays con index user+data).
- Frontend: `src/components/TimerGame.tsx` (TimerGameSection card nel tab Ruota Quiz/premi.tsx dopo la ruota + TimerGameScreen Modal full-screen: display Bebas 104px rosso glow via requestAnimationFrame+performance.now, pulsante rotondo 170px col LOGO assets/images/logo.jpg START(rosso pulse)/STOP(oro), vittoria→display verde+ConfettiBurst+PERFETTO!+3 BIGLIETTI, sconfitta→msg "X.XX... Ci sei quasi! Riprova domani", REGOLAMENTO 5 punti, stati bloccato/già giocato con risultato nella card). api.ts: getTimerGameStatus/playTimerGame.
- TESTATO e2e: curl (status→play vinto 10.02→+3 biglietti→replay bloccato→status già giocato; sconfitta 10.37 msg ok) + UI Playwright (card→schermo→START→STOP→risultato→card aggiornata "VINTO"). Cleanup completo (plays, booking fake, -6 biglietti test).
- NOTA TEST: i click Playwright sul bottone animato (pulse) richiedono force=True.

## TAB GIOCHI RUOTA | QUIZ | CRONO + sblocco crono admin (9 Ott 2026)
Richiesta: 1 tentativo crono per allenamento (come ruota/quiz — già così), chi si è allenato oggi può giocare (già così: check booking lezione_scalata oggi), tab RUOTA|QUIZ|CRONO nella pagina premi, sblocco giocata per Daniele (admin).
- premi.tsx: nuovo state gameTab ('ruota'|'quiz'|'crono', default ruota) + tab bar (data-testid game-tabs / game-tab-{key}) sotto la card biglietti; ruota visibile solo su tab ruota, quiz su tab quiz, TimerGameSection su tab crono (ora visibile ANCHE all'admin). Card adminGameNote su ruota/quiz per admin ("riservati ai clienti").
- server.py: /timer-game/status e /timer-game/play — bypass requisito allenamento se role==admin (resta 1/die). Funziona anche in produzione dopo deploy.
- TESTATO: curl admin can_play=true senza booking, client no_workout; UI Playwright client (tab switch ok) e admin (CRONO→GIOCA ORA→schermata START ok). Giocata admin NON consumata (la prova Daniele).
- NOTA: per vederlo live serve "Save to GitHub" (Vercel/Render).

## FIX Archivio Certificati — Linda Giampaoli mancante (9 Ott 2026)
Bug: certificato di Linda Giampaoli non visibile tra gli ATTIVI dell'archivio (live).
ROOT CAUSE (diagnosi via API live Render, sola lettura): il suo cert aveva scadenza RINNOVATA al 2027-10-02 ma il flag `scaduto_processato=True` del vecchio cert non era mai stato azzerato (il PUT admin scadenza non resettava il flag) → l'archivio lo classificava tra gli scaduti.
Fix in server.py:
- /admin/certificati/archivio: auto-fix — se scaduto_processato=True ma scadenza >= oggi e file non eliminato → va tra gli ATTIVI e il flag viene azzerato in DB (self-healing al primo caricamento archivio).
- PUT /admin/certificato/{user_id}: rinnovo scadenza futura (file presente) → resetta scaduto_processato.
TESTATO: riprodotto il caso in locale (cert flag=True scadenza 2027) → archivio lo mostra in attivi + flag azzerato in DB. Cleanup fatto.
NOTA: su live serve Save to GitHub + redeploy Render; poi basta aprire l'archivio e Linda ricompare da sola.

## DIAGNOSI upload certificato "ancora rotto" (18 Ott 2026)
Report utente: caricamento certificato medico ancora non funzionante (sul LIVE).
DIAGNOSI (via API live, sola lettura): il codice è OK — upload e2e testato in preview (start→chunk→finish→in_verifica, storage init 200). Sul live Render invece GET /admin/certificato/{linda}/file → 502 "File non recuperabile" ⇒ le chiamate all'Emergent Object Storage FALLISCONO da Render ⇒ anche upload/finish fallisce lì con 502. ROOT CAUSE ambientale: EMERGENT_LLM_KEY su Render mancante/vecchia/senza credito.
Fix:
- Nuovo endpoint GET /api/admin/storage/health (admin): prova put/get/delete e riporta il punto esatto di errore (env/put/get). Testato in locale: ok:true.
- Istruzioni utente: aggiornare env var EMERGENT_LLM_KEY su Render (valore da Emergent → Profile → Manage plan → Universal Key, verificare credito) + redeploy.
NOTA: se i file vecchi erano stati caricati con una chiave diversa potrebbero non riaprirsi (namespace per chiave) → eventuale ri-caricamento.

## STORAGE CERTIFICATI → MongoDB GridFS (18 Ott 2026)
Causa definitiva problema upload live: Emergent objstore risponde **403 Forbidden da Render** (IP allowlist: funziona solo dentro infra Emergent). Chiave su Render era corretta e identica a quella del preview.
Scelta utente: opzione A — file salvati in MongoDB (GridFS).
Implementazione in server.py:
- _storage_put/_storage_get/_storage_delete riscritte su AsyncIOMotorGridFSBucket (bucket "certificati"), stesse firme → nessun altro cambiamento nei call sites. _storage_init e STORAGE_URL rimossi (anche dallo startup).
- upload/finish: ora elimina il vecchio file GridFS quando un certificato viene sostituito (risparmio spazio Atlas).
- /admin/storage/health aggiornato (niente più check EMERGENT_LLM_KEY).
- NUOVI endpoint migrazione (admin): GET /admin/certificati/migrazione/lista (cert con file non ancora in GridFS), POST /admin/certificati/migrazione/carica {storage_path, content_type, data_b64}.
- Script /app/memory/migrate_certs_live.py: da QUESTO pod (che può leggere l'objstore) scarica i file vecchi e li carica nel GridFS del live via API admin. DA ESEGUIRE dopo il deploy Render.
TESTATO in locale: upload→view→replace (vecchio file eliminato, 1 solo file per utente)→admin view→health ok→migrazione carica ok. Cleanup dati test fatto.
PENDING: utente deve fare Save to GitHub + deploy Render, poi eseguire lo script di migrazione e verificare file Linda (atteso 200).

## MIGRAZIONE COMPLETATA SUL LIVE (18 Ott 2026)
- Utente ha deployato su Render → /admin/storage/health live: ok:true (GridFS su Atlas funzionante)
- Eseguito /app/memory/migrate_certs_live.py: 28/28 file migrati dall'objstore Emergent al GridFS live, 0 errori
- Verifica finale: file Linda dal live → 200, 907KB, %PDF valido. Lista da migrare: 0
- PROBLEMA CERTIFICATI SUL LIVE: RISOLTO DEFINITIVAMENTE (upload, visualizzazione, download ora indipendenti da Emergent infra)

## VISITA MEDICA → SABATO 7 NOVEMBRE (19 Ott 2026)
Richiesta: ripristinare la prenotazione visita medica (certificato) per sabato 7 novembre, stesse modalità, ben evidente. L'utente ha chiesto di NON rimuovere nessun messaggio/popup (richiesta iniziale su popup admin annullata da lui).
- server.py: VISITA_MEDICA_DATA = "2026-11-07" (slot ripartiti da zero, 30 orari), push admin aggiornata "sabato 7 novembre".
- VisitaMedica.tsx: VISITA_DATA_LIMITE '2026-11-07' + tutti i testi (banner lampeggiante, modal, conferma, banner admin) 17 OTTOBRE → 7 NOVEMBRE.
- TESTATO: API slots → data 2026-11-07, 30/30 liberi. UI cliente (testclient_kpi) → banner rosso lampeggiante in Home + modal con orari mattina/pomeriggio ok.

## Azzeramento lista visite 17/10 (19 Ott 2026)
- Live aveva ancora 28 prenotazioni del 17/10 (codice vecchio). Cancellate TUTTE subito via API admin live (totale_prenotati: 0) — effetto immediato anche prima del deploy.
- Aggiunta migrazione one-off allo startup "visita_reset_7nov": delete_many visite_mediche data 2026-10-17 (pulizia definitiva al deploy, idempotente).

## POPUP "GIOCHI SBLOCCATI" in Home (19 Ott 2026)
Richiesta: molti clienti non sanno/dimenticano i giochi post-allenamento. Scelta utente: opzione B (popup in Home).
- Backend: GET /api/giochi/oggi → {allenamento_oggi, ruota, quiz, crono, disponibili} (booking lezione_scalata oggi + check wheel_spins/quiz_answers/timer_plays).
- Frontend: nuovo componente GiochiSbloccatiPopup.tsx (dark+gold, 3 righe gioco con badge GIOCA/✓, bottone "🎮 GIOCA ORA" → router.push('/premi'), "Più tardi"). Usa popupQueue (id 'giochi-sbloccati') e localStorage 'giochi_popup_date' (1 volta/giorno). Montato in home.tsx accanto a VisitaMedicaBanner. api.ts: getGiochiOggi().
- Mostrato SOLO se allenamento fatto oggi E almeno 1 gioco disponibile. Admin non lo vede (nessun booking).
- TESTATO e2e Playwright: popup appare dopo chiusura altri popup in coda, GIOCA ORA porta a /premi. NOTA: serviva restart frontend (bundle stale ricorrente con metro).
- LEARNING: /bookings/me va in 500 (KeyError created_at) se un booking manca di created_at — attenzione nei seed di test.

## NUOVA LEZIONE TABATA + IMMAGINE ORARI + PROMO (20 Ott 2026)
Richiesta: nuova lezione TABATA venerdì 8:30 (coach Toto) dal 7 novembre + nuova immagine orari + pubblicità in Home (solo banner informativo, NO bottone prenota — scelta utente).
- Immagine: /app/frontend/public/orari-invernali-2026.png sostituita con asset utente (webp→png), IMG_URL ?v=3, didascalia popup aggiornata.
- Backend: ActivityType.TABATA; campo lezioni `data_inizio` (YYYY-MM-DD, ricorrente attiva solo da quella data) in LessonResponse + mapping; create_booking blocca date < data_inizio con messaggio simpatico; migrazione one-off "tabata_venerdi_7nov" (lezione venerdi 08:30 tabata Toto data_inizio 2026-11-07 + attività 'tabata' in db.activities + cache invalidate).
- Frontend: prenota.tsx filtra lezioni per data_inizio (2 punti); constants.ts ATTIVITA_INFO['tabata'] (#FFD700, icona timer) + COURSE_IMAGES.tabata; api.ts tipo data_inizio; NUOVO TabataPromoBanner.tsx (badge rosso pulsante "NOVITÀ IN ORARIO", testo divertente "Regina del Tabata", visibile fino al 2026-11-30) montato in home dopo NuoviOrariBanner.
- TESTATO: GET /lessons include tabata con data_inizio; POST /bookings per 23/10 → 400 "parte da venerdì 07/11"; UI: banner promo in Home ok, nuova immagine orari con TABATA visibile ok.

## PROROGA CERTIFICATI VECCHI CLIENTI → 1 DICEMBRE (22 Ott 2026)
- CERT_PROROGA_VECCHI_FINO: 2026-10-31 → 2026-12-01 (vecchi clienti = primo abbonamento entro il 07/09/2026; blocco prenotazioni non prima del 02/12).
- Nuovi clienti invariati: 30gg dal primo abbonamento (CERT_GRACE_GIORNI=30).
- TESTATO: vecchio cliente senza cert → blocco dal 2026-12-02; nuovo (abb. 15/10) → blocco dal 2026-11-14. I countdown nei popup/banner si aggiornano da soli (calcolati da blocco_dal).

## CLASSIFICA CRONO MENSILE (29 Ott 2026)
- Backend: GET /api/timer-game/classifica — top 10 del mese corrente, miglior giocata per utente (delta min da 10000ms, tie-break data), esclusi admin/istruttori, flag is_me + mia_posizione/mio_tempo per chi è fuori top10. MESI_IT per nome mese.
- Frontend: card "🏆 CLASSIFICA — MESE" in TimerGameSection (tab CRONO) sotto la card gioco: medaglie 🥇🥈🥉, riga utente evidenziata oro (lbRowMe), tempo verde se vinto, stato vuoto motivazionale, posizione personale se >10. Ricarica dopo ogni giocata (load()).
- api.ts: getTimerClassifica().
- TESTATO: API ordinamento corretto (10.00→10.02→9.95→10.18→9.70) + UI verificata con screenshot. Dati test puliti.
- NOTA DEBUG: sessioni browser vecchie nel tool screenshot danno 403 su tutto → sempre localStorage.clear() + login fresco.

## LOTTERIA: PREMI CONGELATI + POPUP VINCITORI DEL MESE + CRONO FINALE (30 Ott 2026)
Richieste utente (tutte fatte e testate):
1. BUG FIX: set-prize non sovrascrive più l'estrazione pubblicata (rimosso blocco sync). I premi impostati valgono SOLO per la PROSSIMA estrazione: nuovo helper _prossima_estrazione_mese() (mese del prossimo 1° alle 12), set-prize e GET current-prize usano quel mese. Per correggere premi usciti resta /admin/lottery/correct-prizes (bottone "Correggi Premi"). Migrazione one-off premi_prossima_estrazione_fix: copia i premi del mese corrente sul prossimo (compatibilità keying live).
2. Mese visibile nella classifica pubblicata: titolo card vincitori in premi.tsx = "VINCITORI DI {MESE}".
3. Tie-break Crono: a parità di delta vince chi ha giocato PRIMA (timer_plays.timestamp; fallback data 23:59). Refactor in helper _crono_classifica_mese(mese).
4. Estrazione (auto + manuale) ora SNAPSHOTTA crono_classifica (top10 mese riferimento) + crono_premio = "Premio a sorpresa dal Maestro 🎁 (senza pretese, eh!)" nel doc lottery_winners.
5. Popup Home "VINCITORI DEL MESE" (VincitoriMesePopup.tsx): GET /lottery/ultima-estrazione (ultima pubblicata, con is_me), annuncio una SOLA volta (localStorage vincitori_popup_{mese}, via popupQueue) → dettaglio con estrazione lotteria (premi/vincitori) + classifica finale crono con 👑 vincitore e premio a sorpresa.
TESTATO: curl (tie-break ok, set-prize→2026-11 senza toccare pubblicata, current-prize=prossimi, ultima-estrazione ok) + UI Playwright (annuncio→dettaglio→non riappare dopo reload). Dati test puliti.

## TABATA VENERDÌ ATTIVA SUBITO (2 Nov 2026)
- Richiesta: attivare subito le prenotazioni della lezione TABATA venerdì 08:30 (Toto), da questa settimana a fine stagione (prima era bloccata fino al 07/11).
- Backend: migrazione one-off "tabata_attiva_subito" → set data_inizio=None sulla lezione venerdi/08:30/tabata + cache invalidate. Gira anche sul live al prossimo deploy.
- Frontend: TabataPromoBanner.tsx testi aggiornati ("da questa settimana fino a fine stagione", "Prenotazioni già aperte").
- TESTATO: POST /bookings per venerdì 06/11 → 200 OK (booking test poi cancellato); banner Home aggiornato.

## VINCITORE CRONO NEL RIASSUNTO VINCITORI DEL MESE (2 Nov 2026)
- Richiesta: nel riassunto vincitori del mese menzionare chi ha vinto il Crono e sottolineare il PREMIO A SORPRESA a discrezione del Maestro.
- Backend: /lottery/status ora ritorna crono_vincitore {nome, cognome, elapsed_ms, is_me} (da crono_classifica[0] congelata nell'estrazione pubblicata) + crono_premio.
- premi.tsx: box dorato "⏱️ VINCITORE CRONO DEL MESE — 👑 {nome} — 🎁 PREMIO A SORPRESA a discrezione del Maestro! (senza troppe pretese, eh! 😄)" nella sezione vincitori pubblicata, prima di "Estrazione: {mese}".
- VincitoriMesePopup.tsx: callout analogo sotto la classifica finale Crono nel dettaglio + annuncio aggiornato ("chi ha vinto il Crono — per lui un premio a sorpresa dal Maestro!").
- TESTATO: curl /lottery/status (crono_vincitore+crono_premio ok) + Playwright: popup dettaglio e tab PREMI mostrano il callout. Dati test puliti. NOTA: serviva restart frontend (bundle metro stale, problema ricorrente).

## POPUP QUOTA DA SALDARE (3 Nov 2026)
- Richiesta: popup a ogni apertura app per clienti con abbonamento attivo non pagato (pagato=false), tono gentile; se ha già pagato → scuse + invito ad avvisare Daniele. Testo approvato dall'utente via ask_human.
- Frontend: NUOVO QuotaDaSaldarePopup.tsx — usa getMySubscriptions() (/subscriptions/me già ritorna pagato), via popupQueue, NESSUN localStorage (appare a ogni apertura finché insoluto, scelta utente). Bottoni: WhatsApp precompilato a Daniele (393395020625, con nome/cognome cliente) + chiudi. Montato in home.tsx con {!isAdmin}.
- Nessuna modifica backend.
- TESTATO: sub test segnata pagato=false → popup appare con testo e 2 bottoni corretti (screenshot ok); dati ripristinati. NOTA: servito restart frontend (metro non risolveva il nuovo file — errore "Unable to resolve module").

## GIOCHI: 1 TENTATIVO PER OGNI LEZIONE DEL GIORNO (4 Nov 2026)
- Richiesta: chi fa 2 lezioni al giorno gioca 2 volte a ruota/quiz/crono (prima: 1 volta al giorno fisso).
- Logica: tentativi disponibili = count bookings lezione_scalata=True del giorno. Nessuna migrazione dati.
- Backend modificati: /wheel/status (+giri_disponibili) e /wheel/spin (count vs count); /quiz/today, /quiz/select-category, /quiz/answer riscritti a tentativi: attempt=len(answers), ogni quiz usa lo spin N-esimo (sorted timestamp) per il bonus, categoria N-esima (quiz_category_choices multipli/giorno), domanda via _quiz_question_index (attempt 0 = hash legacy invariato, attempt>0 = hash con #N); /timer-game/status e /play (count, admin limite max(lezioni,1)); /giochi/oggi (+lezioni_oggi, flag per count).
- Frontend: GiochiSbloccatiPopup marker localStorage ora "data:lezioni_oggi" → il popup riappare dopo la 2ª lezione. premi.tsx/TimerGame già status-driven: nessuna modifica (dopo spin c'è loadData che rilegge tutto).
- TESTATO curl e2e: 2 lezioni → 2 spin (3° bloccato), 2 quiz con categorie diverse e domande diverse (3° bloccato), 2 crono (3° bloccato), giochi/oggi conta giusto. Dati test e biglietti ripuliti.

## DEROGA CERTIFICATO SEMPRE DISPONIBILE (16 Nov 2026)
- Richiesta: sblocco manuale/giorni extra per il certificato medico per i clienti che ne hanno bisogno.
- La feature esisteva già (POST /admin/certificato/{user_id}/deroga, users.cert_deroga_fino, bottoni +7/+15/+30gg in CertificatoAdminModal) ma la riga deroga appariva SOLO con blocco.motivo valorizzato (serve primo_abbonamento_il).
- Fix CertificatoAdminModal.tsx: la sezione "Concedi giorni extra" ora appare anche quando info.status è mancante/scaduto/rifiutato, a prescindere dal motivo.
- Percorso UI: Admin → UTENTI → bottone giallo "Cert." sulla card utente → box PRENOTAZIONI → +7gg/+15gg/+30gg/Rimuovi. Il cliente riceve push automatica "Tempo extra per il certificato" e vede la data nel suo popup certificato.
- TESTATO: curl deroga +7 → cert_deroga_fino impostata/rimossa; Playwright: bottoni visibili, +7gg applica "Deroga attiva fino al 23/11/2026", Rimuovi la toglie. NOTA: di nuovo necessario restart frontend (metro stale).

## VERIFICA CARICAMENTO CERTIFICATO PER UTENTI BLOCCATI (25 Nov 2026)
- Richiesta: verificare che chi ha le prenotazioni bloccate possa comunque caricare il certificato.
- ESITO: TUTTO OK, nessuna modifica necessaria. Verificato e2e:
  - Utente bloccato (cert mancante, >30gg da primo_abb) → POST /bookings rifiutata con messaggio chiaro ✓
  - Upload chunked start/chunk/finish funziona da utente bloccato (nessun check blocco sugli endpoint upload) ✓
  - Dopo upload: status in_verifica → blocco rimosso SUBITO (in_verifica non blocca), prenotazione riuscita ✓
  - Download file integro ✓
  - UI: popup "PRENOTAZIONI BLOCCATE" → CARICA ORA → /profilo (accessibile ai bloccati, solo archiviati esclusi) con bottone CARICA ✓
- NOTE TEST: i certificati stanno in db.medical_certificates (NON db.certificates!) + GridFS bucket 'certificati'. Il proxy del preview blocca lo user-agent python-urllib (403) → usare curl per i test API.

## EVENTO PRANZO DI NATALE 2027 (30 Nov 2026)
- Richiesta: volantino all'apertura app (ogni apertura finché non prenota o dichiara "non posso venire"), dettaglio evento con testo divertente, menu PDF, Trattoria da Elide €40, prenotazione coperti+nomi modificabile fino al 12/12, lista admin con totali.
- Assets pubblici (set_asset_visibility): volantino PNG e menu PDF su customer-assets (URL in NataleEvento.tsx).
- Backend (sezione PRANZO DI NATALE, fine server.py): GET /natale/mia, POST /natale/prenota (1-10 coperti, nomi==coperti, deadline 2026-12-12), DELETE /natale/prenota (SOFT delete), POST /natale/non-partecipo, GET /natale/admin/lista (totali+nomi+non partecipanti). Collection natale_pranzo (1 doc per user).
- Frontend: NataleEvento.tsx (NataleEventoPopup via popupQueue 'natale-evento' — stato server-side, niente localStorage; NataleEventoModal con form stepper+nomi, modifica/annulla, menu PDF; NataleBanner in Home con testo dinamico per stato). Pagina admin app/(tabs)/natale.tsx (href null, card in Altro solo admin, copia lista per ristorante con feedback). Popup+banner solo !isAdmin.
- IMPORTANTE RNW: usare testID (NON data-testid) sui componenti RN — react-native-web 0.21 scarta data-testid; testID viene reso come data-testid nel DOM. Molti file vecchi hanno ancora data-testid (shop, premi, eventi, VincitoriMesePopup, QuotaDaSaldarePopup...).
- TESTATO: curl 5 endpoint ✓; testing agent iteration_21: 100% backend (8/8 pytest) e 100% flussi frontend (popup, form, validazione, modifica, annulla, non partecipo persistente, banner, admin lista/copia). Fix post-test: success box nascosto su Modifica, banner con stato prenotazione, feedback "Copiata!" + plurale.

## RIMOSSO BANNER TABATA DALLA HOME (30 Nov 2026)
- Richiesta utente: togliere il messaggio Tabata in Home. Rimosso <TabataPromoBanner /> e import da home.tsx (il file componente resta). Verificato con screenshot.

## DIAGNOSI "NON FUNZIONA" SUL LIVE (30 Nov 2026)
- Il frontend live (Vercel) HA già il codice Natale (bundle contiene "NATALE 2027") ma il backend live (Render) risponde 404 su /api/natale/mia → Render NON ha ancora deployato l'ultimo commit (Vercel sì). L'utente deve controllare/riavviare il deploy su dashboard.render.com.

## NATALE V2: RESET + LEZIONE SPECIALE + SCADENZA 19/12 (10 Dic 2026)
- Richiesta: azzerare le prenotazioni pranzo già fatte (5 sul live, 6 coperti), riproporre l'evento con scelta pranzo/lezione/entrambi, scadenza sab 19/12, lezione 27/12 prenotabile come lezione normale, spiegare a tutti di rifare, due liste admin.
- Migrazione one-off "natale_reset_v2": archivia natale_pranzo → natale_pranzo_archivio e bookings 27/12 → bookings_archivio_natale, poi azzera; crea lezione speciale una tantum (domenica 11:00 circuito, coach Daniele, data_specifica 2026-12-27). Girerà sul live al deploy.
- NATALE_DEADLINE → 2026-12-19. /natale/mia ora include lezione {lesson_id, prenotata, booking_id}. /natale/admin/lista include lezione {totale, prenotati[]}.
- FIX IMPORTANTE prenotazioni: il limite "solo settimana corrente" ora NON si applica alle lezioni con data_specifica (una tantum) → prenotabili in anticipo. Le regole normali (certificato, abbonamento) restano.
- Frontend NataleEvento.tsx: box "🔁 EVENTO AGGIORNATO" (rifai la prenotazione, nuova scadenza), sezione LEZIONE SPECIALE con prenota/annulla via createBooking/cancelBooking, badge proroga nel popup volantino, popup nascosto anche se solo-lezione prenotata, banner con stato combinato (pranzo+lezione). natale.tsx admin: 3 totali (coperti/prenotazioni/lezione) + DUE liste (pranzo e lezione) con copia separata.
- TESTATO curl: migrazione ok, lezione creata, prenotazione lezione 27/12 ok (dopo fix settimana), blocco certificato rispettato, due liste admin corrette. UI verificata con screenshot (modal completo). Dati test puliti.
- Live al momento del task: 5 prenotazioni reali in natale_pranzo (verranno archiviate+azzerate al deploy Render).

## NATALE: SEZIONE "COSA VUOI PRENOTARE?" ESPLICITA (10 Dic 2026)
- L'utente non vedeva l'opzione "solo lezione". Ristrutturato il modal: titolo "🎯 COSA VUOI PRENOTARE? Scegli solo la lezione, solo il pranzo... o entrambi!", due card con badge OPZIONE 1 (🏋️ Lezione, blu) e OPZIONE 2 (🍝 Pranzo, verde), ognuna con proprio stato/bottone/form. Avviso aggiornato con "solo pranzo, solo lezione o entrambi". Verificato con screenshot (entrambi i bottoni presenti).
- NOTA: sul live apparirà solo dopo Save to GitHub + deploy (Render/Vercel).

## SETTIMANA DI NATALE 21-27/12 (10 Dic 2026)
- Lun 21, mar 22, mer 23: orario normale (nessuna modifica).
- Gio 24: SOLO lezione 08:30 (17:30 e 20:15 bloccate con messaggio "Buona Vigilia").
- Ven 25 e sab 26: chiuso ("Palestra chiusa per le feste! Ci vediamo domenica 27...").
- Dom 27: lezione speciale Circuito Detox 11:00 già in programma (una tantum), prenotabile da tutti nel calendario; le 9 prenotazioni già fatte sul live via popup Natale sono prenotazioni normali e appaiono automaticamente.
- Backend: guard in POST /bookings dopo pausa estiva (24/12 orario != 08:30 → 400; 25-26/12 → 400). Frontend prenota.tsx: getLessonsForDate e findFirstAvailableDay filtrano 25-26/12 (vuoto) e 24/12 (solo 08:30).
- TESTATO curl: 24/12 17:30 bloccata ✓, 24/12 08:30 passa il blocco natale ✓, 25-26/12 chiusi ✓.
- Stato live al momento: natale v2 deployata, pranzo 4 pren/5 coperti, lezione 9 prenotati.

## CARD LEZIONE SPECIALE NEL TAB PRENOTA (20 Dic 2026)
- Problema: il calendario del tab Prenota mostra SOLO lun-sab (domenica esclusa!) → la lezione speciale del 27/12 non appariva mai in elenco.
- Fix: nuovo componente NataleLezioneCard (in NataleEvento.tsx) montato in prenota.tsx sopra il calendario: "🎄 LEZIONE SPECIALE DI NATALE — Circuito Detox · Domenica 27/12 ore 11:00 · aperta a tutti!" con bottone PRENOTA/Annulla (usa createBooking/cancelBooking + stato da /natale/mia). Visibile fino al 27/12 compreso.
- Verificato con screenshot nella settimana di Natale (pod al 20/12): card presente e prenotabile, GIO 24 mostra solo la 8:30, VEN 25 "nessuna lezione".

## NOVITÀ 2027: POWER FUNK + NUTRIZIONISTA (20 Dic 2026)
- Richiesta: lezione Power Funk ogni sabato 11:00 con coach Luca dal 9/1/2027 + popup Home con scheda di Luca (foto+presentazione) + info nutrizionista dott. Michele Cipiciani (venerdì pomeriggio presso la scuola, su prenotazione, info dal Maestro). Scelte utente: NO push reale, SÌ bottone WhatsApp.
- Backend: ActivityType.POWER_FUNK aggiunto; migrazione one-off "power_funk_sabato" crea la lezione (sabato/11:00/power_funk/Luca, data_inizio 2027-01-09). Il sabato prima era vuoto: ora appare nel calendario dal 9/1.
- Frontend: constants.ts → voce 'power_funk' (nome, icona, colore #FF9100, immagine funzionale) + COURSE_IMAGES. NUOVO Novita2027.tsx: Novita2027Popup (popupQueue 'novita-2027', localStorage 'novita2027_visto' = una volta sola) + Novita2027Banner sempre in Home + modal con scheda Luca (foto pubblica customer-assets dc6cd852d27bcd69_luca%20ubaldi.webp, presentazione, box orario) e scheda nutrizionista con bottone WhatsApp "CHIEDI AL MAESTRO" (wa.me 393395020625 precompilato). Montati in home.tsx solo !isAdmin.
- TESTATO: migrazione ok (lezione power_funk sabato 11:00 dal 2027-01-09 via API), screenshot popup completo (scheda Luca + nutrizionista + wa btn + banner dietro).


## CAPODANNO + EPIFANIA 2027: CHIUSURE PRENOTAZIONI (26 Dic 2026)
- Richiesta: settimana 28/12-2/1 → lun/mar/mer regolari, gio 31/12 SOLO 08:30, ven 1/1 e sab 2/1 chiuso. Settimana 4-9/1 → lun 4 regolare, mar 5 solo lezione della mattina, mer 6 chiuso (Epifania), da gio 7 regolare, sab 9 prima lezione POWER FUNK con Luca attiva e prenotabile.
- Backend POST /bookings: nuovi guard dopo quelli di Natale (31/12 orario != 08:30 → 400; 1-2/1 → 400; 5/1 orario >= 12:00 → 400; 6/1 → 400) con messaggi dedicati. Fix messaggio data_inizio ("parte dal gg/mm/aaaa", prima diceva sempre "venerdì").
- Frontend prenota.tsx: chiusure centralizzate in GIORNI_CHIUSI / GIORNI_SOLO_MATTINA + helper lezioneAperta(dateStr, orario) (sostituisce i confronti hardcoded di Natale). Per nuove chiusure basta aggiungere la data alle due liste + guard backend.
- Power Funk: nessuna modifica necessaria, data_inizio 2027-01-09 → appare sab 9/1 e si prenota da domenica 3/1 ore 9:00 (apertura settimana).
- TESTATO: curl (tutti i blocchi ✓), create_booking con orario simulato dom 27/12 e dom 3/1 (lezioni regolari + 31/12 08:30 + 5/1 08:30 + Power Funk 9/1 PRENOTATE ✓, blocchi ✓, dati test puliti), Playwright con orologio browser simulato sulle due settimane (gio 31 solo 08:30, ven 1/sab 2/mer 6 "nessuna lezione", mar 5 solo 08:30, sab 9 Power Funk Coach Luca ✓).
- NOTA: il deploy live va fatto PRIMA di domenica 27/12 ore 9:00 (apertura prenotazioni settimana successiva).


## CHIUSURE DAL PANNELLO + POPUP CHIUSURE + COUNTDOWN POWER FUNK (26 Dic 2026)
- Richiesta: (1) popup Home che ricorda orari ridotti/chiusure, (2) conto alla rovescia Power Funk in Home, (3) chiusure e giorni "solo mattina" gestibili dall'admin. Scelte utente: popup UNA volta sola per cliente; NESSUN bottone prenota sul countdown (si prenota dal calendario); con prenotazioni esistenti → annullarle solo dopo conferma.
- Backend: db.blocked_dates ora ha campo tipo ("chiuso" | "solo_mattina", default chiuso). GET /blocked-dates restituisce {data, motivo, tipo} dal lunedì della settimana corrente. POST /admin/block-date {data, motivo, tipo, conferma}: valida tipo/data (no date passate), upsert (cambia tipo senza duplicare); se ci sono prenotazioni coinvolte e conferma=false risponde {richiede_conferma, prenotazioni, dettaglio[{nome, orario}]} SENZA modifiche; con conferma=true le copia in db.bookings_annullate (annullata_il, annullata_per) e le toglie da db.bookings. Solo mattina = orario < 12:00 (ORARIO_FINE_MATTINA); per la data di oggi tocca solo le lezioni non ancora iniziate. create_booking: rimossi i guard hardcoded di Natale/Capodanno/Epifania, ora un unico "CHECK CHIUSURE" su blocked_dates. Migrazione one-off "chiusure_feste_2027" inserisce 24/12 (solo mattina), 25-26/12, 31/12 (solo mattina), 1-2/1, 5/1 (solo mattina), 6/1.
- Frontend: NUOVO ChiusureManager.tsx (tab Orari admin, sopra il gestore lezioni: date picker, tipo, messaggio facoltativo, box di conferma, lista con cestino). NUOVO ChiusureAvviso.tsx → ChiusurePopup (popupQueue 'chiusure', chiusure dei prossimi 30 giorni, localStorage 'chiusure_viste' con chiavi data|tipo: riappare solo se c'è una chiusura nuova/cambiata). Novita2027.tsx → PowerFunkCountdown (giorni/ore/min al 9/1/2027 11:00, sparisce dopo l'inizio, nessun bottone). prenota.tsx legge le chiusure dall'API (niente più date hardcoded), mostra "Palestra chiusa" + messaggio e nota "Solo lezione della mattina". home.tsx: popup + countdown solo !isAdmin; notifica date bloccate con tipo.
- TESTATO: curl + orario simulato lato backend (validazioni, 403 non-admin, flusso conferma/archivio, prenotazioni settimane 28/12 e 4/1, Power Funk 9/1 prenotabile); testing agent iteration_22: frontend 100% (popup, una-volta-sola, riapparizione con nuova chiusura, countdown, prenota con orologio simulato, pannello admin CRUD + conferma). Dati di test puliti.
- NOTA: Metro gira in CI mode nel preview → dopo modifiche UI serve `sudo supervisorctl restart frontend`.


## RIMOSSO BANNER PRANZO DI NATALE DALLA HOME (26 Dic 2026)
- Richiesta utente: togliere dalla Home la card del pranzo di Natale. Rimosso <NataleBanner /> e relativo import da home.tsx (il componente resta in NataleEvento.tsx; pagina admin "Pranzo Natale" in Altro e card lezione speciale nel tab Prenota NON toccate; il popup volantino era già spento dalla scadenza del 19/12).
- Verificato con screenshot Home cliente: nessun testo Natale/Pranzo, banner Novità 2027 e countdown Power Funk presenti.


## POPUP AUGURI BUON ANNO 2027 (26 Dic 2026)
- Richiesta: popup di auguri con coriandoli alla prima apertura dell'app nel 2027.
- NUOVO src/components/BuonAnno.tsx → BuonAnnoPopup: popupQueue 'buon-anno-2027', visibile solo dall'1 al 15 gennaio 2027 (costanti DAL/AL), una volta per cliente (localStorage 'buon_anno_2027_visto'), coriandoli via ConfettiBurst esistente, saluto col nome del cliente, bottone "INIZIAMO IL 2027". Montato in home.tsx solo !isAdmin. Testo auguri nel componente (modificabile).
- TESTATO con Playwright + orologio simulato: 26/12 assente ✓, 01/01/2027 presente con coriandoli ✓, non riappare dopo la chiusura ✓, 16/01 assente ✓.


## BUONI PROPOSITI 2027 (26 Dic 2026)
- Richiesta (dopo 3 giri di domande): percorso a 5 livelli di difficoltà crescente, UN obiettivo alla volta scelto da una lista del nostro catalogo; scelta definitiva (non modificabile); contano solo le lezioni fatte DOPO la scelta; premio in biglietti lotteria crescente 3/3/6/6/12 (30 totali); spunta verde + festa; lista per l'admin; regole spiegate chiaramente. Nessuna scadenza per scegliere; sfida aperta da subito fino al 31/12/2027.
- Backend: NUOVO propositi_catalogo.py (PROPOSITI_LIVELLI con premi, 27 PROPOSITI_OBIETTIVI con metrica: lezioni | mattina | attivita | attivita_diverse | stessa_attivita | doppiette | settimane(min) | mesi(min)). server.py sezione "BUONI PROPOSITI 2027": collection db.propositi (1 doc per user, indice unico user_id, scelte[{livello, obiettivo_id, scelto_il, scelto_at, raggiunto_il, raggiunto_at, biglietti, mese_biglietti}]). GET /propositi/mio (stato + opzioni del solo livello sceglibile), POST /propositi/scegli (solo livello corrente, niente cambio, inserimento atomico), GET /propositi/admin/lista (solo admin, sola lettura). propositi_verifica(user_id): calcola l'avanzamento sui booking lezione_scalata=true successivi alla scelta (data > scelta oppure stesso giorno con orario > ora della scelta) e al traguardo accredita i biglietti in db.wheel_tickets del mese corrente UNA sola volta ($elemMatch raggiunto_il None + modified_count). Chiamata da GET mio, da scegli e dallo scheduler dopo ogni lezione processata (propositi_dopo_lezione, 3 punti accanto allo streak bonus) → i biglietti arrivano anche se il cliente non apre l'app.
- Frontend: NUOVO Propositi2027.tsx → PropositiCard in Home (solo !isAdmin, sotto il countdown Power Funk): 5 pallini, obiettivo attivo con barra, CTA "SCEGLI IL TUO OBIETTIVO"; modal con "COME FUNZIONA" (5 regole), percorso dei 5 livelli (spunta verde, lucchetto), lista opzioni con box di conferma "scelta definitiva", fascia "LIVELLO N COMPLETATO" + coriandoli. Popup intro una volta (localStorage propositi2027_intro) e festa una volta per livello (propositi2027_festeggiati) via popupQueue. NUOVA pagina admin app/(tabs)/propositi.tsx (href null, card "PROPOSITI 2027" in Altro solo admin): totali + righe cliente con obiettivo attivo, barra e raggiunti.
- Per cambiare obiettivi/premi: modificare SOLO propositi_catalogo.py (non rinominare gli id già scelti dai clienti).
- TESTATO: curl main agent; testing agent iteration_23: backend 16/16 pytest (/app/backend/tests/test_propositi_2027.py, riusabile come regressione) e frontend 100%; verifica finale main agent con Playwright del flusso conferma → 4 lezioni → festa con coriandoli, spunta verde, +3 biglietti, sblocco livello 2, festa non ripetuta. Dati di test ripuliti.
