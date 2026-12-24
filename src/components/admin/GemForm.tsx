import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COLOURS, CUTS, GEM_TYPES, ORIGINS, type Certificate, type Gem } from "@/lib/gems";

const LABS: Certificate["lab"][] = ["GIA", "NGJA", "GRS", "AGL", "Gübelin"];

const toneByColour: Record<string, string> = {
  Blue: "from-sky-300 via-blue-600 to-indigo-950",
  Pink: "from-pink-200 via-pink-500 to-fuchsia-800",
  Padparadscha: "from-rose-200 via-orange-400 to-pink-600",
  Yellow: "from-yellow-100 via-amber-300 to-yellow-600",
  Red: "from-rose-300 via-red-600 to-rose-950",
  Green: "from-lime-200 via-emerald-600 to-green-950",
  Purple: "from-violet-200 via-purple-500 to-purple-900",
  "Colour change": "from-emerald-300 via-teal-700 to-fuchsia-900",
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

function Pick({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v as string)}>
        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export function GemForm({ gem, trigger, onSave }: { gem?: Gem; trigger: ReactNode; onSave: (g: Gem) => void }) {
  const [open, setOpen] = useState(false);
  const [g, setG] = useState<Gem>(gem ?? blank);
  const set = (p: Partial<Gem>) => setG((prev) => ({ ...prev, ...p }));
  const setCert = (p: Partial<Certificate>) => setG((prev) => ({ ...prev, certificate: { ...prev.certificate, ...p } }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const slug = gem?.slug ?? `${g.name}-${g.carat}ct`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    onSave({ ...g, slug, tone: toneByColour[g.colour] ?? g.tone });
    setOpen(false);
    if (!gem) setG(blank);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setG(gem ?? blank); }}>
      <DialogTrigger render={trigger as React.ReactElement} />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{gem ? `Edit ${gem.name}` : "Add a gem"}</DialogTitle>
            <DialogDescription>Specifications appear on the gem's page and in Google results.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="g-name">Name</Label>
              <Input id="g-name" required value={g.name} placeholder="Ceylon Blue Sapphire" onChange={(e) => set({ name: e.target.value })} />
            </div>
            <Pick label="Gem type" value={g.type} options={GEM_TYPES} onChange={(type) => set({ type })} />
            <Pick label="Cut" value={g.cut} options={CUTS} onChange={(cut) => set({ cut })} />
            <Pick label="Colour" value={g.colour} options={COLOURS} onChange={(colour) => set({ colour })} />
            <Pick label="Origin" value={g.origin} options={ORIGINS} onChange={(origin) => set({ origin })} />
            <Pick label="Treatment" value={g.treatment} options={["Heated", "Unheated"]} onChange={(t) => set({ treatment: t as Gem["treatment"] })} />
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-carat">Carat</Label>
              <Input id="g-carat" type="number" step="0.01" min="0.01" required value={g.carat} onChange={(e) => set({ carat: Number(e.target.value) })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-price">Price (USD)</Label>
              <Input id="g-price" type="number" min="1" required value={g.priceUsd} onChange={(e) => set({ priceUsd: Number(e.target.value) })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-dim">Dimensions</Label>
              <Input id="g-dim" placeholder="9.1 × 7.2 × 4.8 mm" value={g.dimensions} onChange={(e) => set({ dimensions: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-clarity">Clarity</Label>
              <Input id="g-clarity" value={g.clarity} onChange={(e) => set({ clarity: e.target.value })} />
            </div>
            <Pick label="Certificate lab" value={g.certificate.lab} options={LABS} onChange={(lab) => setCert({ lab: lab as Certificate["lab"] })} />
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-cert">Certificate number</Label>
              <Input id="g-cert" required value={g.certificate.number} onChange={(e) => setCert({ number: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="g-desc">Description</Label>
              <Textarea id="g-desc" rows={3} value={g.description} onChange={(e) => set({ description: e.target.value })} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-photos">Photos</Label>
              <Input id="g-photos" type="file" accept="image/*" multiple />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="g-pdf">Certificate PDF</Label>
              <Input id="g-pdf" type="file" accept="application/pdf" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{gem ? "Save changes" : "Add gem"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
