import { z } from "zod";

const date = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]);

/** Same shape as plugin/includes/Settings/Defaults.php (the server cleans every value again). */
export const settingsSchema = z.object({
  display: z.object({
    button_position: z.enum(["replace", "after_price", "after_summary"]),
    shop_buttons: z.boolean(),
  }),
  texts: z.object({
    price_text: z.string().max(200),
    enquiry_label: z.string().max(60),
    whatsapp_label: z.string().max(60),
    login_label: z.string().max(60),
  }),
  whatsapp: z.object({
    number: z.string().max(30).refine((v) => v.trim() === "" || /^\+?[\d\s().-]{8,25}$/.test(v.trim()), { message: "invalid" }),
    message: z.string().max(1000),
    order_button: z.boolean(),
    order_scope: z.enum(["all", "categories"]),
    order_cats: z.array(z.number()),
    track_clicks: z.boolean(),
  }),
  store: z.object({
    enabled: z.boolean(),
    hide_prices: z.boolean(),
    button: z.enum(["none", "enquiry", "whatsapp"]),
    banner: z.boolean(),
    banner_text: z.string().max(300),
    hide_cart_checkout: z.boolean(),
    redirect_page: z.string(),
    from: date,
    to: date,
  }),
  enquiry: z.object({
    enabled: z.boolean(),
    phone_field: z.enum(["hidden", "optional", "required"]),
    qty_field: z.boolean(),
    store_emails: z.string().max(500),
    auto_reply: z.boolean(),
    auto_reply_text: z.string().max(2000),
    thank_you_text: z.string().max(300),
  }),
  privacy: z.object({
    delete_on_remove: z.boolean(),
    keep_months: z.number().int().min(0).max(120).nullable(),
  }),
});

export type SettingsValues = z.infer<typeof settingsSchema>;

/** As the server sends it (redirect_page is a number there). */
export type ServerSettings = Omit<SettingsValues, "store"> & { store: Omit<SettingsValues["store"], "redirect_page"> & { redirect_page: number } };

export const fromServer = (s: ServerSettings): SettingsValues => ({ ...s, store: { ...s.store, redirect_page: String(s.store.redirect_page || 0) } });
export const toServer = (s: SettingsValues): ServerSettings => ({
  ...s,
  store: { ...s.store, redirect_page: Number(s.store.redirect_page) || 0 },
  privacy: { ...s.privacy, keep_months: s.privacy.keep_months ?? 0 },
});
