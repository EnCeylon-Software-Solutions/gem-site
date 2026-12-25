import { useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Stripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { InfoIcon, LoaderCircleIcon, LockIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { Currency } from "@/lib/store";

/**
 * Stripe publishable key. Set PUBLIC_STRIPE_PUBLISHABLE_KEY in .env to use your own account.
 * Falls back to the public test key from Stripe's documentation, so the demo form loads out of the box.
 */
const publishableKey = import.meta.env.PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_TYooMQauvdEDq54NiTphI7jx";
/** Stripe.js is only downloaded when the payment window first opens, not on every page load. */
let stripePromise: Promise<Stripe | null> | null = null;
const getStripe = () => (stripePromise ??= loadStripe(publishableKey));

/** Matches Stripe's iframe fields to the site's look (Stripe's appearance API, not CSS). */
const appearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#2547d0",
    colorText: "#0f172a",
    colorDanger: "#dc2626",
    fontFamily: "Inter Variable, Inter, system-ui, sans-serif",
    borderRadius: "10px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { padding: "12px", boxShadow: "none" },
    ".Input:focus": { boxShadow: "0 0 0 3px rgba(37, 71, 208, 0.2)" },
    ".Label": { fontWeight: "500" },
  },
};

function CardForm({ payLabel, cancelLabel, onCancel, onSuccess }: { payLabel: string; cancelLabel: string; onCancel: () => void; onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!stripe || !elements) return;
    setBusy(true);
    setError(null);
    // Validates the card details inside Stripe's secure fields.
    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message ?? "Please check your card details.");
      setBusy(false);
      return;
    }
    // Live site: the Spring Boot server creates a PaymentIntent and returns its client secret, then
    //   await stripe.confirmPayment({ elements, clientSecret, confirmParams: { return_url } })
    // and a Stripe webhook marks the order paid. This demo stops before charging the card.
    onSuccess();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="min-h-40">
        <PaymentElement options={{ layout: "tabs", wallets: { applePay: "never", googlePay: "never", link: "never" } }} onReady={() => setReady(true)} />
        {!ready && (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <LoaderCircleIcon className="size-4 animate-spin" /> Loading secure card form…
          </p>
        )}
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <p className="flex items-start gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
        <InfoIcon className="mt-0.5 size-3.5 shrink-0" />
        Demo: use test card 4242 4242 4242 4242, any future date and any CVC. No card is charged.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" className="h-11" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button type="submit" size="lg" className="h-11 px-6 shadow-lg shadow-primary/25" disabled={!stripe || !ready || busy}>
          {busy ? <LoaderCircleIcon className="animate-spin" /> : <LockIcon />} {payLabel}
        </Button>
      </div>
    </form>
  );
}

/** Stripe card entry (Payment Element). Card data stays in Stripe's iframes and never reaches our code. */
export function StripeCardForm({
  amount,
  currency,
  payLabel,
  cancelLabel = "Cancel",
  onCancel,
  onSuccess,
}: {
  /** Amount in the currency's main unit, e.g. 3200 for $3,200. */
  amount: number;
  currency: Currency;
  payLabel: string;
  cancelLabel?: string;
  onCancel: () => void;
  onSuccess: () => void;
}) {
  return (
    <Elements
      stripe={getStripe()}
      options={{
        mode: "payment",
        amount: Math.round(amount * 100),
        currency: currency.toLowerCase(),
        allowedPaymentMethodTypes: ["card"],
        appearance,
      }}
    >
      <CardForm payLabel={payLabel} cancelLabel={cancelLabel} onCancel={onCancel} onSuccess={onSuccess} />
    </Elements>
  );
}
