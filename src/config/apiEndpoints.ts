export const ApiEndpoints = {
  settings: "/settings",
  status: "/status",
  rules: "/rules",
  enquiries: "/enquiries",
  enquiriesExport: "/enquiries/export",
  enquiriesBulk: "/enquiries/bulk",
  enquiry: (id: number) => `/enquiries/${id}`,
  lookupTerms: "/lookups/terms",
  lookupProducts: "/lookups/products",
  lookupAttributeValues: "/lookups/attribute-values",
  lookupOptions: "/lookups/options",
} as const;
