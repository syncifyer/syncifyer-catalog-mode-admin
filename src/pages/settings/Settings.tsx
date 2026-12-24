import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import {
  DependentFields,
  FormNumberField,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTextField,
  FormTextarea,
  IconChat,
  IconLock,
  IconMail,
  IconSell,
  IconStorefront,
  IconTune,
  PageHeader,
  SettingsForm,
  SettingsSection,
  toast,
  useSettingsForm,
} from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import TermPicker from "src/components/TermPicker";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __ } from "src/i18n";
import FormFields from "src/pages/settings/FormFields";
import { fromServer, settingsSchema, toServer, type ServerSettings, type SettingsValues } from "src/pages/settings/schema";
import type { FormField, OptionsResponse } from "src/types/api";

interface SettingsResponse {
  settings: ServerSettings;
  fields: FormField[];
  default_texts: Record<string, string>;
}

const Settings = () => {
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [fields, setFields] = useState<FormField[] | null>(null);

  const settings = useSettingsForm<SettingsValues>({
    schema: settingsSchema,
    load: async () => {
      const { data } = await apiClient.get<SettingsResponse>(ApiEndpoints.settings);
      setTexts(data.default_texts ?? {});
      setFields(data.fields);
      return fromServer(data.settings);
    },
    save: async (values) => {
      const { data } = await apiClient.post<SettingsResponse>(ApiEndpoints.settings, { settings: toServer(values) });
      return fromServer(data.settings);
    },
    onSaved: () => toast.success(__("Settings saved.", "syncifyer-catalog-mode")),
  });

  return (
    <>
      <PageHeader title={__("Settings", "syncifyer-catalog-mode")} description={__("Texts, WhatsApp, the enquiry form and whole-store catalog mode. Leave a text empty to use the default.", "syncifyer-catalog-mode")} />
      <SettingsForm form={settings}>
        <SettingsFields texts={texts} />
      </SettingsForm>
      {fields && <FormFields initial={fields} />}
    </>
  );
};

