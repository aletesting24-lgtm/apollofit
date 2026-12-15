-- Store apollofit_project_url and apollofit_cron_secret in Supabase Vault.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('apollofit-garmin-hourly','12 * * * *',$job$select net.http_post(url := (select decrypted_secret from vault.decrypted_secrets where name='apollofit_project_url') || '/functions/v1/garmin-sync', headers := jsonb_build_object('Content-Type','application/json','x-apollofit-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='apollofit_cron_secret')), body := '{}'::jsonb, timeout_milliseconds := 120000);$job$);
