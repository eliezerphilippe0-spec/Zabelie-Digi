"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AUDIENCES, PROFILES, DIRECTIONS, MARKETS, OBJECTIVES, SECTORS, FORMATS, LANGUAGES, DEFAULT_CREATIVE_SETTINGS, REVIEW_CHECKS, defaultLanguages, generationSchema, type CreativeSettings, type CreativeProduct, type CreativeJob, type AdCopy, type AdLanguage } from "@/lib/creative-studio";
import { creativeCopy as c } from "@/lib/creative-copy";
import { renderCreative } from "@/lib/creative-canvas";

type Listing = { products: CreativeProduct[]; jobs: CreativeJob[]; enabled: boolean; dailyLimit: number };
const control = "mt-2 w-full rounded-xl border border-line bg-white px-3 py-3 text-sm text-ink disabled:opacity-60";
const button = "rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40";
const secondary = "rounded-xl border border-line px-4 py-3 text-sm font-semibold disabled:opacity-40";
function errorLabel(code: string) { return c.errors[code as keyof typeof c.errors] ?? c.errors.unavailable; }
async function api(path: string, method = "GET", body?: unknown) {
  const response = await fetch("/api/creative-studio" + path, { method, cache: "no-store",
    ...(method !== "GET" ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) } : {}) });
  const value = await response.json();
  if (!response.ok) throw new Error(value.code ?? "unavailable");
  return value;
}
export function CreativeStudio() {
  const [listing, setListing] = useState<Listing | null>(null), [error, setError] = useState("");
  const [settings, setSettings] = useState<CreativeSettings>(DEFAULT_CREATIVE_SETTINGS);
  const [productId, setProductId] = useState(""), [copies, setCopies] = useState<AdCopy[]>([{ langue: "ht", accroche: "", cta: "" }, { langue: "fr", accroche: "", cta: "" }]);
  const [job, setJob] = useState<CreativeJob | null>(null), [busy, setBusy] = useState(false);
  const [checks, setChecks] = useState<string[]>([]), [note, setNote] = useState(""), [language, setLanguage] = useState<AdLanguage>("ht");
  const [rendered, setRendered] = useState(false);
  const requestId = useRef(""), canvas = useRef<HTMLCanvasElement>(null), renderedKey = useRef("");
  const load = useCallback(async () => {
    setError("");
    try { const data: Listing = await api(""); setListing(data);
      const selected = new URLSearchParams(window.location.search).get("produit");
      setProductId(previous => previous || (data.products.some(p => p.id === selected) ? selected! : data.products[0]?.id ?? ""));
    } catch (e) { setError(errorLabel((e as Error).message)); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const record = useCallback((next: CreativeJob) => {
    setJob(next); setListing(old => old ? { ...old, jobs: [next, ...old.jobs.filter(j => j.id !== next.id)].slice(0, 30) } : old);
  }, []);
  const currentJobId = job?.id;
  const refresh = useCallback(async () => {
    if (!currentJobId) return;
    try { record(await api("/" + currentJobId, "POST")); setError(""); } catch (e) { setError(errorLabel((e as Error).message)); }
  }, [currentJobId, record]);
  const needsPolling = !!job && (["queued", "in_progress", "submitting"].includes(job.status) || job.status === "completed" && !job.asset_ready);
  useEffect(() => {
    if (!needsPolling) return;
    let polls = 0;
    const timer = setInterval(() => { if (!document.hidden && ++polls <= 50) void refresh(); }, 6000);
    return () => clearInterval(timer);
  }, [currentJobId, needsPolling, refresh]);
  useEffect(() => {
    let live = true; setRendered(false); renderedKey.current = "";
    if (job?.asset_ready && canvas.current) {
      const copy = job.copies.find(v => v.langue === language) ?? job.copies[0];
      // Render into a detached canvas: a stale async render cannot overwrite the current preview.
      const buffer = document.createElement("canvas");
      void renderCreative(buffer, job, copy).then(() => {
        if (live && canvas.current) { canvas.current.width = buffer.width; canvas.current.height = buffer.height;
          canvas.current.getContext("2d")?.drawImage(buffer, 0, 0); renderedKey.current = job.id + ":" + copy.langue; setRendered(true); }
      }).catch(e => { if (live) setError(errorLabel(e.message)); });
    }
    return () => { live = false; };
  }, [job, language]);
  function changeSettings(patch: Partial<CreativeSettings>) {
    requestId.current = ""; setSettings(s => ({ ...s, ...patch })); setError("");
  }
  function chooseLanguages(languages: AdLanguage[]) {
    changeSettings({ langue_pub: languages }); setCopies(old => languages.map(langue => old.find(x => x.langue === langue) ?? { langue, accroche: "", cta: "" }));
    if (languages[0]) setLanguage(languages[0]);
  }
  async function generate() {
    setError(""); if (!requestId.current) requestId.current = crypto.randomUUID();
    const body = { requestId: requestId.current, productId, settings, copies };
    if (!generationSchema.safeParse(body).success) { setError(c.errors.invalid_request); return; }
    setBusy(true);
    try { const next = await api("", "POST", body); record(next); setChecks([]); setNote(""); setLanguage(next.copies[0].langue); }
    catch (e) { setError(errorLabel((e as Error).message)); } finally { setBusy(false); }
  }
  async function review(decision: "accepted" | "rejected") {
    if (!job) return; setBusy(true); setError("");
    try { record(await api("/" + job.id, "PATCH", { decision, checks, note })); }
    catch (e) { setError(errorLabel((e as Error).message)); } finally { setBusy(false); }
  }
  async function download() {
    if (!job || !rendered || !canvas.current || renderedKey.current !== job.id + ":" + language) return;
    setBusy(true); setError("");
    try {
      const approved: CreativeJob = await api("/" + job.id + "?export=1");
      const buffer = document.createElement("canvas");
      await renderCreative(buffer, approved, approved.copies.find(v => v.langue === language)!);
      const blob = await new Promise<Blob>((resolve, reject) => buffer.toBlob(b => b ? resolve(b) : reject(new Error("unavailable")), "image/png"));
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = "zabelie-" + approved.id + "-" + language + ".png"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) { setError(errorLabel((e as Error).message)); } finally { setBusy(false); }
  }
  function selectJob(next: CreativeJob) { setJob(next); setProductId(next.product_id); setSettings(next.settings); setCopies(next.copies); setLanguage(next.copies[0].langue); setChecks([]); setNote(""); setError(""); }
  const select = <T extends string,>(label: string, value: T, options: readonly T[], labels: Record<T, string>, onChange: (v: T) => void) =>
    <label className="block text-sm font-semibold">{label}<select className={control} value={value} onChange={e => onChange(e.target.value as T)}>{options.map(v => <option key={v} value={v}>{labels[v]}</option>)}</select></label>;
  return <div className="space-y-6">
    {error && <div role="alert" className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm text-danger-text">{error}</div>}
    {!listing ? <div className="rounded-2xl border border-line p-8"><p>{error ? c.errors.unavailable : c.loading}</p>{error && <button className={secondary + " mt-4"} onClick={load}>{c.retry}</button>}</div> : <>
      {!listing.enabled && <div role="status" className="rounded-xl border border-line bg-grain p-4 text-sm text-ink">{c.disabled}</div>}
      {!listing.products.length && <p className="rounded-xl border border-line p-5">{c.empty} <Link className="underline" href="/vendre">{c.back}</Link></p>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6"><fieldset disabled={busy || !!job} className="space-y-5 rounded-2xl border border-line bg-white p-5 md:p-7">
          <legend className="px-2 font-display text-xl font-bold">{c.settings}</legend>
          <label className="block text-sm font-semibold">{c.product}<select className={control} value={productId} onChange={e => { setProductId(e.target.value); requestId.current = ""; }}>
            <option value="">{c.choose}</option>{listing.products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
          {select(c.audience, settings.audience_cible, AUDIENCES, c.audiences, value => { changeSettings({ audience_cible: value, afficher_prix: false }); chooseLanguages(defaultLanguages(value, settings.marche_diaspora ?? undefined)); })}
          {["diaspora", "haiti_diaspora"].includes(settings.audience_cible) && <label className="block text-sm font-semibold">{c.market}<select className={control} value={settings.marche_diaspora ?? ""} onChange={e => {
            const market = (e.target.value || null) as CreativeSettings["marche_diaspora"]; changeSettings({ marche_diaspora: market });
            if (settings.audience_cible === "diaspora") chooseLanguages(defaultLanguages("diaspora", market ?? undefined));
          }}><option value="">{c.optional}</option>{MARKETS.map(m => <option key={m} value={m}>{c.markets[m]}</option>)}</select></label>}
          <div className="grid gap-5 sm:grid-cols-2">
            {select(c.objective, settings.objectif, OBJECTIVES, c.objectives, objectif => changeSettings({ objectif }))}
            {select(c.sector, settings.secteur, SECTORS, c.sectors, secteur => changeSettings({ secteur }))}
            {select(c.profile, settings.profil_personnages, PROFILES, c.profiles, profil_personnages => changeSettings({ profil_personnages }))}
            {select(c.target, settings.cible, ["ouverte", "femme", "homme"], c.targets, cible => changeSettings({ cible }))}
            {select(c.direction, settings.direction_artistique, DIRECTIONS, c.directions, direction_artistique => changeSettings({ direction_artistique }))}
            {select(c.format, settings.format, FORMATS, Object.fromEntries(FORMATS.map(f => [f, f])) as Record<CreativeSettings["format"], string>, format => changeSettings({ format }))}
          </div>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={settings.produit_seul} onChange={e => changeSettings({ produit_seul: e.target.checked })}/>{c.productOnly}</label>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={settings.afficher_prix} disabled={settings.audience_cible !== "haiti"} onChange={e => changeSettings({ afficher_prix: e.target.checked })}/>{c.price}</label>
          <p className="text-xs leading-relaxed text-mist">{c.priceHelp}</p>
        </fieldset>
        <fieldset disabled={busy || !!job} className="space-y-5 rounded-2xl border border-line bg-white p-5 md:p-7">
          <legend className="px-2 font-display text-xl font-bold">{c.copy}</legend><p className="text-sm text-mist">{c.textHelp}</p>
          <div><p className="text-sm font-semibold">{c.language}</p><div className="mt-3 flex flex-wrap gap-4">{LANGUAGES.map(lang => <label key={lang} className="flex gap-2 text-sm"><input type="checkbox" checked={settings.langue_pub.includes(lang)} onChange={e => chooseLanguages(e.target.checked ? [...settings.langue_pub, lang] : settings.langue_pub.filter(l => l !== lang))}/>{c.languages[lang]}</label>)}</div></div>
          {copies.map((copy, i) => <div key={copy.langue} lang={copy.langue} className="space-y-3 rounded-xl bg-grain p-4"><p className="font-semibold">{c.languages[copy.langue]}</p>
            <label className="block text-sm">{c.headline}<input className={control} value={copy.accroche} maxLength={85} onChange={e => { requestId.current = ""; setCopies(old => old.map((v, n) => n === i ? { ...v, accroche: e.target.value } : v)); }}/></label>
            <label className="block text-sm">{c.cta}<input className={control} value={copy.cta} maxLength={30} onChange={e => { requestId.current = ""; setCopies(old => old.map((v, n) => n === i ? { ...v, cta: e.target.value } : v)); }}/></label>
          </div>)}
        </fieldset>
        {!job && <div className="space-y-3"><button className={button + " w-full"} disabled={busy || !listing.enabled || !productId || !copies.length || copies.some(x => !x.accroche.trim() || !x.cta.trim())} onClick={generate}>{busy ? c.working : c.generate}</button>
          <p className="text-xs text-mist">{c.limit}: {listing.dailyLimit}. {c.quotaNote}</p></div>}
        {job && <button disabled={busy} className={secondary} onClick={() => { setJob(null); setChecks([]); requestId.current = ""; setError(""); }}>{c.newDraft}</button>}
        </div>
        <section aria-label={c.preview} className="rounded-2xl border border-line bg-white p-5 md:p-7 lg:sticky lg:top-6">
          <h2 className="font-display text-xl font-bold">{c.preview}</h2><p className="mt-3 text-sm text-mist">{c.fidelity}</p>
          {job ? <><p role="status" className="my-4 text-sm font-semibold">{c.status[job.status as keyof typeof c.status] ?? job.status}</p>
            {job.status === "unknown" && <p role="alert" className="text-sm">{c.unknown}</p>}
            {["failed", "nsfw", "canceled"].includes(job.status) && <p role="alert" className="text-sm">{c.failed}</p>}
            {!job.asset_ready && <button className={secondary + " my-4"} disabled={busy} onClick={refresh}>{c.refresh}</button>}
            {job.asset_ready && <><div className="my-4 flex flex-wrap gap-2">{job.copies.map(copy => <button key={copy.langue} type="button" aria-pressed={language === copy.langue} className={language === copy.langue ? button : secondary} onClick={() => setLanguage(copy.langue)}>{c.languages[copy.langue]}</button>)}</div>
              <canvas ref={canvas} role="img" aria-label={job.copies.find(x => x.langue === language)?.accroche} className="mx-auto block h-auto w-full max-w-lg rounded-xl"/>
              {job.settings.format === "4:5" && <p className="mt-3 text-xs text-mist">{c.crop}</p>}
              <fieldset disabled={busy || !rendered} className="mt-6 space-y-3"><legend className="font-bold">{c.review}</legend><p className="text-sm text-mist">{c.reviewHelp}</p>
                {REVIEW_CHECKS.map(key => <label key={key} className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 shrink-0" checked={checks.includes(key)} onChange={e => setChecks(v => e.target.checked ? [...v, key] : v.filter(k => k !== key))}/><span>{c.checks[key]}</span></label>)}
                <label className="block text-sm">{c.note}<textarea className={control} maxLength={800} value={note} onChange={e => setNote(e.target.value)}/></label>
                <div className="flex flex-wrap gap-2"><button className={button} disabled={checks.length !== REVIEW_CHECKS.length} onClick={() => review("accepted")}>{c.accept}</button><button className={secondary} onClick={() => review("rejected")}>{c.reject}</button></div>
              </fieldset>
              {job.decision && <p role="status" className="mt-4 text-sm font-semibold">{job.decision === "accepted" ? c.accepted : c.rejected}</p>}
              <button className={button + " mt-4 w-full"} disabled={busy || !rendered || job.decision !== "accepted"} onClick={download}>{c.export} · {c.languages[language]}</button>
            </>}
          </> : <div className="mt-5 flex min-h-80 items-center justify-center rounded-xl border border-dashed border-line bg-grain p-8 text-center text-mist">{c.placeholder}</div>}
        </section>
      </div>
      <section className="rounded-2xl border border-line bg-white p-5"><h2 className="font-display text-xl font-bold">{c.history}</h2>
        {!listing.jobs.length ? <p className="mt-3 text-sm text-mist">{c.noHistory}</p> : <ul className="mt-4 divide-y divide-line">{listing.jobs.map(j => <li key={j.id}><button className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left text-sm" disabled={busy} onClick={() => selectJob(j)}><span className="font-semibold">{j.product.title}</span><span>{c.status[j.status as keyof typeof c.status] ?? j.status} · {new Date(j.created_at).toLocaleDateString("fr-HT")}</span></button></li>)}</ul>}
      </section>
    </>}
  </div>;
}
