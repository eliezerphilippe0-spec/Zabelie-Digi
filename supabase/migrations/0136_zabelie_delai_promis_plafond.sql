select zabelie_migration_garde('0136_zabelie_delai_promis_plafond.sql');

-- 0136 — Le délai promis ne dépasse pas la limite d'expédition, et il n'y a
-- qu'UN délai par fiche (V-23, décision porteur du 2026-10-12).
--
-- ─── LA CONTRADICTION QU'ELLE FERME ─────────────────────────────────────────
-- `0107` laisse le vendeur annoncer de 0 à 365 jours. `0043` donne au même
-- vendeur `shipment_deadline_days` (5 à ce jour) pour DÉCLARER la remise ;
-- passé ce délai, la commande part vers le remboursement. Un vendeur qui
-- promettait 10 jours voyait donc ses commandes basculer au 5e — la fiche
-- promettait ce que la plateforme n'accorde pas. Décision du porteur :
-- « Plafonner à la limite ». Pour le sur-mesure, « prochaine disponibilité »
-- existe déjà ; le circuit de remboursement ne change pas.
--
-- ─── POURQUOI DANS LE TRIGGER, ET PAS DANS LA FONCTION D'ENREGISTREMENT ─────
-- `zabelie_save_product_commitment` n'est qu'UN chemin d'écriture. Le trigger
-- de garde voit TOUTES les écritures — RPC, recopie ci-dessous, correction
-- manuelle au service role. Un plafond posé sur un seul chemin serait un
-- plafond contournable par le suivant.
--
-- ─── LA LIMITE EST LUE, JAMAIS ÉCRITE ───────────────────────────────────────
-- `shipment_deadline_days` vit en table de config (règle dure n° 3) et se
-- change par UPDATE. Le trigger la relit à chaque écriture. Absente, il
-- REFUSE (fail-closed) : sans limite connue, on ne peut pas garantir que la
-- promesse tient — et `0043` l'a semée, son absence serait une panne.
--
-- ─── UNE SEULE SOURCE DE DÉLAI ──────────────────────────────────────────────
-- Les services portaient deux délais : `products.delivery_days` (formulaire
-- de publication, `0020`) et `zabelie_product_commitments.delivery_days`
-- (`0107`). La fiche les affichait tous deux, rien ne les accordait. Décision
-- du porteur : « Un seul : les engagements ». Le code lit désormais les
-- engagements partout ; cette migration y recopie le délai des services qui
-- n'avaient que l'ancien champ, pour qu'aucune fiche ne perde son délai.
-- `products.delivery_days` reste en place (aucune donnée détruite) mais le
-- code ne l'écrit ni ne le lit plus : la publication crée l'engagement.

create or replace function public.zabelie_product_commitments_guard() returns trigger
language plpgsql security invoker set search_path = public, pg_temp as $$
declare
  v_kind public.product_kind;
  v_max  integer;
begin
  if tg_op = 'UPDATE' and new.product_id <> old.product_id then
    raise exception 'commitment_product_immutable' using errcode = '23514';
  end if;
  select kind into v_kind from public.products where id = new.product_id for share;
  if not found or v_kind::text not in ('physical', 'service') then
    raise exception 'commitment_product_kind' using errcode = '23514';
  end if;
  if new.delivery_days is not null then
    select value into v_max from public.zabelie_fulfillment_limits where key = 'shipment_deadline_days';
    if v_max is null then
      raise exception 'commitment_limit_missing' using errcode = '23514';
    end if;
    if new.delivery_days > v_max then
      raise exception 'commitment_days_over_limit' using errcode = '23514', detail = v_max::text;
    end if;
  end if;
  if (tg_op = 'INSERT' and new.availability_confirmed_at is not null)
     or (tg_op = 'UPDATE' and new.availability_confirmed_at is distinct from old.availability_confirmed_at) then
    new.availability_confirmed_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;

-- Recopie : services qui n'ont que l'ancien délai. `least` borne une valeur
-- historique au-dessus de la limite (aucune au 2026-10-12 : 1, 1 et 0 jour)
-- plutôt que de faire échouer la migration sur une donnée d'avant la règle.
insert into public.zabelie_product_commitments (product_id, delivery_days)
select p.id, least(p.delivery_days, l.value)
  from public.products p
  cross join (select value from public.zabelie_fulfillment_limits where key = 'shipment_deadline_days') l
 where p.kind::text = 'service'
   and p.delivery_days is not null
   and not exists (select 1 from public.zabelie_product_commitments c where c.product_id = p.id);

-- Même recopie pour un service qui a déjà un engagement SANS délai : la fiche
-- affichait jusqu'ici l'ancien champ, l'acheteur le lisait — le garder.
update public.zabelie_product_commitments c
   set delivery_days = least(p.delivery_days, l.value)
  from public.products p
 cross join (select value from public.zabelie_fulfillment_limits where key = 'shipment_deadline_days') l
 where c.product_id = p.id
   and p.kind::text = 'service'
   and p.delivery_days is not null
   and c.delivery_days is null;

-- ─────────── POST-CONDITIONS ────────────────────────────────────────────────
do $$
declare v_max integer;
begin
  select value into v_max from public.zabelie_fulfillment_limits where key = 'shipment_deadline_days';
  if v_max is null then
    raise exception 'ZB136 : shipment_deadline_days absent de zabelie_fulfillment_limits';
  end if;
  if exists (select 1 from public.zabelie_product_commitments where delivery_days > v_max) then
    raise exception 'ZB136 : un engagement depasse encore la limite d''expedition';
  end if;
  if exists (select 1 from public.products p
              left join public.zabelie_product_commitments c on c.product_id = p.id
              where p.kind::text = 'service' and p.delivery_days is not null and c.delivery_days is null) then
    raise exception 'ZB136 : un service a perdu son delai (recopie incomplete)';
  end if;
  if position('commitment_days_over_limit' in pg_get_functiondef('public.zabelie_product_commitments_guard'::regproc)) = 0 then
    raise exception 'ZB136 : le garde ne porte pas le plafond';
  end if;
end $$;