const SettingsFields = ({ texts }: { texts: Record<string, string> }) => {
  const values = useWatch<SettingsValues>() as SettingsValues;
  const { control } = useFormContext<SettingsValues>();
  const { response: options } = useApiRequest<OptionsResponse>({ url: ApiEndpoints.lookupOptions });

  return (
    <>
      <SettingsSection icon={IconSell} title={__("Texts and buttons", "syncifyer-catalog-mode")} description={__("What shoppers see instead of the price and the Add to cart button. A rule can use its own texts.", "syncifyer-catalog-mode")}>
        <FormTextField<SettingsValues> name="texts.price_text" label={__("Text instead of the price", "syncifyer-catalog-mode")} placeholder={texts.price_text} width="lg" />
        <FormTextField<SettingsValues> name="texts.enquiry_label" label={__("Enquiry button", "syncifyer-catalog-mode")} placeholder={texts.enquiry_label} width="md" />
        <FormTextField<SettingsValues> name="texts.whatsapp_label" label={__("WhatsApp button", "syncifyer-catalog-mode")} placeholder={texts.whatsapp_label} width="md" />
        <FormTextField<SettingsValues> name="texts.login_label" label={__("Log-in button", "syncifyer-catalog-mode")} placeholder={texts.login_label} width="md" />
        <FormSelect<SettingsValues>
          name="display.button_position"
          label={__("On product pages, show the button", "syncifyer-catalog-mode")}
          width="lg"
          tooltip={__("Block themes always show it where the Add to cart button was.", "syncifyer-catalog-mode")}
          items={[
            { value: "replace", label: __("Where the Add to cart button was", "syncifyer-catalog-mode") },
            { value: "after_price", label: __("Right below the price", "syncifyer-catalog-mode") },
            { value: "after_summary", label: __("Below the product summary", "syncifyer-catalog-mode") },
          ]}
        />
        <FormSwitch<SettingsValues> name="display.shop_buttons" label={__("Also show the button on shop and category pages", "syncifyer-catalog-mode")} />
      </SettingsSection>

      <SettingsSection icon={IconChat} title={__("WhatsApp", "syncifyer-catalog-mode")} description={__("Buttons open WhatsApp with a message about the product. No WhatsApp account or app is needed on your site.", "syncifyer-catalog-mode")}>
        <FormTextField<SettingsValues>
          name="whatsapp.number"
          label={__("Your WhatsApp number", "syncifyer-catalog-mode")}
          placeholder="+91 98765 43210"
          tooltip={__("With the country code. Without a number, WhatsApp buttons show the enquiry button instead.", "syncifyer-catalog-mode")}
          width="md"
        />
        <FormTextarea<SettingsValues>
          name="whatsapp.message"
          label={__("Message", "syncifyer-catalog-mode")}
          placeholder={texts.whatsapp_msg}
          rows={3}
          tooltip={__("You can use {product}, {variation}, {sku}, {qty} and {link}.", "syncifyer-catalog-mode")}
        />
        <FormSwitch<SettingsValues>
          name="whatsapp.order_button"
          label={__("Add “Order on WhatsApp” to products that can be bought", "syncifyer-catalog-mode")}
          description={__("Shows next to the normal Add to cart button on products no rule hides.", "syncifyer-catalog-mode")}
        />
        <DependentFields show={!!values?.whatsapp?.order_button}>
          <FormRadioGroup<SettingsValues>
            name="whatsapp.order_scope"
            label={__("On which products", "syncifyer-catalog-mode")}
            options={[
              { value: "all", label: __("All products", "syncifyer-catalog-mode") },
              { value: "categories", label: __("Only these categories", "syncifyer-catalog-mode") },
            ]}
          />
          {values?.whatsapp?.order_scope === "categories" && (
            <Controller
              control={control}
              name="whatsapp.order_cats"
              render={({ field }) => <TermPicker source="product_cat" value={field.value ?? []} onChange={field.onChange} aria-label={__("Categories", "syncifyer-catalog-mode")} />}
            />
          )}
        </DependentFields>
        <FormSwitch<SettingsValues>
          name="whatsapp.track_clicks"
          label={__("Count WhatsApp clicks on the dashboard", "syncifyer-catalog-mode")}
          description={__("Only a number per product and day – no personal data.", "syncifyer-catalog-mode")}
        />
      </SettingsSection>

      <SettingsSection icon={IconMail} title={__("Enquiry form", "syncifyer-catalog-mode")} description={__("The form that opens from the enquiry button. Every enquiry is saved in Enquiries and emailed to you.", "syncifyer-catalog-mode")}>
        <FormSwitch<SettingsValues> name="enquiry.enabled" label={__("Turn on the enquiry form", "syncifyer-catalog-mode")} description={__("When off, enquiry buttons are not shown.", "syncifyer-catalog-mode")} />
        <DependentFields show={!!values?.enquiry?.enabled}>
          <FormSelect<SettingsValues>
            name="enquiry.phone_field"
            label={__("Phone number", "syncifyer-catalog-mode")}
            width="md"
            items={[
              { value: "optional", label: __("Ask, but optional", "syncifyer-catalog-mode") },
              { value: "required", label: __("Required", "syncifyer-catalog-mode") },
              { value: "hidden", label: __("Don’t ask", "syncifyer-catalog-mode") },
            ]}
          />
          <FormSwitch<SettingsValues> name="enquiry.qty_field" label={__("Ask for the quantity", "syncifyer-catalog-mode")} />
          <FormTextField<SettingsValues>
            name="enquiry.store_emails"
            label={__("Send enquiries to", "syncifyer-catalog-mode")}
            placeholder={__("Your site’s admin email", "syncifyer-catalog-mode")}
            tooltip={__("One or more email addresses, separated by commas.", "syncifyer-catalog-mode")}
            width="lg"
          />
          <FormTextField<SettingsValues> name="enquiry.thank_you_text" label={__("Thank-you message in the form", "syncifyer-catalog-mode")} placeholder={texts.thank_you_text} width="lg" />
          <FormSwitch<SettingsValues> name="enquiry.auto_reply" label={__("Send the shopper a confirmation email", "syncifyer-catalog-mode")} />
          <DependentFields show={!!values?.enquiry?.auto_reply}>
            <FormTextarea<SettingsValues> name="enquiry.auto_reply_text" label={__("Confirmation email text", "syncifyer-catalog-mode")} placeholder={texts.auto_reply_text} rows={3} />
          </DependentFields>
        </DependentFields>
      </SettingsSection>

      <SettingsSection
        icon={IconStorefront}
        title={__("Whole-store catalog mode", "syncifyer-catalog-mode")}
        description={__("Pause online buying for the whole store – for holidays or stock-taking. Shoppers can still browse and send enquiries.", "syncifyer-catalog-mode")}
      >
        <FormSwitch<SettingsValues> name="store.enabled" label={__("Turn on whole-store catalog mode", "syncifyer-catalog-mode")} />
        <DependentFields show={!!values?.store?.enabled}>
          <FormSwitch<SettingsValues> name="store.hide_prices" label={__("Also hide all prices", "syncifyer-catalog-mode")} />
          <FormSelect<SettingsValues>
            name="store.button"
            label={__("Instead of Add to cart, show", "syncifyer-catalog-mode")}
            width="md"
            items={[
              { value: "enquiry", label: __("Enquiry button", "syncifyer-catalog-mode") },
              { value: "whatsapp", label: __("WhatsApp button", "syncifyer-catalog-mode") },
              { value: "none", label: __("No button", "syncifyer-catalog-mode") },
            ]}
          />
          <FormSwitch<SettingsValues> name="store.banner" label={__("Show a banner at the top of every page", "syncifyer-catalog-mode")} />
          <DependentFields show={!!values?.store?.banner}>
            <FormTextField<SettingsValues>
              name="store.banner_text"
              label={__("Banner text", "syncifyer-catalog-mode")}
              placeholder={texts.banner_text}
              tooltip={__("{until} shows the end date.", "syncifyer-catalog-mode")}
              width="full"
            />
          </DependentFields>
          <FormSwitch<SettingsValues> name="store.hide_cart_checkout" label={__("Close the cart and checkout pages", "syncifyer-catalog-mode")} />
          <DependentFields show={!!values?.store?.hide_cart_checkout}>
            <FormSelect<SettingsValues>
              name="store.redirect_page"
              label={__("Send shoppers to", "syncifyer-catalog-mode")}
              width="md"
              items={[{ value: "0", label: __("Shop page", "syncifyer-catalog-mode") }, ...(options?.pages ?? [])]}
            />
          </DependentFields>
          <FormTextField<SettingsValues> name="store.from" type="date" label={__("Starts on", "syncifyer-catalog-mode")} width="sm" />
          <FormTextField<SettingsValues> name="store.to" type="date" label={__("Ends on", "syncifyer-catalog-mode")} tooltip={__("Turns itself off after this day.", "syncifyer-catalog-mode")} width="sm" />
        </DependentFields>
      </SettingsSection>

      <SettingsSection icon={IconLock} title={__("Privacy", "syncifyer-catalog-mode")}>
        <FormNumberField<SettingsValues>
          name="privacy.keep_months"
          label={__("Delete enquiries after (months)", "syncifyer-catalog-mode")}
          tooltip={__("0 or empty keeps enquiries until you delete them.", "syncifyer-catalog-mode")}
          min={0}
          max={120}
          width="sm"
        />
        <FormSwitch<SettingsValues> name="privacy.delete_on_remove" label={__("Delete all rules, settings and enquiries when the plugin is deleted", "syncifyer-catalog-mode")} />
      </SettingsSection>

      <SettingsSection icon={IconTune} title={__("Good to know", "syncifyer-catalog-mode")}>
        <p className="synccm-muted">
          {__("Shop managers always see real prices. On your shop, use “Catalog Mode: preview as guest” in the admin bar to see what shoppers see.", "syncifyer-catalog-mode")}
        </p>
      </SettingsSection>
    </>
  );
};

export default Settings;
