import 'server-only';
import {database} from '@/lib/account/db';
/** Unschedule the after-close worker once. Later /api/refresh calls are a no-op. */
export async function ensureClosingReviewSchedule(){
 const db=database(),version='closing-review-schedule:v4';
 if((await db.query('SELECT key FROM quest_shared_data WHERE key=$1',[version])).rowCount)return {enabled:false};
 await db.query("SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname=$1",['monetizable-after-close']);
 await db.query("INSERT INTO quest_shared_data(key,body) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET body=EXCLUDED.body,updated_at=now()",[version,JSON.stringify({enabled:false,unscheduledAt:new Date().toISOString()})]);
 return {enabled:false};
}
