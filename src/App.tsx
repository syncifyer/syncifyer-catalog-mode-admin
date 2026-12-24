import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { AppShell, ErrorBoundary, Toaster } from "@syncifyer/react";
import { appConfig, isEmbedded } from "src/config/appConfig";
import { useAdminMenuHighlight } from "src/hooks/useAdminMenuHighlight";
import { __ } from "src/i18n";
import Dashboard from "src/pages/dashboard/Dashboard";
import Rules from "src/pages/rules/Rules";
import RuleEdit from "src/pages/rules/RuleEdit";
import Enquiries from "src/pages/enquiries/Enquiries";
import EnquiryView from "src/pages/enquiries/EnquiryView";
import Settings from "src/pages/settings/Settings";

const MenuHighlight = () => {
  useAdminMenuHighlight();
  return null;
};

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const route = location.pathname.replace(/^\/+/, "").split("/")[0] || "dashboard";

  const tabs = [
    { id: "dashboard", label: __("Dashboard", "syncifyer-catalog-mode"), href: "#/dashboard" },
    { id: "rules", label: __("Rules", "syncifyer-catalog-mode"), href: "#/rules" },
    { id: "enquiries", label: __("Enquiries", "syncifyer-catalog-mode"), href: "#/enquiries" },
    { id: "settings", label: __("Settings", "syncifyer-catalog-mode"), href: "#/settings" },
  ];

  return (
    <AppShell
      logo={appConfig.logo_url || undefined}
      productName={__("Catalog Mode", "syncifyer-catalog-mode")}
      navLabel={__("Catalog Mode", "syncifyer-catalog-mode")}
      tabs={tabs}
      activeTab={route}
      wpFullWidth={isEmbedded}
      onTabSelect={(id, event) => {
        event.preventDefault();
        navigate(`/${id}`);
      }}
    >
      {isEmbedded && <MenuHighlight />}
      <ErrorBoundary resetKey={location.pathname}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/rules/:id" element={<RuleEdit />} />
          <Route path="/enquiries" element={<Enquiries />} />
          <Route path="/enquiries/:id" element={<EnquiryView />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </ErrorBoundary>
      <Toaster />
    </AppShell>
  );
};

export default App;
