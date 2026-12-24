export {};

declare global {
  /** Printed by the plugin with wp_localize_script (plugin/includes/Admin/EmbeddedApp.php). */
  interface SynccmEmbedded {
    plugin_version: string;
    api_mode: "wp";
    rest_url: string;
    nonce: string;
    css_url: string;
    logo_url: string;
    admin_url: string;
    menu_slug: string;
    locale: string;
    home_url: string;
    shop_url: string;
    quote_active: boolean;
    brands: boolean;
  }

  interface WpI18n {
    __: (text: string, domain?: string) => string;
    _x: (text: string, context: string, domain?: string) => string;
    _n: (single: string, plural: string, number: number, domain?: string) => string;
    sprintf: (format: string, ...args: Array<string | number>) => string;
    isRTL: () => boolean;
  }

  interface Window {
    SYNCCM_EMBEDDED?: SynccmEmbedded;
    wp?: { i18n?: WpI18n };
  }
}
