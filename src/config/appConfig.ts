/**
 * Config from the plugin (window.SYNCCM_EMBEDDED). Standalone `npm run dev` uses
 * .env.development.local: VITE_API_URL (…/wp-json/syncifyer-catalog-mode/v1),
 * VITE_WP_APP_USER and VITE_WP_APP_PASSWORD (application password).
 */
export const isEmbedded = !!window.SYNCCM_EMBEDDED;

const standalone: SynccmEmbedded = {
  plugin_version: "dev",
  api_mode: "wp",
  rest_url: import.meta.env.VITE_API_URL ?? "",
  nonce: "",
  css_url: "",
  logo_url: "",
  admin_url: "/wp-admin/",
  menu_slug: "syncifyer-catalog-mode",
  locale: "en_US",
  home_url: "/",
  shop_url: "/shop/",
  quote_active: false,
  brands: true,
};

export const appConfig: SynccmEmbedded = { ...standalone, ...(window.SYNCCM_EMBEDDED ?? {}) };

export const standaloneAuth =
  !isEmbedded && import.meta.env.VITE_WP_APP_USER && import.meta.env.VITE_WP_APP_PASSWORD
    ? {
        username: String(import.meta.env.VITE_WP_APP_USER),
        password: String(import.meta.env.VITE_WP_APP_PASSWORD),
      }
    : undefined;

export const ROOT_ELEMENT_ID = "synccm-admin-root";
