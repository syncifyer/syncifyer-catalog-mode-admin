import { useState } from "react";
import { Button, Card, CardBody, CardHeader, Checkbox, Icon, IconAdd, IconDelete, Select, TextField, toast } from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import IconBtn from "src/components/IconBtn";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { __ } from "src/i18n";
import type { FormField } from "src/types/api";

const MAX = 10;

/** Extra questions in the enquiry form (saved on their own). */
const FormFields = ({ initial }: { initial: FormField[] }) => {
  const [saved, setSaved] = useState(initial);
  const [fields, setFields] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  const set = (index: number, patch: Partial<FormField>) => setFields(fields.map((f, i) => (i === index ? { ...f, ...patch } : f)));

  const save = async () => {
    if (fields.some((f) => !f.label.trim())) {
      toast.error(__("Every question needs a label.", "syncifyer-catalog-mode"));
      return;
    }
    if (fields.some((f) => f.type === "select" && !f.options.filter(Boolean).length)) {
      toast.error(__("A list question needs at least one choice.", "syncifyer-catalog-mode"));
      return;
    }
    setSaving(true);
    try {
      const { data } = await apiClient.post<{ fields: FormField[] }>(ApiEndpoints.settings, { fields });
      setSaved(data.fields);
      setFields(data.fields);
      toast.success(__("Form questions saved.", "syncifyer-catalog-mode"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card style={{ marginTop: 24 }}>
      <CardHeader
        title={__("Extra questions in the enquiry form", "syncifyer-catalog-mode")}
        description={__("Name, email, phone, quantity and message are always there. Add up to 10 more questions, such as “Company” or “Delivery city”.", "syncifyer-catalog-mode")}
      />
      <CardBody>
        <div className="synccm-stack">
          {fields.map((field, index) => (
            <div key={index} className="synccm-stack">
              <div className="synccm-fieldrow">
                <TextField value={field.label} maxLength={80} placeholder={__("Question", "syncifyer-catalog-mode")} aria-label={__("Question", "syncifyer-catalog-mode")} onChange={(e) => set(index, { label: e.target.value })} />
                <Select
                  value={field.type}
                  aria-label={__("Answer type", "syncifyer-catalog-mode")}
                  onValueChange={(v) => set(index, { type: v as FormField["type"] })}
                  items={[
                    { value: "text", label: __("Short text", "syncifyer-catalog-mode") },
                    { value: "textarea", label: __("Long text", "syncifyer-catalog-mode") },
                    { value: "number", label: __("Number", "syncifyer-catalog-mode") },
                    { value: "select", label: __("List of choices", "syncifyer-catalog-mode") },
                    { value: "checkbox", label: __("Tick box", "syncifyer-catalog-mode") },
                  ]}
                />
                <Checkbox label={__("Required", "syncifyer-catalog-mode")} checked={field.required} onCheckedChange={(required) => set(index, { required })} />
                <IconBtn label={__("Remove question", "syncifyer-catalog-mode")} icon={<Icon icon={IconDelete} size={18} />} danger onClick={() => setFields(fields.filter((_, i) => i !== index))} />
              </div>
              {field.type === "select" && (
                <TextField
                  value={field.options.join(", ")}
                  placeholder={__("Choices, separated by commas", "syncifyer-catalog-mode")}
                  aria-label={__("Choices, separated by commas", "syncifyer-catalog-mode")}
                  onChange={(e) => set(index, { options: e.target.value.split(",").map((o) => o.trimStart()) })}
                />
              )}
            </div>
          ))}
          {fields.length === 0 && <p className="synccm-muted">{__("No extra questions.", "syncifyer-catalog-mode")}</p>}
          <div className="synccm-row">
            <Button
              intent="outline"
              size="sm"
              disabled={fields.length >= MAX}
              leftIcon={<Icon icon={IconAdd} size={16} />}
              onClick={() => setFields([...fields, { id: "", label: "", type: "text", required: false, options: [] }])}
            >
              {__("Add question", "syncifyer-catalog-mode")}
            </Button>
            <span className="synccm-spacer" />
            <Button disabled={!dirty} loading={saving} onClick={() => void save()}>
              {__("Save questions", "syncifyer-catalog-mode")}
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default FormFields;
