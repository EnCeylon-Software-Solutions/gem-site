import { useSyncExternalStore } from "react";
import { gems as seedGems, sampleOrders, type Gem, type Order } from "@/lib/gems";

/**
 * Demo store shared by every React island on the site.
 * In production these values come from the Spring Boot API; here they live in localStorage.
 */
export type Currency = "USD" | "LKR";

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
  email: "hello@example.com",
  whatsapp: "+94 77 000 0000",
  showroom: "Main Street, Ratnapura, Sri Lanka",
  courier: true,
  pickup: true,
  idleMinutes: 15,
};

type State = {
  currency: Currency;
  /** LKR per 1 USD — set by the owner in the admin dashboard. */
  rate: number;
  cart: string[];
  inventory: Gem[];
  orders: Order[];
  user: { name: string; email: string } | null;
  checkout: CheckoutDetails | null;
  settings: StoreSettings;
};

const KEY = "gem-demo-v1";

const defaults: State = {
  currency: "USD",
  rate: 300,
  cart: [],
  inventory: seedGems,
  orders: sampleOrders,
  user: null,
  checkout: null,
  settings: defaultSettings,
};

let state: State = defaults;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...defaults, ...JSON.parse(raw) };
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

export function formatPrice(usd: number, currency: Currency, rate: number) {
  if (currency === "LKR") {
    return `LKR ${Math.round(usd * rate).toLocaleString("en-US")}`;
  }
  return usd.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

/** Hook returning a formatter bound to the customer's chosen currency. */
export function usePrice() {
  const currency = useStore((s) => s.currency);
  const rate = useStore((s) => s.rate);
  return (usd: number) => formatPrice(usd, currency, rate);
}

export const addToCart = (slug: string) =>
  setState((s) => ({ cart: s.cart.includes(slug) ? s.cart : [...s.cart, slug] }));

export const removeFromCart = (slug: string) => setState((s) => ({ cart: s.cart.filter((c) => c !== slug) }));
