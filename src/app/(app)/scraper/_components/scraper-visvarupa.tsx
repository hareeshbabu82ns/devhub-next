/**
 * Viśvarūpa packs (Scraper → Viśvarūpa packs)
 *
 * Every Tradition Pack in the data files is listed with what it holds. Pick
 * one, choose what to bring in (stages, kinds, predicates, confidence), look
 * at the plan (a dry run that reads only files), then import it by hand.
 * Graph data is CC BY 4.0 (Viśvarūpa); texts keep their own licences.
 * See docs/visvarupa-integration.md.
 */

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { EyeIcon, Loader2Icon, PlayIcon, Telescope, Trash2Icon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ENTITY_TYPES_DDLB } from "@/lib/constants";
import CanonDataPanel from "@/components/features/canon/CanonDataPanel";
import EntitySearchDlgTrigger from "@/app/(app)/entities/_components/EntitySearchDlgTrigger";
import { FAMILY_LABEL, VV_KIND_LABEL, predInfo, type PredFamily } from "@/lib/visvarupa/ontology";
import type { ImportOptions, ImportPlan } from "@/lib/visvarupa/plan";
import {
  getVisvarupaOverview,
  planVisvarupaImport,
  removeVisvarupaGraph,
  runVisvarupaImport,
  type VvOverview,
} from "@/app/actions/visvarupa-actions";

const fmt = (n: number | undefined) => (n ?? 0).toLocaleString("en-US");

type Pack = VvOverview["packs"][number];

export function ScraperVisvarupa() {
  const qc = useQueryClient();
  const overview = useQuery({
    queryKey: ["visvarupa-overview"],
    queryFn: async () => {
      const r = await getVisvarupaOverview();
      if (r.status === "error") throw new Error(r.error);
      return r.data;
    },
    staleTime: 60_000,
  });
  const [slug, setSlug] = useState<string | null>(null);
  const pack = overview.data?.packs.find((p) => p.slug === slug) ?? overview.data?.packs[0] ?? null;

  const reload = () => qc.invalidateQueries({ queryKey: ["visvarupa-overview"] });

  if (overview.isLoading) return <Skeleton className="h-96 w-full" />;
  if (overview.error) {
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon className="size-4" />
        <AlertTitle>Could not read the packs</AlertTitle>
        <AlertDescription>{String(overview.error.message)}</AlertDescription>
      </Alert>
    );
  }
  const data = overview.data!;
  if (!data.available) {
    return (
      <div className="mx-auto w-full max-w-xl rounded-md border p-8 text-center">
        <h2 className="mb-3 text-2xl">Viśvarūpa Tradition Packs</h2>
        <CanonDataPanel state={data.files} isAdmin={data.isAdmin} onChanged={reload} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-2xl font-semibold">Viśvarūpa Tradition Packs</h2>
          <p className="text-sm text-muted-foreground">
            Pick a pack, choose what to bring in, check the plan, then import it. Nothing is written until you press Import.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Button asChild size="sm" variant="outline">
            <Link href="/universe/canon">
              <Telescope className="mr-1 size-4" /> Open the Canon
            </Link>
          </Button>
        </div>
      </div>
      {data.isAdmin && <CanonDataPanel state={data.files} isAdmin onChanged={reload} />}
      {data.dbError && (
        <Alert>
          <TriangleAlertIcon className="size-4" />
          <AlertTitle>Database not reachable</AlertTitle>
          <AlertDescription>
            Planning works from files; import state is unknown and importing will fail until the database is back
            (run <code>pnpm db:push</code> once for the new collections). {data.dbError}
          </AlertDescription>
        </Alert>
      )}
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="flex flex-col gap-1">
          {data.packs.map((p) => (
            <button
              key={p.slug}
              onClick={() => setSlug(p.slug)}
              className={cn(
                "rounded-md border px-3 py-2 text-left transition-colors hover:bg-muted",
                pack?.slug === p.slug && "border-primary bg-muted",
              )}
            >
              <div className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.accent ?? "#c9a45c" }} />
                <span className="font-medium">{p.title}</span>
                <span className="ml-auto font-shobhika text-xs text-muted-foreground">{p.titleSa}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-muted-foreground">
                <span>{fmt(p.nodes)} nodes</span>·<span>{fmt(p.edges)} edges</span>
                {p.corpora.some((c) => c.sahityaWork) ? <Badge variant="secondary" className="h-4 px-1 text-[10px]">in Sahitya</Badge> : null}
                {p.state?.importedAt ? (
                  <Badge className="h-4 px-1 text-[10px]">imported {formatDistanceToNow(new Date(p.state.importedAt))} ago</Badge>
                ) : null}
              </div>
            </button>
          ))}
          <p className="mt-2 px-1 text-[11px] leading-snug text-muted-foreground">
            Graph data © Viśvarūpa contributors, CC BY 4.0. Source texts keep their own licences (shown per pack).
          </p>
        </div>
        {pack && <PackPanel key={pack.slug} pack={pack} isAdmin={data.isAdmin} onDone={reload} />}
      </div>
    </div>
  );
}

