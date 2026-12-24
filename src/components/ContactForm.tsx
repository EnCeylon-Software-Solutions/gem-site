import type { FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    toast.success("Thanks, we'll reply within one working day.");
  };
  return (
    <form onSubmit={submit}>
      <Card>
        <CardHeader>
          <CardTitle>Send an enquiry</CardTitle>
          <CardDescription>Looking for a specific gem, size or budget? Tell us and we'll source it.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="c-name">Name</Label>
            <Input id="c-name" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="c-email">Email</Label>
            <Input id="c-email" type="email" required />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="c-message">Message</Label>
            <Textarea id="c-message" rows={5} required placeholder="e.g. Unheated blue sapphire, 2–3 ct, oval, for an engagement ring" />
          </div>
        </CardContent>
        <CardFooter className="border-t pt-4 pb-4">
          <Button type="submit">Send enquiry</Button>
        </CardFooter>
      </Card>
    </form>
  );
}
