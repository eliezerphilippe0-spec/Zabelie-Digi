begin;
do $$
declare
  acheteur uuid := gen_random_uuid();
  vendeur uuid := gen_random_uuid();
  produit uuid := gen_random_uuid();
  commande uuid := gen_random_uuid();
  a text := repeat('a', 64);
  b text := repeat('b', 64);
begin
  if has_table_privilege('anon','public.zabelie_suivi_proche','select')
    or has_table_privilege('authenticated','public.zabelie_suivi_proche','select,insert,update,delete')
    or has_function_privilege('anon','public.zabelie_lire_suivi_proche(text)','execute')
    or has_function_privilege('authenticated','public.zabelie_lire_suivi_proche(text)','execute')
    or has_function_privilege('anon','public.zabelie_gerer_suivi_proche(uuid,uuid,text)','execute')
    or not has_function_privilege('service_role','public.zabelie_gerer_suivi_proche(uuid,uuid,text)','execute')
    or not has_function_privilege('service_role','public.zabelie_lire_suivi_proche(text)','execute')
    or has_function_privilege('authenticated','public.zabelie_gerer_suivi_proche(uuid,uuid,text)','execute')
    then raise exception 'Droits publics sur le partage'; end if;
  insert into auth.users(id,email) values (acheteur,'test-172a@test.local'),(vendeur,'test-172b@test.local');
  insert into public.profiles(id,display_name) values (acheteur,'Acheteur'),(vendeur,'Vendeur') on conflict(id) do nothing;
  insert into public.products(id,seller_id,slug,title,kind,price_htg,status)
    values(produit,vendeur,'objet-a-partager','Objet','physical',100,'published');
  insert into public.orders(id,buyer_id,product_id,amount_htg,status) values(commande,acheteur,produit,100,'pending');
  if zabelie_gerer_suivi_proche(commande,acheteur,a) then raise exception 'Sans destinataire'; end if;
  insert into zabelie_order_recipients(order_id,full_name,phone,locality) values(commande,'Test Proche','34123456','Delmas');
  if zabelie_gerer_suivi_proche(commande,acheteur,a) then raise exception 'Commande en attente'; end if;
  update public.orders set status='paid' where id=commande;
  insert into public.zabelie_fulfillment(order_id,status) values(commande,'awaiting_shipment');
  if zabelie_gerer_suivi_proche(commande,vendeur,a) then raise exception 'Création par un tiers'; end if;
  if not zabelie_gerer_suivi_proche(commande,acheteur,a) then raise exception 'Échec de création'; end if;
  if zabelie_lire_suivi_proche(a) is distinct from 'awaiting_shipment' then raise exception 'État incorrect'; end if;
  perform zabelie_gerer_suivi_proche(commande,acheteur,b);
  if zabelie_lire_suivi_proche(a) is not null then raise exception 'Ancien lien actif'; end if;
  update zabelie_fulfillment set status='shipped', shipped_at=now() where order_id=commande;
  if zabelie_gerer_suivi_proche(commande,vendeur,null) or zabelie_lire_suivi_proche(b) is distinct from 'shipped'
    then raise exception 'État non suivi ou révoqué par un tiers'; end if;
  update zabelie_suivi_proche set expiration=now() where order_id=commande;
  if zabelie_lire_suivi_proche(b) is not null then raise exception 'Lien expiré actif'; end if;
  perform zabelie_gerer_suivi_proche(commande,acheteur,a);
  perform zabelie_gerer_suivi_proche(commande,acheteur,null);
  if zabelie_lire_suivi_proche(a) is not null then raise exception 'Lien révoqué actif'; end if;
  perform zabelie_gerer_suivi_proche(commande,acheteur,a);
  update public.orders set status='disputed' where id=commande;
  if zabelie_lire_suivi_proche(a) is not null then raise exception 'Litige privé visible'; end if;
end $$;
rollback;
