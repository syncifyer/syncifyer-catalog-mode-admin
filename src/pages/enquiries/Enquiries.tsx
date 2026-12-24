import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  CardBody,
  Checkbox,
  ConfirmDialog,
  Icon,
  IconDownload,
  PageHeader,
  PageLoading,
  Pagination,
  Tab,
  TabList,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TextField,
  toast,
} from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __, _n, sprintf } from "src/i18n";
import type { EnquiriesResponse, EnquiryStatus } from "src/types/api";
import { downloadText, formatDate, statusColor, statusLabel } from "src/utils/enquiry";

const PER_PAGE = 20;

const Enquiries = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useSearchParams();
  const status = (query.get("status") ?? "") as EnquiryStatus | "";
  const page = Math.max(1, Number(query.get("page") ?? 1));
  const [search, setSearch] = useState(query.get("search") ?? "");
  const [selected, setSelected] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const params = { status, page, per_page: PER_PAGE, search: query.get("search") ?? "" };
  const { response, loading, refetch } = useApiRequest<EnquiriesResponse>({
    url: ApiEndpoints.enquiries,
    params,
    triggerDeps: [status, page, query.get("search")],
  });

  useEffect(() => setSelected([]), [status, page]);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(query);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    setQuery(next);
  };

  // Search after a short pause in typing.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if ((query.get("search") ?? "") !== search.trim()) update({ search: search.trim() });
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const bulk = async (action: EnquiryStatus | "delete") => {
    setBusy(true);
    try {
      const { data } = await apiClient.post<{ done: number }>(ApiEndpoints.enquiriesBulk, { ids: selected, action });
      toast.success(action === "delete" ? sprintf(_n("%d enquiry deleted.", "%d enquiries deleted.", data.done, "syncifyer-catalog-mode"), data.done) : sprintf(_n("%d enquiry updated.", "%d enquiries updated.", data.done, "syncifyer-catalog-mode"), data.done));
      setSelected([]);
      setConfirmDelete(false);
      await refetch();
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = async () => {
    setBusy(true);
    try {
      const { data } = await apiClient.get<{ filename: string; csv: string; count: number }>(ApiEndpoints.enquiriesExport, {
        params: { status, search: query.get("search") ?? "" },
      });
      downloadText(data.filename, data.csv, "text/csv");
      toast.success(sprintf(_n("%d enquiry exported.", "%d enquiries exported.", data.count, "syncifyer-catalog-mode"), data.count));
    } finally {
      setBusy(false);
    }
  };

  const items = response?.items ?? [];
  const counts = response?.counts;
  const pageCount = Math.max(1, Math.ceil((response?.total ?? 0) / PER_PAGE));
  const allSelected = items.length > 0 && items.every((e) => selected.includes(e.id));
  const tabLabel = (label: string, key: EnquiryStatus | "all") => (counts ? `${label} (${counts[key]})` : label);

  return (
    <>
      <PageHeader
        title={__("Enquiries", "syncifyer-catalog-mode")}
        description={__("Questions shoppers sent with the enquiry form. Reply by email or WhatsApp, then mark them as replied.", "syncifyer-catalog-mode")}
        actions={
          <Button intent="outline" loading={busy} onClick={() => void exportCsv()} leftIcon={<Icon icon={IconDownload} size={18} />}>
            {__("Export CSV", "syncifyer-catalog-mode")}
          </Button>
        }
      />
      <div className="synccm-stack">
        <Tabs value={status || "all"} onValueChange={(v) => update({ status: v === "all" ? "" : v })}>
          <TabList aria-label={__("Filter by status", "syncifyer-catalog-mode")}>
            <Tab value="all">{tabLabel(__("All", "syncifyer-catalog-mode"), "all")}</Tab>
            <Tab value="new">{tabLabel(__("New", "syncifyer-catalog-mode"), "new")}</Tab>
            <Tab value="replied">{tabLabel(__("Replied", "syncifyer-catalog-mode"), "replied")}</Tab>
            <Tab value="closed">{tabLabel(__("Closed", "syncifyer-catalog-mode"), "closed")}</Tab>
          </TabList>
        </Tabs>
        <div className="synccm-toolbar">
          <div className="synccm-toolbar-search">
            <TextField
              type="search"
              value={search}
              placeholder={__("Search name, email, phone, product…", "syncifyer-catalog-mode")}
              aria-label={__("Search enquiries", "syncifyer-catalog-mode")}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {selected.length > 0 && (
            <div className="synccm-row">
              <span className="synccm-muted">{sprintf(__("%d selected", "syncifyer-catalog-mode"), selected.length)}</span>
              <Button size="sm" intent="outline" disabled={busy} onClick={() => void bulk("replied")}>
                {__("Mark as replied", "syncifyer-catalog-mode")}
              </Button>
              <Button size="sm" intent="outline" disabled={busy} onClick={() => void bulk("closed")}>
                {__("Mark as closed", "syncifyer-catalog-mode")}
              </Button>
              <Button size="sm" intent="outline" disabled={busy} onClick={() => void bulk("new")}>
                {__("Mark as new", "syncifyer-catalog-mode")}
              </Button>
              <Button size="sm" intent="dangerGhost" disabled={busy} onClick={() => setConfirmDelete(true)}>
                {__("Delete", "syncifyer-catalog-mode")}
              </Button>
            </div>
          )}
        </div>
        {loading && !response ? (
          <PageLoading />
        ) : (
          <Card>
            <CardBody>
              <div className="synccm-scroll">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Checkbox
                          aria-label={__("Select all", "syncifyer-catalog-mode")}
                          checked={allSelected}
                          indeterminate={!allSelected && selected.length > 0}
                          onCheckedChange={(on) => setSelected(on ? items.map((e) => e.id) : [])}
                        />
                      </TableHead>
                      <TableHead>{__("Date", "syncifyer-catalog-mode")}</TableHead>
                      <TableHead>{__("Product", "syncifyer-catalog-mode")}</TableHead>
                      <TableHead>{__("From", "syncifyer-catalog-mode")}</TableHead>
                      <TableHead>{__("Qty", "syncifyer-catalog-mode")}</TableHead>
                      <TableHead>{__("Status", "syncifyer-catalog-mode")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableEmpty
                        title={query.get("search") || status ? __("No enquiries match", "syncifyer-catalog-mode") : __("No enquiries yet", "syncifyer-catalog-mode")}
                        description={__("When shoppers send the enquiry form, their questions show up here and you get an email.", "syncifyer-catalog-mode")}
                      />
                    ) : (
                      items.map((e) => (
                        <TableRow key={e.id}>
                          <TableCell>
                            <Checkbox
                              aria-label={sprintf(__("Select enquiry %d", "syncifyer-catalog-mode"), e.id)}
                              checked={selected.includes(e.id)}
                              onCheckedChange={(on) => setSelected((s) => (on ? [...s, e.id] : s.filter((x) => x !== e.id)))}
                            />
                          </TableCell>
                          <TableCell>
                            <a
                              href={`#/enquiries/${e.id}`}
                              onClick={(event) => {
                                event.preventDefault();
                                navigate(`/enquiries/${e.id}`);
                              }}
                            >
                              {formatDate(e.created_at)}
                            </a>
                          </TableCell>
                          <TableCell>{e.product_name}</TableCell>
                          <TableCell>
                            <div>{e.name}</div>
                            <div className="synccm-muted">{e.email}</div>
                          </TableCell>
                          <TableCell>{e.qty}</TableCell>
                          <TableCell>
                            <Badge size="sm" color={statusColor(e.status)}>
                              {statusLabel(e.status)}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {pageCount > 1 && (
                <div className="synccm-footer">
                  <span className="synccm-muted">{sprintf(_n("%d enquiry", "%d enquiries", response?.total ?? 0, "syncifyer-catalog-mode"), response?.total ?? 0)}</span>
                  <Pagination pageIndex={page - 1} pageCount={pageCount} onPageChange={(i) => update({ page: String(i + 1) })} />
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        intent="danger"
        title={__("Delete the selected enquiries?", "syncifyer-catalog-mode")}
        description={__("They are removed for good. This can’t be undone.", "syncifyer-catalog-mode")}
        confirmLabel={__("Delete", "syncifyer-catalog-mode")}
        onConfirm={() => bulk("delete")}
        loading={busy}
      />
    </>
  );
};

export default Enquiries;
