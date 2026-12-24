import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  AutoComplete,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  PageHeader,
  PageLoading,
  Radio,
  RadioGroup,
  Select,
  Switch,
  TextField,
  toast,
  useUnsavedChangesWarning,
} from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import TermPicker from "src/components/TermPicker";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { appConfig } from "src/config/appConfig";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __ } from "src/i18n";
import type { ButtonType, OptionsResponse, Rule, RulesResponse } from "src/types/api";
import { ruleSentence } from "src/utils/ruleText";

const RuleEdit = () => {
  const navigate = useNavigate();
  const id = useParams().id ?? "new";
  const isNew = id === "new";
  const [all, setAll] = useState<Rule[]>([]);
  const [saved, setSaved] = useState<Rule | null>(null);
  const [draft, setDraft] = useState<Rule | null>(null);
  const [saving, setSaving] = useState(false);
  const [missing, setMissing] = useState(false);

  const { loading } = useApiRequest<RulesResponse>({
    url: ApiEndpoints.rules,
    triggerDeps: [id],
    onSuccess: useCallback(
      (data: RulesResponse) => {
        setAll(data.rules);
        const found = isNew ? { ...data.blank, enabled: true } : data.rules.find((r) => r.id === id);
        if (!found) {
          setMissing(true);
          return;
        }
        setSaved(found);
        setDraft(found);
      },
      [id, isNew],
    ),
  });
  const { response: options } = useApiRequest<OptionsResponse>({ url: ApiEndpoints.lookupOptions });

  const dirty = !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved);
  useUnsavedChangesWarning(dirty && !saving);

  if (loading && !draft) return <PageLoading />;
  if (missing || !draft) {
    return (
      <>
        <PageHeader title={__("Rule", "syncifyer-catalog-mode")} back={{ label: __("Rules", "syncifyer-catalog-mode"), href: "#/rules" }} />
        <Alert intent="danger" title={__("This rule was not found.", "syncifyer-catalog-mode")} />
      </>
    );
  }

  const set = (patch: Partial<Rule>) => setDraft({ ...draft, ...patch });
  const setWho = (patch: Partial<Rule["who"]>) => set({ who: { ...draft.who, ...patch } });
  const setCountries = (patch: Partial<Rule["countries"]>) => set({ countries: { ...draft.countries, ...patch } });
  const setProducts = (patch: Partial<Rule["products"]>) => set({ products: { ...draft.products, ...patch } });
  const setSchedule = (patch: Partial<Rule["schedule"]>) => set({ schedule: { ...draft.schedule, ...patch } });
  const setThen = (patch: Partial<Rule["then"]>) => set({ then: { ...draft.then, ...patch } });
  const setButton = (patch: Partial<Rule["then"]["button"]>) => setThen({ button: { ...draft.then.button, ...patch } });

  const roleLabel = (key: string) => options?.roles.find((r) => r.value === key)?.label ?? key;
  const p = draft.products;
  const nothingChosen =
    p.scope === "selected" && !p.ids.length && !p.cats.length && !p.tags.length && !p.brands.length && !p.attrs.length && !p.no_price && !p.out_of_stock;

  const save = async () => {
    if (!draft.name.trim()) {
      toast.error(__("Give the rule a name, so you can find it later.", "syncifyer-catalog-mode"));
      return;
    }
    if (draft.who.type === "roles" && !draft.who.roles.length) {
      toast.error(__("Choose at least one user role, or pick another option under “Who”.", "syncifyer-catalog-mode"));
      return;
    }
    if (nothingChosen) {
      toast.error(__("Choose which products this rule is for.", "syncifyer-catalog-mode"));
      return;
    }
    if (!draft.then.hide_price && !draft.then.hide_cart) {
      toast.error(__("Choose what happens: hide the price, the Add to cart button, or both.", "syncifyer-catalog-mode"));
      return;
    }
    if (draft.then.button.type === "link" && !draft.then.button.url.trim()) {
      toast.error(__("Enter the link for your button.", "syncifyer-catalog-mode"));
      return;
    }
    setSaving(true);
    try {
      const list = isNew ? [...all, draft] : all.map((r) => (r.id === draft.id ? draft : r));
      const { data } = await apiClient.put<RulesResponse>(ApiEndpoints.rules, { rules: list });
      const stored = isNew ? data.rules[data.rules.length - 1] : data.rules.find((r) => r.id === draft.id);
      setAll(data.rules);
      if (stored) {
        setSaved(stored);
        setDraft(stored);
      }
      toast.success(__("Rule saved.", "syncifyer-catalog-mode"));
      if (isNew && stored) navigate(`/rules/${stored.id}`, { replace: true });
    } finally {
      setSaving(false);
    }
  };

  const buttonItems: { value: ButtonType; label: string }[] = [
    { value: "enquiry", label: __("Enquiry button (opens a form)", "syncifyer-catalog-mode") },
    { value: "whatsapp", label: __("WhatsApp button", "syncifyer-catalog-mode") },
    { value: "login", label: __("“Log in to buy” button", "syncifyer-catalog-mode") },
    { value: "link", label: __("My own link (page, phone or email)", "syncifyer-catalog-mode") },
    { value: "none", label: __("No button", "syncifyer-catalog-mode") },
  ];
  if (appConfig.quote_active) buttonItems.splice(1, 0, { value: "quote", label: __("Request a quote (Syncifyer Quote)", "syncifyer-catalog-mode") });

  return (
    <>
      <PageHeader
        title={draft.name || __("New rule", "syncifyer-catalog-mode")}
        back={{ label: __("Rules", "syncifyer-catalog-mode"), href: "#/rules" }}
        actions={
          <div className="synccm-row">
            <Switch label={__("On", "syncifyer-catalog-mode")} checked={draft.enabled} onCheckedChange={(enabled) => set({ enabled })} />
            <Button loading={saving} onClick={() => void save()}>
              {__("Save", "syncifyer-catalog-mode")}
            </Button>
          </div>
        }
      />
      <div className="synccm-stack">
        <div className="synccm-sentence" aria-live="polite">
          {ruleSentence(draft, roleLabel)}
        </div>

        <Card>
          <CardBody>
            <label className="synccm-field">
              <span className="synccm-field__label">{__("Rule name", "syncifyer-catalog-mode")}</span>
              <TextField
                value={draft.name}
                maxLength={100}
                placeholder={__("For example: Hide prices for guests", "syncifyer-catalog-mode")}
                onChange={(e) => set({ name: e.target.value })}
              />
              <span className="synccm-muted">{__("Only you see the name.", "syncifyer-catalog-mode")}</span>
            </label>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={__("1. Who", "syncifyer-catalog-mode")} description={__("Shop managers always see real prices.", "syncifyer-catalog-mode")} />
          <CardBody>
            <div className="synccm-stack">
              <RadioGroup value={draft.who.type} onValueChange={(v) => setWho({ type: v as Rule["who"]["type"] })} aria-label={__("Who", "syncifyer-catalog-mode")}>
                <Radio value="everyone" label={__("Everyone", "syncifyer-catalog-mode")} />
                <Radio value="guests" label={__("Guests (not logged in)", "syncifyer-catalog-mode")} description={__("The most common choice for wholesale stores.", "syncifyer-catalog-mode")} />
                <Radio value="logged_in" label={__("Logged-in customers", "syncifyer-catalog-mode")} />
                <Radio value="roles" label={__("Customers with these user roles", "syncifyer-catalog-mode")} />
              </RadioGroup>
              {draft.who.type === "roles" && (
                <AutoComplete
                  multiple
                  items={options?.roles ?? []}
                  value={draft.who.roles}
                  onValueChange={(roles) => setWho({ roles })}
                  placeholder={__("Choose roles…", "syncifyer-catalog-mode")}
                  aria-label={__("User roles", "syncifyer-catalog-mode")}
                />
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={__("2. Which products", "syncifyer-catalog-mode")} />
          <CardBody>
            <div className="synccm-stack">
              <RadioGroup value={p.scope} onValueChange={(v) => setProducts({ scope: v as Rule["products"]["scope"] })} aria-label={__("Which products", "syncifyer-catalog-mode")}>
                <Radio value="all" label={__("All products", "syncifyer-catalog-mode")} />
                <Radio value="selected" label={__("Only the products I choose", "syncifyer-catalog-mode")} />
              </RadioGroup>
              {p.scope === "selected" && (
                <>
                  <p className="synccm-muted">{__("A product is covered when it matches any of these. Variations follow their main product.", "syncifyer-catalog-mode")}</p>
                  <label className="synccm-field">
                    <span className="synccm-field__label">{__("Categories", "syncifyer-catalog-mode")}</span>
                    <TermPicker source="product_cat" value={p.cats} onChange={(cats) => setProducts({ cats })} aria-label={__("Categories", "syncifyer-catalog-mode")} />
                  </label>
                  <label className="synccm-field">
                    <span className="synccm-field__label">{__("Tags", "syncifyer-catalog-mode")}</span>
                    <TermPicker source="product_tag" value={p.tags} onChange={(tags) => setProducts({ tags })} aria-label={__("Tags", "syncifyer-catalog-mode")} />
                  </label>
                  {appConfig.brands && (
                    <label className="synccm-field">
                      <span className="synccm-field__label">{__("Brands", "syncifyer-catalog-mode")}</span>
                      <TermPicker source="product_brand" value={p.brands} onChange={(brands) => setProducts({ brands })} aria-label={__("Brands", "syncifyer-catalog-mode")} />
                    </label>
                  )}
                  <label className="synccm-field">
                    <span className="synccm-field__label">{__("Attribute values", "syncifyer-catalog-mode")}</span>
                    <TermPicker source="attribute-values" value={p.attrs} onChange={(attrs) => setProducts({ attrs })} aria-label={__("Attribute values", "syncifyer-catalog-mode")} />
                  </label>
                  <label className="synccm-field">
                    <span className="synccm-field__label">{__("Single products", "syncifyer-catalog-mode")}</span>
                    <TermPicker source="products" value={p.ids} onChange={(ids) => setProducts({ ids })} aria-label={__("Single products", "syncifyer-catalog-mode")} />
                  </label>
                  <div className="synccm-stack">
                    <span className="synccm-field__label">{__("Only when the product…", "syncifyer-catalog-mode")}</span>
                    <Checkbox label={__("has no price", "syncifyer-catalog-mode")} checked={p.no_price} onCheckedChange={(no_price) => setProducts({ no_price })} />
                    <Checkbox label={__("is out of stock", "syncifyer-catalog-mode")} checked={p.out_of_stock} onCheckedChange={(out_of_stock) => setProducts({ out_of_stock })} />
                  </div>
                  {nothingChosen && <Alert intent="warning" title={__("Choose at least one category, tag, product or condition.", "syncifyer-catalog-mode")} />}
                </>
              )}
              <label className="synccm-field">
                <span className="synccm-field__label">{__("Except these products", "syncifyer-catalog-mode")}</span>
                <TermPicker source="products" value={p.exclude} onChange={(exclude) => setProducts({ exclude })} aria-label={__("Except these products", "syncifyer-catalog-mode")} />
              </label>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={__("3. What shoppers see", "syncifyer-catalog-mode")} />
          <CardBody>
            <div className="synccm-stack">
              <Switch
                label={__("Hide the price", "syncifyer-catalog-mode")}
                description={__("Also hidden from Google, the page code and other plugins that read prices.", "syncifyer-catalog-mode")}
                checked={draft.then.hide_price}
                onCheckedChange={(hide_price) => setThen({ hide_price, hide_cart: hide_price ? true : draft.then.hide_cart })}
              />
              {draft.then.hide_price && (
                <label className="synccm-field">
                  <span className="synccm-field__label">{__("Text instead of the price", "syncifyer-catalog-mode")}</span>
                  <TextField
                    value={draft.then.price_text}
                    maxLength={200}
                    placeholder={__("Login to see prices", "syncifyer-catalog-mode")}
                    onChange={(e) => setThen({ price_text: e.target.value })}
                  />
                  <span className="synccm-muted">{__("Leave empty to use the default text from Settings.", "syncifyer-catalog-mode")}</span>
                </label>
              )}
              <Switch
                label={__("Hide the Add to cart button", "syncifyer-catalog-mode")}
                description={draft.then.hide_price ? __("Always on when the price is hidden.", "syncifyer-catalog-mode") : __("Shoppers see the price but can’t buy online.", "syncifyer-catalog-mode")}
                checked={draft.then.hide_cart}
                disabled={draft.then.hide_price}
                onCheckedChange={(hide_cart) => setThen({ hide_cart })}
              />
              {draft.then.hide_cart && !draft.then.hide_price && (
                <div className="synccm-field synccm-field--narrow">
                  <span className="synccm-field__label">{__("Where", "syncifyer-catalog-mode")}</span>
                  <Select
                    value={draft.then.cart_where}
                    onValueChange={(v) => setThen({ cart_where: v as Rule["then"]["cart_where"] })}
                    items={[
                      { value: "everywhere", label: __("Everywhere", "syncifyer-catalog-mode") },
                      { value: "shop_only", label: __("Only on shop and category pages", "syncifyer-catalog-mode") },
                    ]}
                  />
                </div>
              )}
              {draft.then.hide_cart && (
                <>
                  <div className="synccm-field">
                    <span className="synccm-field__label">{__("Show this button instead", "syncifyer-catalog-mode")}</span>
                    <Select value={draft.then.button.type} onValueChange={(v) => setButton({ type: v as ButtonType })} items={buttonItems} />
                  </div>
                  {draft.then.button.type === "whatsapp" && (
                    <p className="synccm-muted">{__("Uses the WhatsApp number from Settings. Without a number, the enquiry button shows instead.", "syncifyer-catalog-mode")}</p>
                  )}
                  {draft.then.button.type === "link" && (
                    <label className="synccm-field">
                      <span className="synccm-field__label">{__("Link", "syncifyer-catalog-mode")}</span>
                      <TextField
                        value={draft.then.button.url}
                        placeholder="https://…  tel:+91…  mailto:…"
                        onChange={(e) => setButton({ url: e.target.value })}
                      />
                    </label>
                  )}
                  {draft.then.button.type !== "none" && (
                    <label className="synccm-field">
                      <span className="synccm-field__label">{__("Button text", "syncifyer-catalog-mode")}</span>
                      <TextField
                        value={draft.then.button.label}
                        maxLength={60}
                        placeholder={__("Leave empty for the default text", "syncifyer-catalog-mode")}
                        onChange={(e) => setButton({ label: e.target.value })}
                      />
                    </label>
                  )}
                </>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={__("4. Countries and dates (optional)", "syncifyer-catalog-mode")} />
          <CardBody>
            <div className="synccm-stack">
              <div className="synccm-field synccm-field--narrow">
                <span className="synccm-field__label">{__("Countries", "syncifyer-catalog-mode")}</span>
                <Select
                  value={draft.countries.mode}
                  onValueChange={(v) => setCountries({ mode: v as Rule["countries"]["mode"] })}
                  items={[
                    { value: "any", label: __("Any country", "syncifyer-catalog-mode") },
                    { value: "only", label: __("Only these countries", "syncifyer-catalog-mode") },
                    { value: "except", label: __("All countries except these", "syncifyer-catalog-mode") },
                  ]}
                />
              </div>
              {draft.countries.mode !== "any" && (
                <>
                  <AutoComplete
                    multiple
                    items={options?.countries ?? []}
                    value={draft.countries.list}
                    onValueChange={(list) => setCountries({ list })}
                    placeholder={__("Choose countries…", "syncifyer-catalog-mode")}
                    aria-label={__("Countries", "syncifyer-catalog-mode")}
                  />
                  {options?.geolocation === "off" && (
                    <Alert intent="warning" title={__("Turn on geolocation in WooCommerce", "syncifyer-catalog-mode")}>
                      {__("WooCommerce → Settings → General → Default customer location: choose “Geolocate”. Without it, the country of guests is unknown, and this rule then applies to them to keep prices safe.", "syncifyer-catalog-mode")}
                    </Alert>
                  )}
                  <p className="synccm-muted">
                    {__("If your site uses page caching, use a cache that keeps a separate copy per country (or choose “Geolocate (with page caching support)” in WooCommerce).", "syncifyer-catalog-mode")}
                  </p>
                </>
              )}
              <div className="synccm-row">
                <label className="synccm-field synccm-field--narrow">
                  <span className="synccm-field__label">{__("Starts on", "syncifyer-catalog-mode")}</span>
                  <TextField type="date" value={draft.schedule.from} onChange={(e) => setSchedule({ from: e.target.value })} />
                </label>
                <label className="synccm-field synccm-field--narrow">
                  <span className="synccm-field__label">{__("Ends on", "syncifyer-catalog-mode")}</span>
                  <TextField type="date" value={draft.schedule.to} min={draft.schedule.from || undefined} onChange={(e) => setSchedule({ to: e.target.value })} />
                </label>
              </div>
              <span className="synccm-muted">{__("Leave empty to keep the rule on until you turn it off. Dates use your site’s time zone.", "syncifyer-catalog-mode")}</span>
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
};

export default RuleEdit;
