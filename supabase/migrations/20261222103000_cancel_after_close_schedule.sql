-- Cancel the after-close review worker. Safe if the job is already gone.
SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'monetizable-after-close';
