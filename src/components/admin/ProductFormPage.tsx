import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { FileTextIcon, ImagePlusIcon, SaveIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AdminShell, Panel } from "@/components/admin/AdminShell";
import { EmptyState } from "@/components/EmptyState";
import { GemCard } from "@/components/GemCard";
import { cn } from "@/lib/utils";
import { COLOURS, CUTS, GEM_TYPES, ORIGINS, type Certificate, type Gem, type GemStatus } from "@/lib/gems";
import { formatPrice, setState, useStore } from "@/lib/store";

const LABS: Certificate["lab"][] = ["GIA", "NGJA", "GRS", "AGL", "Gübelin"];
const STATUSES: GemStatus[] = ["available", "reserved", "sold"];

/** Placeholder visual colour per gem colour (real photos replace it on the live site). */
const toneByColour: Record<string, string> = {
  Blue: "from-sky-300 via-blue-600 to-indigo-950",
  Pink: "from-pink-200 via-pink-500 to-fuchsia-800",
  Padparadscha: "from-rose-200 via-orange-400 to-pink-600",
  Yellow: "from-yellow-100 via-amber-300 to-yellow-600",
  Red: "from-rose-300 via-red-600 to-rose-950",
  Green: "from-lime-200 via-emerald-600 to-green-950",
  Purple: "from-violet-200 via-purple-500 to-purple-900",
  Orange: "from-orange-200 via-orange-500 to-amber-900",
  Black: "from-zinc-400 via-neutral-800 to-black",
  "Multi-colour": "from-emerald-300 via-orange-400 to-pink-700",
};

const blank: Gem = {
  slug: "",
  name: "",
  type: "Sapphire",
  carat: 1,
  cut: "Oval",
  colour: "Blue",
  origin: ORIGINS[0],
  treatment: "Heated",
  clarity: "Eye clean",
  dimensions: "",
  priceUsd: 1000,
  status: "available",
  description: "",
  certificate: { lab: "NGJA", number: "", date: new Date().toISOString().slice(0, 10), identification: "", comments: "" },
  tone: toneByColour.Blue,
};

