import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { mountShadow, SyncifyerRoot } from "@syncifyer/react";
import App from "src/App";
import { appConfig, isEmbedded, ROOT_ELEMENT_ID } from "src/config/appConfig";
import { getUiStrings } from "src/config/uiStrings";
import { isRTL } from "src/i18n";
import "src/app.css";

const container = document.getElementById(ROOT_ELEMENT_ID);
const app = (
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);

if (container && isEmbedded) {
  // Inside wp-admin: a shadow root keeps other plugins' admin CSS out (and ours in).
  mountShadow(container, app, {
    cssUrl: appConfig.css_url,
    rootProps: { strings: getUiStrings(), dir: isRTL() ? "rtl" : "ltr" },
  });
} else if (container) {
  // Standalone `npm run dev`: Vite injects the CSS into the page.
  createRoot(container).render(<SyncifyerRoot strings={getUiStrings()}>{app}</SyncifyerRoot>);
}
