/** Same shapes as plugin/includes/Rules/Rule.php and Rest/AdminRoutes.php. */
export type WhoType = "everyone" | "guests" | "logged_in" | "roles";
export type CountryMode = "any" | "only" | "except";
export type ButtonType = "none" | "enquiry" | "whatsapp" | "login" | "link" | "quote";
export type CartWhere = "everywhere" | "shop_only";

export interface Rule {
  id: string;
  name: string;
  enabled: boolean;
  who: { type: WhoType; roles: string[] };
  countries: { mode: CountryMode; list: string[] };
  products: {
    scope: "all" | "selected";
    ids: number[];
    cats: number[];
    tags: number[];
    brands: number[];
    attrs: number[];
    no_price: boolean;
    out_of_stock: boolean;
    exclude: number[];
  };
  schedule: { from: string; to: string };
  then: {
    hide_price: boolean;
    price_text: string;
    hide_cart: boolean;
    cart_where: CartWhere;
    button: { type: ButtonType; label: string; url: string };
  };
}

export interface RulesResponse {
  rules: Rule[];
  blank: Rule;
  max: number;
}

export interface LookupItem {
  value: string;
  label: string;
  count?: number;
}

export interface LookupResponse {
  items: LookupItem[];
}

export interface OptionsResponse {
  roles: LookupItem[];
  countries: LookupItem[];
  pages: LookupItem[];
  geolocation: "geolocation" | "geolocation_ajax" | "off";
}

export type EnquiryStatus = "new" | "replied" | "closed";

export interface Enquiry {
  id: number;
  created_at: string;
  updated_at: string;
  status: EnquiryStatus;
  product_id: number;
  variation_id: number;
  product_name: string;
  qty: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  fields: { label: string; value: string }[];
  rule_id: string;
  page_url: string;
  notes: string;
  product_url?: string;
  product_edit?: string;
  whatsapp?: string;
}

export interface EnquiriesResponse {
  items: Enquiry[];
  total: number;
  counts: Record<EnquiryStatus | "all", number>;
}

export interface StatusResponse {
  rules: number;
  active_rules: number;
  store_mode: boolean;
  counts: Record<EnquiryStatus | "all", number>;
  week: number;
  month: number;
  whatsapp_week: number;
  whatsapp_month: number;
  top_products: { product_id: number; name: string; count: number }[];
  days: { day: string; count: number }[];
  whatsapp_set: boolean;
  quote_active: boolean;
  plugin_version: string;
}

export interface FormField {
  id: string;
  label: string;
  type: "text" | "textarea" | "select" | "checkbox" | "number";
  required: boolean;
  options: string[];
}
