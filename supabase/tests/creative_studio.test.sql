begin;
insert into auth.users(id,email) values
 ('11400000-0000-4000-8000-000000000001','creative1@test.local'),
 ('11400000-0000-4000-8000-000000000002','creative2@test.local');
update profiles set role='creator' where id::text like '11400000-%';
insert into products(id,seller_id,slug,title,kind,price_htg,status) values
 ('11400000-0000-4000-8000-000000000010','11400000-0000-4000-8000-000000000001','creative-fixture','Creative fixture','physical',1000,'published');
do $$
declare owner uuid:='11400000-0000-4000-8000-000000000001'; other uuid:='11400000-0000-4000-8000-000000000002';
 prod uuid:='11400000-0000-4000-8000-000000000010'; job uuid:='11400000-0000-4000-8000-000000000020';
 payload jsonb:='{"settings":{},"copies":[],"product":{},"positive_prompt":"positive","negative_prompt":"negative","provider":"fixture","rule_version":"R-STUDIO-01/1"}';
 checks jsonb:='["produit_fidele","sans_caricature","sans_pauvrete","sans_colorisme","sans_personne_reelle","sans_texte_genere","texte_valide"]';
begin
 assert not (select enabled from zabelie_creative_config),'paid generation enabled by default';
 assert not has_function_privilege('authenticated','zabelie_creative_reserve(uuid,uuid,uuid,jsonb)','execute');
 assert not has_function_privilege('anon','zabelie_creative_review(uuid,uuid,text,jsonb,text)','execute');
 assert not has_table_privilege('authenticated','zabelie_creative_jobs','insert');
 assert not has_table_privilege('authenticated','zabelie_creative_reviews','update');
 begin
   perform zabelie_creative_reserve(owner,job,prod,payload);
   raise exception 'TEST: disabled generation accepted';
 exception when others then assert sqlerrm='creative_disabled'; end;
 update zabelie_creative_config set enabled=true,daily_limit=1;
 begin
   perform zabelie_creative_reserve(other,job,prod,payload);
   raise exception 'TEST: wrong owner accepted';
 exception when others then assert sqlerrm='product_not_found'; end;
 assert zabelie_creative_reserve(owner,job,prod,payload);
 assert not zabelie_creative_reserve(owner,job,prod,payload),'duplicate paid claim';
 assert not zabelie_creative_review(owner,job,'accepted',checks,''),'approval before generated';
 begin
   perform zabelie_creative_reserve(owner,gen_random_uuid(),prod,payload);
   raise exception 'TEST: unresolved request permitted';
 exception when others then assert sqlerrm='creative_pending'; end;
 update zabelie_creative_jobs set status='completed',asset_ready=true where id=job;
 assert not zabelie_creative_review(other,job,'accepted',checks,''),'other seller approved';
 assert not zabelie_creative_review(owner,job,'accepted','[]',''),'unchecked approval';
 assert zabelie_creative_review(owner,job,'accepted',checks,'verified all languages');
 assert zabelie_creative_review(owner,job,'rejected','[]','later found an issue');
 assert (select count(*) from zabelie_creative_reviews where job_id=job)=2,'review history overwritten';
 assert (select decision from zabelie_creative_jobs where id=job)='rejected';
 begin
   perform zabelie_creative_reserve(owner,gen_random_uuid(),prod,payload);
   raise exception 'TEST: quota bypass';
 exception when others then assert sqlerrm='creative_quota'; end;
end $$;
set local role authenticated;
select set_config('request.jwt.claim.sub','11400000-0000-4000-8000-000000000002',true);
do $$ begin
 assert (select count(*) from zabelie_creative_jobs)=0,'other seller can read jobs';
 assert (select count(*) from zabelie_creative_reviews)=0,'other seller can read reviews';
end $$;
select set_config('request.jwt.claim.sub','11400000-0000-4000-8000-000000000001',true);
do $$ begin
 assert (select count(*) from zabelie_creative_jobs)=1,'owner cannot read own job';
 assert (select count(*) from zabelie_creative_reviews)=2,'owner cannot read own reviews';
end $$;
reset role;
rollback;
