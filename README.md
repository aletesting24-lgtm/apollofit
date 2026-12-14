# ApolloFit

Web app personale per allenamento, recupero e alimentazione.

## Cosa fa
- Allenamento: 3 giorni full-body (A/B/C) + attivazione + cool down + mobilità
- Forma: dashboard KPI (HRV, sonno, ACWR, freschezza, readiness score)
- Coach: storyboard carichi, calendario 30gg, consigli automatici, chat AI
- Dati: sincronizzazione Garmin Connect (attività, sonno, HRV), import CSV
- Cibo: diario alimentare con kcal e proteine

## Stack
- Frontend: index.html (HTML+CSS+JS single file)
- Auth: Supabase Auth (email/password)
- Database: Supabase Postgres (5 tabelle con RLS)
- Backend: 3 Netlify Functions (garmin-token, garmin-data, coach-chat)
- Hosting: Netlify (deploy automatico da GitHub)

## Variabili d'ambiente richieste (Netlify)
- `GARMIN_PERSONAL_API_KEY` — chiave personale Garmin Connect
- `ANTHROPIC_API_KEY` — (opzionale) per chat AI del Coach

## Configurazione
Apri l'app al primo avvio: ti chiede Project URL e anon key di Supabase.
Le chiavi vengono salvate in localStorage del browser.

## Database
Lo schema SQL va eseguito una volta in Supabase SQL Editor.