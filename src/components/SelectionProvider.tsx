"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { computeTotals, type Totals } from "@/lib/pricing";
import { addons, categories, services, type CategoryId } from "@/config/site";
import { scrollToId } from "@/lib/scroll";

export type Filter = CategoryId | "all";

type SelectionContextValue = {
  selected: string[];
  addonIds: string[];
  totals: Totals;
  toggleService: (id: string) => void;
  removeService: (id: string) => void;
  toggleAddon: (id: string) => void;
  sheetOpen: boolean;
  openSheet: () => void;
  closeSheet: () => void;
  filter: Filter;
  setFilter: (f: Filter) => void;
};

const STORE = "nova-selection";
const known = (ids: unknown, list: { id: string }[]): string[] =>
  Array.isArray(ids) ? list.filter((x) => ids.includes(x.id)).map((x) => x.id) : [];

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const restored = useRef(false);

  // Coming back: the last selection is still there.
  // Coming from a link such as /?service=logo,montage or /?categorie=3d: that choice is made and the page opens on it.
  useEffect(() => {
    let saved: { services?: unknown; addons?: unknown } = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORE) || "{}") || {};
    } catch {
      /* private mode or damaged data: start empty */
    }
    const params = new URLSearchParams(window.location.search);
    const linked = known(params.get("service")?.split(","), services);
    const category = categories.find((c) => c.id === params.get("categorie"))?.id;
    const before = known(saved.services, services);
    const chosen = services.filter((s) => before.includes(s.id) || linked.includes(s.id)).map((s) => s.id);
    if (chosen.length) setSelected(chosen);
    setAddonIds(known(saved.addons, addons));
    restored.current = true;

    if (!linked.length && !category) return;
    setFilter(category ?? services.find((s) => s.id === linked[0])?.category ?? "all");
    params.delete("service");
    params.delete("categorie");
    const rest = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${rest ? `?${rest}` : ""}`);
    const t = window.setTimeout(() => scrollToId("services"), 300);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ services: selected, addons: addonIds }));
    } catch {
      /* private mode: the choice just isn't remembered */
    }
  }, [selected, addonIds]);

  const toggleService = useCallback((id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const removeService = useCallback((id: string) => {
    setSelected((prev) => prev.filter((x) => x !== id));
  }, []);

  const toggleAddon = useCallback((id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const totals = useMemo(() => computeTotals(selected, addonIds), [selected, addonIds]);

  const value = useMemo(
    () => ({
      selected,
      addonIds,
      totals,
      toggleService,
      removeService,
      toggleAddon,
      sheetOpen,
      openSheet,
      closeSheet,
      filter,
      setFilter,
    }),
    [selected, addonIds, totals, toggleService, removeService, toggleAddon, sheetOpen, openSheet, closeSheet, filter],
  );

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error("useSelection must be used inside <SelectionProvider>");
  return ctx;
}
