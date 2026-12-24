import type { BadgeColor } from "@syncifyer/react";
import { appConfig } from "src/config/appConfig";
import { __ } from "src/i18n";
import type { EnquiryStatus } from "src/types/api";

export const statusLabel = (status: EnquiryStatus): string =>
  ({
    new: __("New", "syncifyer-catalog-mode"),
    replied: __("Replied", "syncifyer-catalog-mode"),
    closed: __("Closed", "syncifyer-catalog-mode"),
  })[status] ?? status;

export const statusColor = (status: EnquiryStatus): BadgeColor =>
  (({ new: "warning", replied: "success", closed: "neutral" }) as Record<string, BadgeColor>)[status] ?? "neutral";

/** Local date and time in the admin's language. */
export const formatDate = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(appConfig.locale.replace("_", "-"), { dateStyle: "medium", timeStyle: "short" });
};

/** Save text as a file. */
export const downloadText = (filename: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
