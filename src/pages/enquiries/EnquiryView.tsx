import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Icon,
  IconMail,
  IconOpenInNew,
  PageHeader,
  PageLoading,
  Select,
  Textarea,
  toast,
} from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __, sprintf } from "src/i18n";
import type { Enquiry, EnquiryStatus } from "src/types/api";
import { formatDate, statusColor, statusLabel } from "src/utils/enquiry";

const EnquiryView = () => {
  const navigate = useNavigate();
  const id = Number(useParams().id);
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { loading, error } = useApiRequest<Enquiry>({
    url: ApiEndpoints.enquiry(id),
    triggerDeps: [id],
    onSuccess: useCallback((data: Enquiry) => {
      setEnquiry(data);
      setNotes(data.notes);
    }, []),
  });

  const update = async (patch: Partial<Pick<Enquiry, "status" | "notes">>, message: string) => {
    setSaving(true);
    try {
      const { data } = await apiClient.put<Enquiry>(ApiEndpoints.enquiry(id), patch);
      setEnquiry(data);
      setNotes(data.notes);
      toast.success(message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await apiClient.delete(ApiEndpoints.enquiry(id));
      toast.success(__("Enquiry deleted.", "syncifyer-catalog-mode"));
      navigate("/enquiries");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !enquiry) return <PageLoading />;
  if (!enquiry) {
    return (
      <>
        <PageHeader title={__("Enquiry", "syncifyer-catalog-mode")} back={{ label: __("Enquiries", "syncifyer-catalog-mode"), href: "#/enquiries" }} />
        {error ? <Alert intent="danger" title={__("This enquiry was not found.", "syncifyer-catalog-mode")} /> : null}
      </>
    );
  }

  const subject = sprintf(__("Your enquiry about %s", "syncifyer-catalog-mode"), enquiry.product_name);
  const mailto = `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(subject)}`;
  const greeting = sprintf(__("Hi %1$s, thank you for your enquiry about %2$s.", "syncifyer-catalog-mode"), enquiry.name, enquiry.product_name);
  const whatsapp = enquiry.whatsapp ? `https://wa.me/${enquiry.whatsapp}?text=${encodeURIComponent(greeting)}` : "";

  return (
    <>
      <PageHeader
        title={sprintf(__("Enquiry from %s", "syncifyer-catalog-mode"), enquiry.name)}
        description={formatDate(enquiry.created_at)}
        back={{ label: __("Enquiries", "syncifyer-catalog-mode"), href: "#/enquiries" }}
        actions={
          <div className="synccm-row">
            <Button asChild leftIcon={<Icon icon={IconMail} size={18} />} onClick={() => enquiry.status === "new" && void update({ status: "replied" }, __("Marked as replied.", "syncifyer-catalog-mode"))}>
              <a href={mailto}>{__("Reply by email", "syncifyer-catalog-mode")}</a>
            </Button>
            {whatsapp && (
              <Button intent="outline" asChild onClick={() => enquiry.status === "new" && void update({ status: "replied" }, __("Marked as replied.", "syncifyer-catalog-mode"))}>
                <a href={whatsapp} target="_blank" rel="noreferrer">
                  {__("Reply on WhatsApp", "syncifyer-catalog-mode")}
                </a>
              </Button>
            )}
          </div>
        }
      />
      <div className="synccm-stack">
        <Card>
          <CardHeader
            title={enquiry.product_name}
            action={
              <Badge color={statusColor(enquiry.status)}>{statusLabel(enquiry.status)}</Badge>
            }
          />
          <CardBody>
            <dl className="synccm-dl">
              <dt>{__("Quantity", "syncifyer-catalog-mode")}</dt>
              <dd>{enquiry.qty}</dd>
              <dt>{__("Name", "syncifyer-catalog-mode")}</dt>
              <dd>{enquiry.name}</dd>
              <dt>{__("Email", "syncifyer-catalog-mode")}</dt>
              <dd>
                <a href={mailto}>{enquiry.email}</a>
              </dd>
              {enquiry.phone && (
                <>
                  <dt>{__("Phone", "syncifyer-catalog-mode")}</dt>
                  <dd>
                    <a href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}>{enquiry.phone}</a>
                  </dd>
                </>
              )}
              {enquiry.fields.map((f) => (
                <FieldRow key={f.label} label={f.label} value={f.value} />
              ))}
              <dt>{__("Message", "syncifyer-catalog-mode")}</dt>
              <dd>{enquiry.message || <span className="synccm-muted">{__("No message", "syncifyer-catalog-mode")}</span>}</dd>
              {enquiry.page_url && (
                <>
                  <dt>{__("Sent from", "syncifyer-catalog-mode")}</dt>
                  <dd>
                    <a href={enquiry.page_url} target="_blank" rel="noreferrer">
                      {enquiry.page_url}
                    </a>
                  </dd>
                </>
              )}
            </dl>
            <div className="synccm-row" style={{ marginTop: 16 }}>
              {enquiry.product_url && (
                <Button size="sm" intent="ghost" asChild leftIcon={<Icon icon={IconOpenInNew} size={16} />}>
                  <a href={enquiry.product_url} target="_blank" rel="noreferrer">
                    {__("View product", "syncifyer-catalog-mode")}
                  </a>
                </Button>
              )}
              {enquiry.product_edit && (
                <Button size="sm" intent="ghost" asChild>
                  <a href={enquiry.product_edit}>{__("Edit product", "syncifyer-catalog-mode")}</a>
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={__("Status and notes", "syncifyer-catalog-mode")} description={__("Notes are private – the shopper never sees them.", "syncifyer-catalog-mode")} />
          <CardBody>
            <div className="synccm-stack">
              <div className="synccm-field synccm-field--narrow">
                <span className="synccm-field__label">{__("Status", "syncifyer-catalog-mode")}</span>
                <Select
                  value={enquiry.status}
                  disabled={saving}
                  onValueChange={(v) => void update({ status: v as EnquiryStatus }, __("Status saved.", "syncifyer-catalog-mode"))}
                  items={[
                    { value: "new", label: __("New", "syncifyer-catalog-mode") },
                    { value: "replied", label: __("Replied", "syncifyer-catalog-mode") },
                    { value: "closed", label: __("Closed", "syncifyer-catalog-mode") },
                  ]}
                />
              </div>
              <label className="synccm-field">
                <span className="synccm-field__label">{__("Private notes", "syncifyer-catalog-mode")}</span>
                <Textarea value={notes} rows={4} maxLength={5000} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <div className="synccm-row">
                <Button disabled={saving || notes === enquiry.notes} loading={saving} onClick={() => void update({ notes }, __("Notes saved.", "syncifyer-catalog-mode"))}>
                  {__("Save notes", "syncifyer-catalog-mode")}
                </Button>
                <span className="synccm-spacer" />
                <Button intent="dangerGhost" onClick={() => setConfirmDelete(true)}>
                  {__("Delete enquiry", "syncifyer-catalog-mode")}
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        intent="danger"
        title={__("Delete this enquiry?", "syncifyer-catalog-mode")}
        description={__("It is removed for good. This can’t be undone.", "syncifyer-catalog-mode")}
        confirmLabel={__("Delete", "syncifyer-catalog-mode")}
        onConfirm={remove}
        loading={saving}
      />
    </>
  );
};

const FieldRow = ({ label, value }: { label: string; value: string }) => (
  <>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </>
);

export default EnquiryView;
