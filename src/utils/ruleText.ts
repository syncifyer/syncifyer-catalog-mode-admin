import { __, _n, sprintf } from "src/i18n";
import type { Rule } from "src/types/api";

/** Short "who" text. */
export const whoText = (rule: Rule, roleLabel: (key: string) => string = (k) => k): string => {
  switch (rule.who.type) {
    case "guests":
      return __("Guests (not logged in)", "syncifyer-catalog-mode");
    case "logged_in":
      return __("Logged-in customers", "syncifyer-catalog-mode");
    case "roles":
      return sprintf(__("Customers with the role %s", "syncifyer-catalog-mode"), rule.who.roles.map(roleLabel).join(", "));
    default:
      return __("Everyone", "syncifyer-catalog-mode");
  }
};

/** Short "which products" text. */
export const productsText = (rule: Rule): string => {
  const p = rule.products;
  let text: string;
  if (p.scope === "all") {
    text = __("all products", "syncifyer-catalog-mode");
  } else {
    const parts: string[] = [];
    if (p.cats.length) parts.push(sprintf(_n("%d category", "%d categories", p.cats.length, "syncifyer-catalog-mode"), p.cats.length));
    if (p.tags.length) parts.push(sprintf(_n("%d tag", "%d tags", p.tags.length, "syncifyer-catalog-mode"), p.tags.length));
    if (p.brands.length) parts.push(sprintf(_n("%d brand", "%d brands", p.brands.length, "syncifyer-catalog-mode"), p.brands.length));
    if (p.attrs.length) parts.push(sprintf(_n("%d attribute value", "%d attribute values", p.attrs.length, "syncifyer-catalog-mode"), p.attrs.length));
    if (p.ids.length) parts.push(sprintf(_n("%d product", "%d products", p.ids.length, "syncifyer-catalog-mode"), p.ids.length));
    text = parts.length ? parts.join(", ") : "";
    const filters: string[] = [];
    if (p.no_price) filters.push(__("without a price", "syncifyer-catalog-mode"));
    if (p.out_of_stock) filters.push(__("out of stock", "syncifyer-catalog-mode"));
    if (filters.length) text = text ? `${text} (${filters.join(", ")})` : sprintf(__("products %s", "syncifyer-catalog-mode"), filters.join(", "));
    if (!text) text = __("no products chosen yet", "syncifyer-catalog-mode");
  }
  if (p.exclude.length) {
    text += " " + sprintf(_n("except %d product", "except %d products", p.exclude.length, "syncifyer-catalog-mode"), p.exclude.length);
  }
  return text;
};

/** Short "what happens" text. */
export const actionText = (rule: Rule): string => {
  const parts: string[] = [];
  if (rule.then.hide_price) parts.push(__("price hidden", "syncifyer-catalog-mode"));
  if (rule.then.hide_cart) {
    parts.push(rule.then.cart_where === "shop_only" && !rule.then.hide_price ? __("no Add to cart on shop pages", "syncifyer-catalog-mode") : __("no Add to cart", "syncifyer-catalog-mode"));
  }
  const buttons: Record<string, string> = {
    enquiry: __("enquiry button", "syncifyer-catalog-mode"),
    whatsapp: __("WhatsApp button", "syncifyer-catalog-mode"),
    login: __("log-in button", "syncifyer-catalog-mode"),
    link: __("your own link", "syncifyer-catalog-mode"),
    quote: __("quote button", "syncifyer-catalog-mode"),
  };
  if (rule.then.hide_cart && buttons[rule.then.button.type]) parts.push(buttons[rule.then.button.type]);
  return parts.length ? parts.join(", ") : __("nothing changes", "syncifyer-catalog-mode");
};

/** One sentence: "Guests see all products with: price hidden, no Add to cart, enquiry button." */
export const ruleSentence = (rule: Rule, roleLabel?: (key: string) => string): string =>
  rule.who.type === "everyone"
    ? sprintf(__("Everyone sees %1$s with: %2$s.", "syncifyer-catalog-mode"), productsText(rule), actionText(rule))
    : sprintf(__("%1$s see %2$s with: %3$s.", "syncifyer-catalog-mode"), whoText(rule, roleLabel), productsText(rule), actionText(rule));

/** "From 24 Dec to 6 Jan" or "". */
export const scheduleText = (rule: Rule): string => {
  const { from, to } = rule.schedule;
  if (from && to) return sprintf(__("From %1$s to %2$s", "syncifyer-catalog-mode"), from, to);
  if (from) return sprintf(__("From %s", "syncifyer-catalog-mode"), from);
  if (to) return sprintf(__("Until %s", "syncifyer-catalog-mode"), to);
  return "";
};
