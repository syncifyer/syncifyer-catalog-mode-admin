import { useEffect, useRef, useState } from "react";
import { AutoComplete } from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { __ } from "src/i18n";
import type { LookupItem, LookupResponse } from "src/types/api";

interface TermPickerProps {
  /** product_cat | product_tag | product_brand | "products" | "attribute-values" */
  source: string;
  value: number[];
  onChange: (ids: number[]) => void;
  placeholder?: string;
  "aria-label": string;
}

/** Search-as-you-type multi picker for categories, tags, brands, attribute values or products. */
const TermPicker = ({ source, value, onChange, placeholder, ...rest }: TermPickerProps) => {
  const [known, setKnown] = useState<Record<string, LookupItem>>({});
  const [results, setResults] = useState<LookupItem[]>([]);
  const [loading, setLoading] = useState(false);
  const loadedFor = useRef("");

  const fetch = async (params: Record<string, string>) => {
    const url =
      source === "products" ? ApiEndpoints.lookupProducts : source === "attribute-values" ? ApiEndpoints.lookupAttributeValues : ApiEndpoints.lookupTerms;
    const { data } = await apiClient.get<LookupResponse>(url, {
      params: url === ApiEndpoints.lookupTerms ? { ...params, taxonomy: source } : params,
    });
    setKnown((prev) => {
      const next = { ...prev };
      data.items.forEach((item) => (next[item.value] = item));
      return next;
    });
    return data.items;
  };

  // Labels for the saved IDs, and a first page of suggestions.
  useEffect(() => {
    const key = `${source}:${value.join(",")}`;
    if (loadedFor.current.startsWith(`${source}:`) && value.every((id) => known[String(id)])) return;
    loadedFor.current = key;
    if (value.length) void fetch({ include: value.join(",") });
    void fetch({ search: "" }).then(setResults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  const search = async (query: string) => {
    setLoading(true);
    try {
      setResults(await fetch({ search: query }));
    } finally {
      setLoading(false);
    }
  };

  const items = [...value.map((id) => known[String(id)]).filter(Boolean), ...results.filter((r) => !value.includes(Number(r.value)))].map((item) => ({
    value: item.value,
    label: item.label,
  }));

  return (
    <AutoComplete
      multiple
      items={items}
      value={value.map(String)}
      onValueChange={(ids) => onChange(ids.map(Number).filter((n) => n > 0))}
      onInputChange={search}
      debounce={250}
      filter={false}
      loading={loading}
      placeholder={placeholder ?? __("Search…", "syncifyer-catalog-mode")}
      emptyMessage={__("Nothing found.", "syncifyer-catalog-mode")}
      aria-label={rest["aria-label"]}
    />
  );
};

export default TermPicker;
