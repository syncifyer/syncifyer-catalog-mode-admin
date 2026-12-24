import { Link } from "react-router-dom";
import { Alert, Button, Card, CardBody, CardHeader, Icon, IconAdd, PageHeader, PageLoading } from "@syncifyer/react";
import StatCard from "src/components/StatCard";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { appConfig } from "src/config/appConfig";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __, _n, sprintf } from "src/i18n";
import type { StatusResponse } from "src/types/api";

const Dashboard = () => {
  const { response: status, loading } = useApiRequest<StatusResponse>({ url: ApiEndpoints.status });
  const maxDay = Math.max(1, ...(status?.days ?? []).map((d) => d.count));

  return (
    <>
      <PageHeader
        title={__("Dashboard", "syncifyer-catalog-mode")}
        description={__("Hide prices or the Add to cart button, and answer the enquiries you get instead.", "syncifyer-catalog-mode")}
        actions={
          <Button intent="outline" asChild>
            <a href={appConfig.shop_url} target="_blank" rel="noreferrer">
              {__("View shop", "syncifyer-catalog-mode")}
            </a>
          </Button>
        }
      />
      {loading && !status ? (
        <PageLoading />
      ) : status ? (
        <div className="synccm-stack">
          {status.store_mode && (
            <Alert intent="warning" title={__("Whole-store catalog mode is on", "syncifyer-catalog-mode")} action={<Link to="/settings">{__("Change", "syncifyer-catalog-mode")}</Link>}>
              {__("Shoppers can’t buy anything right now. They can still browse and send enquiries.", "syncifyer-catalog-mode")}
            </Alert>
          )}
          {status.active_rules === 0 && !status.store_mode && (
            <Card>
              <CardHeader
                title={__("Turn on your first rule", "syncifyer-catalog-mode")}
                description={__("A rule says who doesn’t see prices, on which products, and what button they get instead. A rule “Hide prices for guests” is ready – it is off until you turn it on.", "syncifyer-catalog-mode")}
              />
              <CardBody>
                <Button leftIcon={<Icon icon={IconAdd} size={18} />} asChild>
                  <Link to="/rules">{__("Go to rules", "syncifyer-catalog-mode")}</Link>
                </Button>
              </CardBody>
            </Card>
          )}
          <div className="synccm-grid">
            <StatCard label={__("New enquiries", "syncifyer-catalog-mode")} value={String(status.counts.new)} hint={__("Waiting for your reply", "syncifyer-catalog-mode")} />
            <StatCard label={__("Enquiries this week", "syncifyer-catalog-mode")} value={String(status.week)} hint={sprintf(__("%d in the last 30 days", "syncifyer-catalog-mode"), status.month)} />
            <StatCard
              label={__("WhatsApp clicks this week", "syncifyer-catalog-mode")}
              value={String(status.whatsapp_week)}
              hint={status.whatsapp_set ? sprintf(__("%d in the last 30 days", "syncifyer-catalog-mode"), status.whatsapp_month) : __("Add your WhatsApp number in Settings", "syncifyer-catalog-mode")}
            />
            <StatCard label={__("Active rules", "syncifyer-catalog-mode")} value={String(status.active_rules)} hint={sprintf(_n("%d rule in total", "%d rules in total", status.rules, "syncifyer-catalog-mode"), status.rules)} />
          </div>
          <div className="synccm-grid">
            <Card>
              <CardHeader title={__("Enquiries – last 14 days", "syncifyer-catalog-mode")} />
              <CardBody>
                <div className="synccm-bars" role="img" aria-label={__("Enquiries per day for the last 14 days", "syncifyer-catalog-mode")}>
                  {status.days.map((d) => (
                    <span key={d.day} title={`${d.day}: ${d.count}`} style={{ height: `${Math.max(2, (d.count / maxDay) * 100)}%` }} />
                  ))}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardHeader title={__("Most asked-about products", "syncifyer-catalog-mode")} description={__("Last 30 days", "syncifyer-catalog-mode")} />
              <CardBody>
                {status.top_products.length ? (
                  <ul className="synccm-list">
                    {status.top_products.map((p) => (
                      <li key={p.product_id}>
                        <span>{p.name}</span>
                        <strong>{p.count}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="synccm-muted">{__("No enquiries yet.", "syncifyer-catalog-mode")}</p>
                )}
              </CardBody>
            </Card>
          </div>
          {status.counts.new > 0 && (
            <Alert intent="info" title={sprintf(_n("You have %d new enquiry", "You have %d new enquiries", status.counts.new, "syncifyer-catalog-mode"), status.counts.new)} action={<Link to="/enquiries?status=new">{__("Open enquiries", "syncifyer-catalog-mode")}</Link>} />
          )}
        </div>
      ) : null}
    </>
  );
};

export default Dashboard;
