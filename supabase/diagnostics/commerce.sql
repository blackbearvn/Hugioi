-- Read-only aggregate diagnostics. Run using npx supabase db query --read-only.
WITH focus AS (
 SELECT unnest(ARRAY['players','player_receipts','account_state','account_receipts','account_mail',
 'pavilion_accounts','pavilion_receipts','player_auctions','sect_work_projects','sect_work_contributions','faction_reputation']) AS name
)
SELECT jsonb_build_object(
 'checked_at',now(),
 'version',version(),
 'statistics_reset_at',(SELECT stats_reset FROM pg_stat_database WHERE datname=current_database()),
 'tables',(SELECT jsonb_agg(jsonb_build_object('table',c.relname,'rls',c.relrowsecurity,
  'policies',(SELECT count(*) FROM pg_policy p WHERE p.polrelid=c.oid),
  'estimated_rows',c.reltuples,'bytes',pg_total_relation_size(c.oid),
  'seq_scans',s.seq_scan,'index_scans',s.idx_scan,'dead_rows',s.n_dead_tup,
  'last_autoanalyze',s.last_autoanalyze,'last_autovacuum',s.last_autovacuum) ORDER BY c.relname)
  FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace LEFT JOIN pg_stat_user_tables s ON s.relid=c.oid
  WHERE n.nspname='game' AND c.relname IN(SELECT name FROM focus)),
 'indexes',(SELECT jsonb_agg(jsonb_build_object('table',t.relname,'index',i.relname,
  'valid',x.indisvalid,'ready',x.indisready,'definition',pg_get_indexdef(i.oid),
  'scans',s.idx_scan,'tuples_read',s.idx_tup_read,'tuples_fetched',s.idx_tup_fetch,'bytes',pg_relation_size(i.oid)) ORDER BY t.relname,i.relname)
  FROM pg_index x JOIN pg_class t ON t.oid=x.indrelid JOIN pg_class i ON i.oid=x.indexrelid
  JOIN pg_namespace n ON n.oid=t.relnamespace LEFT JOIN pg_stat_user_indexes s ON s.indexrelid=i.oid
  WHERE n.nspname='game' AND t.relname IN(SELECT name FROM focus)),
 'constraints',(SELECT jsonb_agg(jsonb_build_object('table',c.relname,'name',k.conname,'definition',pg_get_constraintdef(k.oid)) ORDER BY c.relname,k.conname)
  FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace
  WHERE n.nspname='game' AND c.relname IN(SELECT name FROM focus)),
 'client_acl',(SELECT jsonb_agg(jsonb_build_object('role',r,'table',f.name,
  'schema_usage',has_schema_privilege(r,'game','USAGE'),'select',has_table_privilege(r,'game.'||f.name,'SELECT'),
  'insert',has_table_privilege(r,'game.'||f.name,'INSERT'),'update',has_table_privilege(r,'game.'||f.name,'UPDATE'),
  'delete',has_table_privilege(r,'game.'||f.name,'DELETE')) ORDER BY r,f.name)
  FROM unnest(ARRAY['anon','authenticated']) r CROSS JOIN focus f),
 'extensions',(SELECT jsonb_agg(jsonb_build_object('name',e.extname,'schema',n.nspname,'version',e.extversion))
  FROM pg_extension e JOIN pg_namespace n ON n.oid=e.extnamespace WHERE e.extname IN('pg_stat_statements','pg_cron')),
 'activity',(SELECT jsonb_agg(to_jsonb(q)) FROM(SELECT state,wait_event_type,count(*) AS connections
  FROM pg_stat_activity WHERE datname=current_database() GROUP BY state,wait_event_type)q),
 'blocked_sessions',(SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND cardinality(pg_blocking_pids(pid))>0)
) AS audit;
