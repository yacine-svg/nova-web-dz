import { addons, services, type Addon, type Service } from "@/config/site";

export function formatDA(n: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(Math.round(n))} DA`;
}

/** "40 000 à 80 000 DA" */
export function formatRange(min: number, max: number): string {
  return `${formatDA(min).replace(" DA", "")} à ${formatDA(max)}`;
}

/** Same as formatDA but with plain spaces, safe for a WhatsApp message */
export function formatDAPlain(n: number): string {
  return formatDA(n).replace(/[  ]/g, " ");
}

/** "25 000 DA", "40 000 à 80 000 DA", "dès 85 000 DA" or "Sur devis" */
export function priceLabel(s: Service): string {
  if (s.price === null) return "Sur devis";
  if (s.priceMax) return formatRange(s.price, s.priceMax);
  return `${s.from ? "dès " : ""}${formatDA(s.price)}`;
}

export type Totals = {
  items: Service[];
  addonItems: Addon[];
  addonsAvailable: boolean;
  oneTime: number;
  /** Same total with the highest price of each range */
  oneTimeMax: number;
  monthly: number;
  hasFrom: boolean;
  /** at least one selected service has no fixed price */
  hasQuote: boolean;
  /** nothing selected has a fixed price: show "Sur devis" instead of 0 DA */
  quoteOnly: boolean;
};

export function computeTotals(selectedIds: string[], addonIds: string[]): Totals {
  const items = services.filter((s) => selectedIds.includes(s.id));
  const addonsAvailable = items.some((s) => s.category === "web");
  const addonItems = addonsAvailable ? addons.filter((a) => addonIds.includes(a.id)) : [];

  const oneTime =
    items.reduce((sum, s) => sum + (s.price ?? 0), 0) +
    addonItems.filter((a) => !a.monthly).reduce((sum, a) => sum + a.price, 0);
  const oneTimeMax = oneTime + items.reduce((sum, s) => sum + (s.priceMax && s.price !== null ? s.priceMax - s.price : 0), 0);
  const monthly = addonItems.filter((a) => a.monthly).reduce((sum, a) => sum + a.price, 0);

  return {
    items,
    addonItems,
    addonsAvailable,
    oneTime,
    oneTimeMax,
    monthly,
    hasFrom: items.some((s) => s.from || s.priceMax),
    hasQuote: items.some((s) => s.price === null),
    quoteOnly: items.length > 0 && items.every((s) => s.price === null),
  };
}

/** Text above a total */
export function totalLabel(t: Totals): string {
  if (t.quoteOnly) return "Prix";
  if (t.hasQuote) return "Total, hors services sur devis";
  return t.hasFrom ? "Total, à partir de" : "Total estimé";
}
