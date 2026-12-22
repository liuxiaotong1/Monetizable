-- Closing reviews only need a check every few minutes inside the post-close window.
-- The previous every-minute job woke Vercel about 360 times each weekday.
SELECT cron.alter_job(jobid, schedule := '*/5 17-22 * * 1-5', active := true)
FROM cron.job WHERE jobname = 'monetizable-after-close';