function Field({ id, label, hint, children, className }: { id?: string; label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Pick({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <Select value={value} onValueChange={(v) => onChange(v as string)}>
        <SelectTrigger className="h-10 w-full capitalize data-[size=default]:h-10" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o} className="capitalize">
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

const slugify = (g: Gem) => `${g.name}-${g.carat}ct`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Add a new product (/admin/products/new) or edit one (/admin/products/edit?slug=...). */
export function ProductFormPage({ mode }: { mode: "new" | "edit" }) {
  const inventory = useStore((s) => s.inventory);
  const rates = useStore((s) => s.rates);
  const [g, setG] = useState<Gem>(blank);
  const [slug, setSlug] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(mode === "new");
  const [photos, setPhotos] = useState<{ name: string; url: string }[]>([]);
  const [pdf, setPdf] = useState<string | null>(null);

  const set = (p: Partial<Gem>) => setG((prev) => ({ ...prev, ...p }));
  const setCert = (p: Partial<Certificate>) => setG((prev) => ({ ...prev, certificate: { ...prev.certificate, ...p } }));

  useEffect(() => {
    if (mode !== "edit") return;
    const s = new URLSearchParams(window.location.search).get("slug");
    setSlug(s);
    const found = inventory.find((x) => x.slug === s);
    if (found) {
      setG(found);
      if (found.image) setPhotos([{ name: found.slug, url: found.image }]);
    }
    setLoaded(true);
    // Load once; later inventory edits shouldn't overwrite the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const existing = mode === "edit" ? inventory.find((x) => x.slug === slug) : undefined;
  const preview: Gem = {
    ...g,
    name: g.name || "New gem",
    image: photos[0]?.url,
    tone: toneByColour[g.colour] ?? g.tone,
    slug: g.slug || "preview",
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const savedImage = photos.length === 0 ? undefined : photos[0].url.startsWith("/") ? photos[0].url : g.image;
    if (mode === "edit" && existing) {
      const next = { ...g, image: savedImage, tone: toneByColour[g.colour] ?? g.tone };
      setState((s) => ({ inventory: s.inventory.map((x) => (x.slug === existing.slug ? next : x)) }));
      toast.success(`${g.name} saved`);
    } else {
      let newSlug = slugify(g);
      while (inventory.some((x) => x.slug === newSlug)) newSlug += "-2";
      setState((s) => ({ inventory: [{ ...g, slug: newSlug, image: savedImage, tone: toneByColour[g.colour] ?? g.tone }, ...s.inventory] }));
      toast.success(`${g.name} added to the store`);
    }
    setTimeout(() => (window.location.href = "/admin/products"), 600);
  };

  if (mode === "edit" && loaded && !existing) {
    return (
      <AdminShell active="products" title="Edit product" back={{ href: "/admin/products", label: "Products" }}>
        <EmptyState icon={FileTextIcon} title="Product not found" description="It may have been removed. Go back to the product list to pick another one.">
          <a href="/admin/products" className={cn(buttonVariants({ size: "lg", className: "h-10 px-5" }))}>
            Back to products
          </a>
        </EmptyState>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      active="products"
      title={mode === "new" ? "Add product" : `Edit ${existing?.name ?? "product"}`}
      description={mode === "new" ? "Fill in the details buyers search for. Required fields are marked *." : "Update the listing. Changes show on the storefront straight away."}
      back={{ href: "/admin/products", label: "Products" }}
    >
      <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <Panel title="Basic information" description="Shown as the title and description on the gem's page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="p-name" label="Product name *" className="sm:col-span-2">
                <Input id="p-name" required className="h-10" placeholder="Madagascar Blue Sapphire" value={g.name} onChange={(e) => set({ name: e.target.value })} />
              </Field>
              <Pick label="Gem type *" value={g.type} options={GEM_TYPES} onChange={(type) => set({ type })} />
              <Pick label="Origin *" value={g.origin} options={ORIGINS} onChange={(origin) => set({ origin })} />
              <Field id="p-desc" label="Description" hint="2–3 sentences: colour, character and what makes it special." className="sm:col-span-2">
                <Textarea id="p-desc" rows={4} value={g.description} onChange={(e) => set({ description: e.target.value })} />
              </Field>
            </div>
          </Panel>

          <Panel title="Specifications" description="Used by the shop filters and the specifications table.">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field id="p-carat" label="Weight (carats) *">
                <Input id="p-carat" type="number" step="0.01" min="0.01" required className="h-10" value={g.carat} onChange={(e) => set({ carat: Number(e.target.value) })} />
              </Field>
              <Pick label="Cut *" value={g.cut} options={CUTS} onChange={(cut) => set({ cut })} />
              <Pick label="Colour *" value={g.colour} options={COLOURS} onChange={(colour) => set({ colour })} />
              <Pick label="Treatment *" value={g.treatment} options={["Heated", "Unheated"]} onChange={(t) => set({ treatment: t as Gem["treatment"] })} />
              <Field id="p-clarity" label="Clarity">
                <Input id="p-clarity" className="h-10" value={g.clarity} onChange={(e) => set({ clarity: e.target.value })} />
              </Field>
              <Field id="p-dim" label="Dimensions">
                <Input id="p-dim" className="h-10" placeholder="9.1 × 7.2 × 4.8 mm" value={g.dimensions} onChange={(e) => set({ dimensions: e.target.value })} />
              </Field>
            </div>
          </Panel>

          <Panel title="Lab certificate" description="Shown as text on the gem page and in Google results.">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Pick label="Laboratory *" value={g.certificate.lab} options={LABS} onChange={(lab) => setCert({ lab: lab as Certificate["lab"] })} />
              <Field id="p-cert" label="Report number *">
                <Input id="p-cert" required className="h-10" value={g.certificate.number} onChange={(e) => setCert({ number: e.target.value })} />
              </Field>
              <Field id="p-cert-date" label="Report date">
                <Input id="p-cert-date" type="date" className="h-10" value={g.certificate.date} onChange={(e) => setCert({ date: e.target.value })} />
              </Field>
              <Field id="p-ident" label="Identification" className="lg:col-span-2">
                <Input id="p-ident" className="h-10" placeholder="Natural corundum, blue sapphire" value={g.certificate.identification} onChange={(e) => setCert({ identification: e.target.value })} />
              </Field>
              <Field id="p-comments" label="Lab comments">
                <Input id="p-comments" className="h-10" placeholder="No indications of heating" value={g.certificate.comments} onChange={(e) => setCert({ comments: e.target.value })} />
              </Field>
            </div>
            <label
              htmlFor="p-pdf"
              className="mt-5 flex cursor-pointer items-center gap-4 rounded-xl border border-dashed p-4 transition-colors hover:border-primary hover:bg-primary/5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileTextIcon className="size-5" />
              </span>
              <span className="flex-1 text-sm">
                <span className="block font-medium">{pdf ?? "Upload certificate PDF"}</span>
                <span className="block text-muted-foreground">{pdf ? "Click to replace" : "PDF, shown on the gem page"}</span>
              </span>
              <UploadIcon className="size-4 text-muted-foreground" />
              <input id="p-pdf" type="file" accept="application/pdf" className="sr-only" onChange={(e) => setPdf(e.target.files?.[0]?.name ?? null)} />
            </label>
          </Panel>

          <Panel title="Photos" description="High-resolution photos. Astro converts them to WebP/AVIF automatically on the live site.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photos.map((p, i) => (
                <div key={p.url} className="group relative aspect-square overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
                  <img src={p.url} alt={p.name} className="size-full object-cover" />
                  {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-slate-950/80 px-2 py-0.5 text-[11px] text-white">Main</span>}
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    className="absolute top-2 right-2 opacity-0 transition group-hover:opacity-100"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => setPhotos((ps) => ps.filter((x) => x.url !== p.url))}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              ))}
              <label
                htmlFor="p-photos"
                className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary"
              >
                <ImagePlusIcon className="size-6" />
                Add photos
                <input
                  id="p-photos"
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    setPhotos((ps) => [...ps, ...files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }))]);
                  }}
                />
              </label>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Demo: photos preview here but aren't stored. The live site uploads them to Cloudflare R2.</p>
          </Panel>
        </div>

        <div className="flex flex-col gap-6 xl:sticky xl:top-8">
          <Panel title="Pricing & availability">
            <div className="flex flex-col gap-4">
              <Field id="p-price" label="Price (USD) *" hint={`≈ ${(["SGD", "GBP", "CAD"] as const).map((c) => formatPrice(g.priceUsd || 0, c, rates)).join(" · ")} at today's rates`}>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                  <Input id="p-price" type="number" min="1" required className="h-10 pl-7" value={g.priceUsd} onChange={(e) => set({ priceUsd: Number(e.target.value) })} />
                </div>
              </Field>
              <Pick label="Status" value={g.status} options={STATUSES} onChange={(status) => set({ status: status as GemStatus })} />
            </div>
          </Panel>

          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Live preview</p>
            <div className="pointer-events-none">
              <GemCard gem={preview} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" className="h-11 text-base shadow-lg shadow-primary/25">
              <SaveIcon /> {mode === "new" ? "Add product" : "Save changes"}
            </Button>
            <a href="/admin/products" className={cn(buttonVariants({ variant: "outline", size: "lg", className: "h-11" }))}>
              Cancel
            </a>
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