function PackPanel({ pack, isAdmin, onDone }: { pack: Pack; isAdmin: boolean; onDone: () => void }) {
  const [opts, setOpts] = useState<ImportOptions>(pack.defaults);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [busy, setBusy] = useState<"plan" | "import" | "remove" | null>(null);
  const [confirm, setConfirm] = useState<"import" | "remove" | null>(null);
  const [pickParent, setPickParent] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const families = useMemo(() => {
    const out = new Map<PredFamily, [string, number][]>();
    for (const [p, n] of Object.entries(pack.preds).sort((a, b) => b[1] - a[1])) {
      const f = predInfo(p).family;
      if (!out.has(f)) out.set(f, []);
      out.get(f)!.push([p, n]);
    }
    return [...out];
  }, [pack.preds]);

  const change = (patch: Partial<ImportOptions>) => {
    setOpts((o) => ({ ...o, ...patch }));
    setPlan(null);
  };
  const toggle = (list: string[] | undefined, item: string, on: boolean) =>
    on ? [...new Set([...(list ?? []), item])] : (list ?? []).filter((x) => x !== item);

  const doPlan = async () => {
    setBusy("plan");
    const r = await planVisvarupaImport(opts);
    setBusy(null);
    if (r.status === "error") toast.error(r.error);
    else setPlan(r.data);
  };
  const doImport = async () => {
    setBusy("import");
    const r = await runVisvarupaImport(opts);
    setBusy(null);
    if (r.status === "error") {
      toast.error(r.error);
      return;
    }
    const d = r.data;
    const msg = [
      ...d.text.map((t) => `text ${t.corpus}: ${t.created} new, ${t.updated} updated`),
      `concepts: ${d.concepts.created} new, ${d.concepts.updated} merged`,
      `mentions: ${fmt(d.mentions.written)} on ${fmt(d.mentions.verses)} verses (${fmt(d.mentions.unmatched)} without a verse)`,
      `relations: ${fmt(d.relations.written)} (${fmt(d.relations.unmatched)} without a verse)`,
      `${(d.ms / 1000).toFixed(1)}s`,
    ].join(" · ");
    setResult(msg);
    toast.success(`${pack.title} imported`);
    onDone();
  };
  const doRemove = async () => {
    setBusy("remove");
    const r = await removeVisvarupaGraph(pack.slug);
    setBusy(null);
    if (r.status === "error") toast.error(r.error);
    else {
      setResult(`removed ${r.data.relations} relations, mentions on ${r.data.verses} verses, ${r.data.concepts} concept sources`);
      onDone();
    }
  };

  const textCorpora = pack.corpora.filter((c) => !c.sahityaWork && c.verses > 0);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="rounded-lg border p-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <h3 className="text-xl font-semibold">{pack.title}</h3>
          <span className="font-shobhika text-lg text-muted-foreground">{pack.titleSa}</span>
          <Link className="ml-auto text-sm text-primary underline-offset-2 hover:underline" href={`/universe/canon/${pack.slug}`}>
            Browse in the Canon →
          </Link>
        </div>
        {pack.thesis && <p className="mt-1 italic text-muted-foreground">{pack.thesis}</p>}
        <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Texts</div>
            {pack.corpora.map((c) => (
              <div key={c.id}>
                <span className="font-mono text-xs">{c.id}</span> {c.title}: {fmt(c.verses)} verses
                {c.sahityaWork ? <span className="text-muted-foreground"> · already in Sahitya as {c.sahityaWork}</span> : null}
              </div>
            ))}
            <div className="mt-1 text-xs text-muted-foreground">
              English: {[...pack.english, ...pack.gloss].join(", ") || "none"} · segments {fmt(pack.extras.segments)} · karma chains{" "}
              {fmt(pack.extras.karmaChains)} · paths {fmt(pack.extras.paths)} · aliases {fmt(pack.extras.aliases)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Licences</div>
            <div>Graph: {pack.licence.graph ?? "CC-BY-4.0"} · Text: {pack.licence.text ?? "see sources"}</div>
            <ul className="mt-1 max-h-24 overflow-auto text-xs text-muted-foreground">
              {pack.sources.map((s) => (
                <li key={s.id}>
                  {s.url ? <a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title} — {s.licence}
                  {s.redistribute === false ? " (not redistributable: cited by locus only)" : ""}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <div className="mb-3 text-sm font-medium">What to bring in</div>
        <div className="flex flex-wrap gap-6">
          {(["text", "concepts", "mentions", "relations"] as const).map((s) => (
            <label key={s} className="flex items-center gap-2 text-sm">
              <Switch
                checked={opts.stages[s]}
                disabled={s === "text" && textCorpora.length === 0}
                onCheckedChange={(v) => change({ stages: { ...opts.stages, [s]: v } })}
              />
              {
                {
                  text: "Verse text → Entities",
                  concepts: "Nodes → concepts",
                  mentions: "Verse links → mentions",
                  relations: "Relations",
                }[s]
              }
            </label>
          ))}
        </div>

        {opts.stages.text && textCorpora.length > 0 && (
          <div className="mt-4 grid gap-3 rounded-md bg-muted/40 p-3 md:grid-cols-4">
            <div className="md:col-span-4 flex flex-wrap gap-4 text-sm">
              {textCorpora.map((c) => (
                <label key={c.id} className="flex items-center gap-2">
                  <Checkbox
                    checked={opts.textCorpora?.includes(c.id) ?? false}
                    onCheckedChange={(v) => change({ textCorpora: toggle(opts.textCorpora, c.id, !!v) })}
                  />
                  {c.title} <span className="text-muted-foreground">({fmt(c.verses)} verses)</span>
                </label>
              ))}
            </div>
            {(["root", "section", "verse"] as const).map((k) => (
              <div key={k} className="flex flex-col gap-1">
                <Label className="text-xs capitalize">{k} type</Label>
                <Select value={opts.textTypes?.[k] ?? ""} onValueChange={(v) => change({ textTypes: { ...opts.textTypes, [k]: v } })}>
                  <SelectTrigger className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ENTITY_TYPES_DDLB.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Parent</Label>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="h-8" onClick={() => setPickParent(true)}>
                  {opts.textParentId ? opts.textParentId.slice(-6) : "Top level"}
                </Button>
                {opts.textParentId && (
                  <Button size="sm" variant="ghost" className="h-8" onClick={() => change({ textParentId: null })}>
                    clear
                  </Button>
                )}
              </div>
              <EntitySearchDlgTrigger
                open={pickParent}
                onOpenChange={setPickParent}
                forTypes={[]}
                onClick={(entity) => {
                  change({ textParentId: entity.id });
                  setPickParent(false);
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Kinds</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {Object.entries(pack.kinds)
              .sort((a, b) => b[1] - a[1])
              .map(([k, n]) => (
                <label key={k} className="flex items-center gap-1.5">
                  <Checkbox checked={opts.kinds?.includes(k) ?? false} onCheckedChange={(v) => change({ kinds: toggle(opts.kinds, k, !!v) })} />
                  {VV_KIND_LABEL[k] ?? k} <span className="text-muted-foreground">{fmt(n)}</span>
                </label>
              ))}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Relations by family</div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {families.map(([fam, preds]) => {
              const all = preds.every(([p]) => opts.preds?.includes(p));
              return (
                <div key={fam} className="rounded-md border p-2">
                  <label className="flex items-center gap-1.5 text-sm font-medium">
                    <Checkbox
                      checked={all}
                      onCheckedChange={(v) =>
                        change({
                          preds: v
                            ? [...new Set([...(opts.preds ?? []), ...preds.map(([p]) => p)])]
                            : (opts.preds ?? []).filter((p) => !preds.some(([q]) => q === p)),
                        })
                      }
                    />
                    {FAMILY_LABEL[fam]}
                  </label>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 pl-5 text-xs">
                    {preds.map(([p, n]) => (
                      <label key={p} className="flex items-center gap-1" title={p}>
                        <Checkbox
                          className="size-3.5"
                          checked={opts.preds?.includes(p) ?? false}
                          onCheckedChange={(v) => change({ preds: toggle(opts.preds, p, !!v) })}
                        />
                        {predInfo(p).label} <span className="text-muted-foreground">{fmt(n)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-6">
          <div className="flex w-64 flex-col gap-1">
            <Label className="text-xs">Minimum confidence: {(opts.minConf ?? 0).toFixed(2)}</Label>
            <Slider min={0} max={1} step={0.05} value={[opts.minConf ?? 0]} onValueChange={([v]) => change({ minConf: v })} />
          </div>
          <div className="flex items-center gap-3 text-sm">
            {(["approved", "review", "auto"] as const).map((s) => (
              <label key={s} className="flex items-center gap-1.5">
                <Checkbox
                  checked={!opts.statuses?.length || opts.statuses.includes(s)}
                  onCheckedChange={(v) => {
                    const current = opts.statuses?.length ? opts.statuses : (["approved", "review", "auto"] as const).slice();
                    change({ statuses: v ? [...new Set([...current, s])] : current.filter((x) => x !== s) });
                  }}
                />
                {s}
              </label>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" onClick={doPlan} disabled={!!busy}>
              {busy === "plan" ? <Loader2Icon className="mr-1 size-4 animate-spin" /> : <EyeIcon className="mr-1 size-4" />}
              Plan (dry run)
            </Button>
            <Button onClick={() => setConfirm("import")} disabled={!!busy || !isAdmin || !plan} title={!plan ? "Plan first" : undefined}>
              {busy === "import" ? <Loader2Icon className="mr-1 size-4 animate-spin" /> : <PlayIcon className="mr-1 size-4" />}
              Import
            </Button>
            {pack.state?.importedAt && (
              <Button variant="ghost" onClick={() => setConfirm("remove")} disabled={!!busy || !isAdmin}>
                <Trash2Icon className="mr-1 size-4" /> Remove graph
              </Button>
            )}
          </div>
        </div>
        {!isAdmin && <p className="mt-2 text-xs text-muted-foreground">Planning is open to everyone; importing needs an administrator.</p>}
      </div>

      {result && (
        <Alert>
          <AlertTitle>Done</AlertTitle>
          <AlertDescription>{result}</AlertDescription>
        </Alert>
      )}
      {pack.state?.lastError && (
        <Alert variant="destructive">
          <TriangleAlertIcon className="size-4" />
          <AlertTitle>Last import failed</AlertTitle>
          <AlertDescription>{pack.state.lastError}</AlertDescription>
        </Alert>
      )}
      {plan && <PlanView plan={plan} />}

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm === "import" ? `Import ${pack.title}?` : `Remove ${pack.title}'s graph?`}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "import" && plan
                ? `Writes ${fmt(plan.concepts)} concepts, ${fmt(plan.mentions)} mentions and ${fmt(plan.relations)} relations${
                    plan.text.some((t) => t.build) ? `, and builds ${plan.text.filter((t) => t.build).map((t) => t.title).join(", ")} as entities` : ""
                  }. Re-importing later replaces only what this pack wrote.`
                : "Deletes this pack's relations and mentions and its claim on concepts. Entities built from its text stay."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const c = confirm;
                setConfirm(null);
                if (c === "import") void doImport();
                else void doRemove();
              }}
            >
              {confirm === "import" ? "Import" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PlanView({ plan }: { plan: ImportPlan }) {
  return (
    <div className="rounded-lg border p-4 text-sm">
      <div className="mb-2 flex flex-wrap gap-4">
        <Stat label="concepts" n={plan.concepts} />
        <Stat label="mentions" n={plan.mentions} />
        <Stat label="relations" n={plan.relations} />
        {plan.text
          .filter((t) => t.build)
          .map((t) => (
            <Stat key={t.corpus} label={`verses of ${t.corpus}`} n={t.verses} />
          ))}
      </div>
      <div className="text-xs text-muted-foreground">
        Left out:{" "}
        {Object.entries(plan.skipped)
          .filter(([, n]) => n)
          .map(([k, n]) => `${k} ${fmt(n)}`)
          .join(" · ") || "nothing"}
        {plan.skipped.verseVerse ? " (verse-to-verse links are shown in the Canon, not stored)" : ""}
      </div>
      <table className="mt-3 w-full text-xs">
        <thead className="text-left text-muted-foreground">
          <tr>
            <th className="py-1">Verses cited</th>
            <th>reach the library via</th>
            <th className="text-right">resolved</th>
            <th className="text-right">unmatched</th>
            <th className="pl-3">e.g.</th>
          </tr>
        </thead>
        <tbody>
          {plan.loci.map((l) => (
            <tr key={l.corpus} className="border-t">
              <td className="py-1 font-mono">{l.corpus}</td>
              <td>
                {l.route === "sahitya" ? `Sanskrit Sahitya (${l.work})` : l.route === "text" ? "entities built from the pack" : "nothing (not imported)"}
                {Object.keys(l.methods).length ? (
                  <span className="text-muted-foreground"> · {Object.entries(l.methods).map(([k, n]) => `${k} ${fmt(n)}`).join(", ")}</span>
                ) : null}
              </td>
              <td className="text-right">{fmt(l.resolved)}</td>
              <td className={cn("text-right", l.unmatched && "text-amber-600")}>{fmt(l.unmatched)}</td>
              <td className="pl-3 font-mono text-muted-foreground">{l.sampleUnmatched.slice(0, 3).join(" ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {plan.alignment.map((a) => (
        <p key={a.corpus} className={cn("mt-2 text-xs", a.ok ? "text-muted-foreground" : "text-amber-600")}>
          Numbering check {a.corpus} ↔ {a.work}
          {a.via ? ` (via ${a.via})` : ""}: {a.method} {a.matched}/{a.checked} ({Math.round(a.rate * 100)}%).{" "}
          {a.ok ? "Matches." : "Does not match as a whole: only verses confirmed one by one attach."}
          {a.error ? ` ${a.error}` : ""}
        </p>
      ))}
      {plan.renamed.length > 0 && (
        <p className="mt-2 text-xs text-muted-foreground">
          {plan.renamed.length} nodes share a name with another node and get their own key, e.g.{" "}
          {plan.renamed
            .slice(0, 3)
            .map((r) => `${r.id} → ${r.key}`)
            .join(", ")}
        </p>
      )}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Sample concepts</div>
          {plan.sampleConcepts.map((c) => (
            <div key={c.key} className="truncate">
              <span className="font-mono text-xs text-muted-foreground">{c.key}</span> {c.label}
              {c.original ? <span className="font-shobhika"> · {c.original}</span> : null}
              <span className="text-muted-foreground"> ({c.class})</span>
            </div>
          ))}
        </div>
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Sample relations</div>
          {plan.sampleRelations.map((r, i) => (
            <div key={i} className="truncate" title={r.why ?? undefined}>
              {r.from.split(":")[1]} <span className="text-primary">{r.label}</span> {r.to.split(":")[1]}
              <span className="font-mono text-xs text-muted-foreground"> {r.prov[0]?.locus}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, n }: { label: string; n: number }) {
  return (
    <div>
      <div className="text-2xl font-semibold tabular-nums">{fmt(n)}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
