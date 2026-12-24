# ApolloFit

App personale per registrare allenamenti A/B/C e consultare le misure di recupero
dopo le sedute. In **Recupero** trovi il dettaglio delle serie, l’eventuale attività
Garmin di forza con orario coincidente e le rilevazioni della notte successiva.
Sonno, HRV notturna e frequenza a riposo arrivano da Garmin quando sono disponibili
per il dispositivo e la data. Il confronto è temporale e il dato di frequenza
a riposo riguarda il giorno del risveglio.

## Prima configurazione

1. Individua il progetto Supabase e l’account personale in **Authentication → Users**.
   Prima di modificare un progetto esistente, esporta i dati e confronta tipi,
   chiavi, policy e liste di ruoli con la [migrazione](supabase/migrations/20261215000100_apollofit.sql).
   Esegui la migrazione nel progetto corretto. Mantiene i nomi delle tabelle
   esistenti, aggiunge i dettagli delle sedute e crea le tabelle Garmin.
   Se lo schema esistente differisce, adegua la migrazione prima di applicarla.
   Verifica l’accesso dall’account personale e disabilita le nuove registrazioni
   nelle impostazioni di Supabase Auth.
2. Apri la [pagina Personal API Key di Garmin Connect](https://connect.garmin.com/app/settings/personalApiToken)
   dal browser, accedi e genera una chiave. Inseriscila direttamente nei segreti
   delle Edge Functions di Supabase come `GARMIN_PERSONAL_API_KEY`. Imposta
   anche `APOLLOFIT_OWNER_ID` con l’UUID dell’account Supabase e
   `APOLLOFIT_CRON_SECRET` con un segreto casuale lungo almeno 32 caratteri.
   `APOLLOFIT_TIMEZONE` è opzionale e usa `Europe/Rome` come valore iniziale.
   La funzione usa `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` forniti dal runtime.
3. Pubblica la funzione con la CLI Supabase dalla radice di questo progetto.
   `--use-api` permette di distribuire senza Docker.

   ```sh
   supabase login
   supabase functions deploy garmin-sync --project-ref PROJECT_REF --use-api
   ```

   La funzione verifica direttamente il token Supabase per le invocazioni manuali
   e il segreto del job per quelle automatiche. Mantieni entrambe le verifiche se
   pubblichi con `verify_jwt = false` come da configurazione.
4. In Supabase Vault registra `apollofit_project_url` con l’URL del progetto, senza
   barra finale, e `apollofit_cron_secret` con lo stesso segreto del punto 2.
   Esegui [garmin-cron.sql](deploy/garmin-cron.sql) per attivare l’import ogni ora
   al minuto 12. Il primo giro cerca attività fino a 45 giorni indietro e
   misure giornaliere per sette giorni. Gli import seguenti rileggono alcuni
   giorni per includere eventuali sincronizzazioni tardive dell’orologio.
5. In [app-config.js](public/app-config.js) imposta l’URL e la chiave pubblicabile
   Supabase. Configura Cloudflare Pages con questo repository, directory di output
   `public` e senza build. La configurazione è nel file `wrangler.toml`.
   Il Coach usa il binding `COACH_AI` di Cloudflare Workers AI. Imposta
   `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` e `APOLLOFIT_OWNER_ID` nel progetto
   Pages. Tieni il piano Workers Free per bloccare l’uso al limite gratuito.
   Quando selezioni **Usa check-in, Garmin e storico**, Workers AI elabora anche
   un riepilogo dei dati recenti e un estratto della conversazione.

## Prova dopo la pubblicazione

- Apri ApolloFit in HTTPS, accedi, vai in **Dati → Sincronizza ora** e controlla
  l’orario dell’ultimo aggiornamento. Sincronizzare due volte deve mantenere un
  solo record per attività Garmin.
- Registra una seduta in modalità aereo dopo avere aperto almeno una volta l’app
  online. Ripristina la connessione, controlla il salvataggio e apri la seduta da
  un altro dispositivo.
- Registra un’attività nuova con l’orologio, sincronizzala in Garmin Connect e
  lascia ApolloFit chiusa. Dopo il successivo giro programmato, l’attività
  deve comparire in **Recupero**. Controlla sonno e HRV quando Garmin ha
  sincronizzato la notte successiva.
- In iPhone usa **Safari → Aggiungi alla schermata Home → Apri come app web**.
  Su Android apri il sito da Chrome e scegli **Installa app**. Prova il
  timer su telefono sbloccato e dopo il blocco schermo. L’audio e la
  vibrazione dipendono dal dispositivo.
- Se hai dati locali della vecchia versione sullo stesso browser e sullo stesso
  dominio, usa **Dati → Riprendi carichi precedenti** per recuperare carichi e
  spunte. Lo storico già presente in Supabase viene letto dal database.

## Prove locali

```sh
node --test tests/apollofit.test.mjs
```

Le prove locali usano risposte simulate. La prima importazione reale va
confrontata con Garmin Connect prima di affidarsi allo storico.
