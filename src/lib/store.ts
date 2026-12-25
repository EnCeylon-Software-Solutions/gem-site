import { useSyncExternalStore } from "react";
import { gems as seedGems, sampleOrders, type Gem, type Order } from "@/lib/gems";
import { CONTACT } from "@/lib/site";

/**
 * Demo store shared by every React island on the site.
 * In production these values come from the Spring Boot API; here they live in localStorage.
 */
export const CURRENCIES = ["USD", "SGD", "GBP", "CAD"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Display details for each currency. Symbols are distinct so S$, C$ and US$ are never confused. */
export const CURRENCY_INFO: Record<Currency, { name: string; symbol: string }> = {
  USD: { name: "US dollar", symbol: "US$" },
  SGD: { name: "Singapore dollar", symbol: "S$" },
  GBP: { name: "British pound", symbol: "£" },
  CAD: { name: "Canadian dollar", symbol: "C$" },
};

/** Units of each currency per 1 USD. */
export type Rates = Record<Exclude<Currency, "USD">, number>;

/** Details entered on /checkout, used by /payment to place the order. */
export type CheckoutDetails = {
  name: string;
  email: string;
  phone: string;
  delivery: "courier" | "pickup";
  address: string;
  city: string;
  postcode: string;
  country: string;
};

/** Store settings, edited on /admin/settings. */
export type StoreSettings = {
  storeName: string;
  email: string;
  whatsapp: string;
  showroom: string;
  courier: boolean;
  pickup: boolean;
  idleMinutes: number;
};

export const defaultSettings: StoreSettings = {
  storeName: "Nuwan Gems",
  email: CONTACT.email,
  whatsapp: CONTACT.whatsapp,
  showroom: CONTACT.showroom,
  courier: true,
  pickup: true,
  idleMinutes: 15,
};

type State = {
  currency: Currency;
  /** Exchange rates per 1 USD — set by the owner in the admin dashboard. */
  rates: Rates;
  cart: string[];
  inventory: Gem[];
  orders: Order[];
  user: { name: string; email: string } | null;
  checkout: CheckoutDetails | null;
  settings: StoreSettings;
  /** Admin notification ids the owner has already read. */
  readNotifications: string[];
};

const KEY = "gem-demo-v3";

const defaults: State = {
  currency: "USD",
  rates: { SGD: 1.35, GBP: 0.79, CAD: 1.37 },
  cart: [],
  inventory: seedGems,
  orders: sampleOrders,
  user: null,
  checkout: null,
  settings: defaultSettings,
  readNotifications: [],
};

let state: State = defaults;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state = {
        ...defaults,
        ...saved,
        // Saved data may predate the current currency list.
        currency: CURRENCIES.includes(saved.currency) ? saved.currency : defaults.currency,
        rates: { ...defaults.rates, ...saved.rates },
      };
    }
  } catch {
    state = defaults;
  }
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setState(update: Partial<State> | ((s: State) => Partial<State>)) {
  load();
  const patch = typeof update === "function" ? update(state) : update;
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or disabled — keep in memory */
  }
  listeners.forEach((l) => l());
}

export function resetDemo() {
  localStorage.removeItem(KEY);
  state = defaults;
  listeners.forEach((l) => l());
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return select(state);
    },
    () => select(defaults),
  );
}

/** Converts a USD amount into the given currency. */
export function convert(usd: number, currency: Currency, rates: Rates) {
  return currency === "USD" ? usd : usd * rates[currency];
}

export function formatPrice(usd: number, currency: Currency, rates: Rates) {
  return `${CURRENCY_INFO[currency].symbol}${Math.round(convert(usd, currency, rates)).toLocaleString("en-US")}`;
}

/** Hook returning a formatter bound to the customer's chosen currency. */
export function usePrice() {
  const currency = useStore((s) => s.currency);
  const rates = useStore((s) => s.rates);
  return (usd: number) => formatPrice(usd, currency, rates);
}

export const addToCart = (slug: string) =>
  setState((s) => ({ cart: s.cart.includes(slug) ? s.cart : [...s.cart, slug] }));

export const removeFromCart = (slug: string) => setState((s) => ({ cart: s.cart.filter((c) => c !== slug) }));
