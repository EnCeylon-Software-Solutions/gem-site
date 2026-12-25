import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    q: "Can I see a gem on video before I buy?",
    a: "Yes. Message us on WhatsApp and we'll send extra photos or a daylight video of any gem in the collection.",
  },
  {
    q: "How do I check a gem's certificate?",
    a: "Every listing shows the lab report number. You can verify it directly on the lab's website: GIA, GRS, NGJA, AGL or Gübelin.",
  },
  {
    q: "Which currencies can I pay in?",
    a: "You can browse and pay in USD, SGD, GBP or CAD. We accept Visa and Mastercard through our secure checkout.",
  },
  {
    q: "How is my gem shipped?",
    a: "Every parcel is fully insured and tracked, with delivery to over 100 countries including Singapore, the United Kingdom and Canada.",
  },
  {
    q: "Can you find a gem that isn't listed?",
    a: "Yes. Tell us the gem type, size and budget in the enquiry form and we'll source it from our suppliers in Madagascar.",
  },
];

export function ContactFaq() {
  return (
    <Accordion defaultValue={["0"]} className="rounded-xl bg-card px-5 ring-1 ring-foreground/10">
      {faqs.map((f, i) => (
        <AccordionItem key={f.q} value={String(i)}>
          <AccordionTrigger className="py-4 text-base">{f.q}</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
