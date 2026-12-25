import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { LockIcon, MailIcon, MessageSquareTextIcon, PhoneIcon, SendIcon, TagIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const TOPICS = ["Buying a listed gem", "Custom sourcing request", "Certificate question", "Shipping & delivery", "Something else"];

function IconField({ id, label, icon, hint, children }: { id: string; label: string; icon: ReactNode; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label} {hint && <span className="font-normal text-muted-foreground">{hint}</span>}
      </Label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">{icon}</span>
        {children}
      </div>
    </div>
  );
}

export function ContactForm() {
  const [topic, setTopic] = useState(TOPICS[0]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setTopic(TOPICS[0]);
    toast.success("Thanks, we'll reply within one working day.");
  };

  return (
    <form onSubmit={submit}>
      <Card className="shadow-sm">
        <CardHeader className="border-b">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquareTextIcon className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <CardTitle className="text-lg">Send an enquiry</CardTitle>
              <CardDescription>Looking for a specific gem, size or budget? Tell us and we'll source it.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <IconField id="c-name" label="Name" icon={<UserIcon />}>
            <Input id="c-name" name="name" required autoComplete="name" className="h-11 pl-9" />
          </IconField>
          <IconField id="c-email" label="Email" icon={<MailIcon />}>
            <Input id="c-email" name="email" type="email" required autoComplete="email" className="h-11 pl-9" />
          </IconField>
          <IconField id="c-phone" label="Phone / WhatsApp" hint="(optional)" icon={<PhoneIcon />}>
            <Input id="c-phone" name="phone" type="tel" autoComplete="tel" placeholder="+65 8123 4567" className="h-11 pl-9" />
          </IconField>
          <div className="flex flex-col gap-2">
            <Label htmlFor="c-topic">Topic</Label>
            <Select value={topic} onValueChange={(v) => setTopic(v as string)}>
              <SelectTrigger id="c-topic" className="h-11 w-full data-[size=default]:h-11">
                <span className="flex items-center gap-2">
                  <TagIcon className="text-muted-foreground" />
                  <SelectValue />
                </span>
              </SelectTrigger>
              <SelectContent>
                {TOPICS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="c-message">Message</Label>
            <Textarea id="c-message" name="message" rows={6} required placeholder="e.g. Unheated blue sapphire, 2–3 ct, oval, for an engagement ring" />
          </div>
        </CardContent>
        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <LockIcon className="size-3.5" /> We reply within one working day. Your details are never shared.
          </p>
          <Button type="submit" size="lg" className="h-11 px-5">
            Send enquiry <SendIcon />
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
