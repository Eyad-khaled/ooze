import { getProduct } from "@/lib/catalog";
import { lineKey, sanitizeSelections } from "@/lib/pricing";
import type { Selections } from "@/types/catalog";

export type CartLine = {
  key: string;
  slug: string;
  quantity: number;
  selections: Selections;
};

export type CartState = {
  lines: CartLine[];
  /** UI state lives here too, so the drawer and every add button share one source */
  isOpen: boolean;
};

const STORAGE_KEY = "ooze-cart-v1";
const MAX_QUANTITY = 20;

/** Snapshot used on the server and during hydration: always empty, so markup matches */
const SERVER_STATE: CartState = { lines: [], isOpen: false };

let state: CartState = SERVER_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

const clampQuantity = (quantity: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)));

/** Only keep lines that still point at a real product, with valid options */
const parseStored = (raw: string | null): CartLine[] => {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const lines: CartLine[] = [];
    for (const entry of data) {
      if (typeof entry !== "object" || entry === null) continue;
      const { slug, quantity, selections } = entry as Partial<CartLine>;
      const product = typeof slug === "string" ? getProduct(slug) : undefined;
      if (!product || typeof quantity !== "number") continue;
      const clean = sanitizeSelections(product, selections ?? {});
      lines.push({ key: lineKey(product.slug, clean), slug: product.slug, quantity: clampQuantity(quantity), selections: clean });
    }
    return lines;
  } catch {
    return [];
  }
};

const emit = () => listeners.forEach((listener) => listener());

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
  } catch {
    /* Private mode or full storage: the cart still works for this visit */
  }
};

const setState = (next: CartState, save = true) => {
  state = next;
  if (save) persist();
  emit();
};

const hydrate = () => {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  state = { ...state, lines: parseStored(localStorage.getItem(STORAGE_KEY)) };
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    setState({ ...state, lines: parseStored(event.newValue) }, false);
  });
};

export const cartStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    if (!hydrated) {
      hydrate();
      // Let subscribers pick up the stored cart after hydration finishes
      queueMicrotask(emit);
    }
    return () => listeners.delete(listener);
  },
  getSnapshot: () => state,
  getServerSnapshot: () => SERVER_STATE,

  add(slug: string, selections: Selections, quantity = 1) {
    const product = getProduct(slug);
    if (!product) return;
    const clean = sanitizeSelections(product, selections);
    const key = lineKey(slug, clean);
    const existing = state.lines.find((line) => line.key === key);
    const lines = existing
      ? state.lines.map((line) => (line.key === key ? { ...line, quantity: clampQuantity(line.quantity + quantity) } : line))
      : [...state.lines, { key, slug, quantity: clampQuantity(quantity), selections: clean }];
    setState({ ...state, lines });
  },
  setQuantity(key: string, quantity: number) {
    if (quantity < 1) return cartStore.remove(key);
    setState({ ...state, lines: state.lines.map((line) => (line.key === key ? { ...line, quantity: clampQuantity(quantity) } : line)) });
  },
  remove(key: string) {
    setState({ ...state, lines: state.lines.filter((line) => line.key !== key) });
  },
  clear() {
    setState({ ...state, lines: [] });
  },
  open() {
    setState({ ...state, isOpen: true }, false);
  },
  close() {
    setState({ ...state, isOpen: false }, false);
  },
};

export const MAX_LINE_QUANTITY = MAX_QUANTITY;
