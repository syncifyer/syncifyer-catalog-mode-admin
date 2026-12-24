import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
  IconAdd,
  IconArrowDownward,
  IconArrowUpward,
  IconMoreVert,
  PageHeader,
  PageLoading,
  Switch,
  toast,
} from "@syncifyer/react";
import apiClient from "src/api/axiosClient";
import IconBtn from "src/components/IconBtn";
import { ApiEndpoints } from "src/config/apiEndpoints";
import { useApiRequest } from "src/hooks/useApiRequest";
import { __, sprintf } from "src/i18n";
import type { OptionsResponse, Rule, RulesResponse } from "src/types/api";
import { ruleSentence, scheduleText } from "src/utils/ruleText";

const Rules = () => {
  const navigate = useNavigate();
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [max, setMax] = useState(50);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Rule | null>(null);

  const { loading } = useApiRequest<RulesResponse>({
    url: ApiEndpoints.rules,
    onSuccess: (data) => {
      setRules(data.rules);
      setMax(data.max);
    },
  });
  const { response: options } = useApiRequest<OptionsResponse>({ url: ApiEndpoints.lookupOptions });
  const roleLabel = (key: string) => options?.roles.find((r) => r.value === key)?.label ?? key;

  /** Rules are saved as one ordered list. */
  const save = async (next: Rule[], message: string) => {
    const previous = rules;
    setRules(next);
    setSaving(true);
    try {
      const { data } = await apiClient.put<RulesResponse>(ApiEndpoints.rules, { rules: next });
      setRules(data.rules);
      toast.success(message);
    } catch {
      setRules(previous);
    } finally {
      setSaving(false);
    }
  };

  const move = (index: number, by: number) => {
    if (!rules) return;
    const next = [...rules];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    void save(next, __("Order saved.", "syncifyer-catalog-mode"));
  };

  const toggle = (index: number, enabled: boolean) => {
    if (!rules) return;
    void save(
      rules.map((r, i) => (i === index ? { ...r, enabled } : r)),
      enabled ? __("Rule turned on.", "syncifyer-catalog-mode") : __("Rule turned off.", "syncifyer-catalog-mode"),
    );
  };

  const duplicate = (index: number) => {
    if (!rules) return;
    const copy = { ...rules[index], id: "", enabled: false, name: sprintf(__("%s (copy)", "syncifyer-catalog-mode"), rules[index].name || __("Rule", "syncifyer-catalog-mode")) };
    void save([...rules.slice(0, index + 1), copy, ...rules.slice(index + 1)], __("Rule copied. The copy is off.", "syncifyer-catalog-mode"));
  };

  const remove = async () => {
    if (!rules || !toDelete) return;
    await save(
      rules.filter((r) => r.id !== toDelete.id),
      __("Rule deleted.", "syncifyer-catalog-mode"),
    );
    setToDelete(null);
  };

  const add = () => navigate("/rules/new");

  if (loading && !rules) return <PageLoading />;
  const list = rules ?? [];

  return (
    <>
      <PageHeader
        title={__("Rules", "syncifyer-catalog-mode")}
        description={__("Each rule says who doesn’t see prices or the Add to cart button, on which products, and what they see instead. Rules are checked from the top; the first rule that fits a product wins.", "syncifyer-catalog-mode")}
        actions={
          <Button onClick={add} disabled={list.length >= max} leftIcon={<Icon icon={IconAdd} size={18} />}>
            {__("Add rule", "syncifyer-catalog-mode")}
          </Button>
        }
      />
      <div className="synccm-stack">
        {list.length > 0 && list.every((r) => !r.enabled) && (
          <Alert intent="info" title={__("All rules are off", "syncifyer-catalog-mode")}>
            {__("Turn a rule on with its switch. Until then, your store works as normal.", "syncifyer-catalog-mode")}
          </Alert>
        )}
        <Card>
          <CardBody>
            {list.length === 0 ? (
              <div className="synccm-stack">
                <p className="synccm-muted">{__("No rules yet. Add one to hide prices or the Add to cart button.", "syncifyer-catalog-mode")}</p>
                <div>
                  <Button onClick={add} leftIcon={<Icon icon={IconAdd} size={18} />}>
                    {__("Add rule", "syncifyer-catalog-mode")}
                  </Button>
                </div>
              </div>
            ) : (
              list.map((rule, index) => (
                <div className="synccm-rule" key={rule.id || index}>
                  <span className="synccm-rule__order" aria-hidden="true">
                    {index + 1}
                  </span>
                  <Switch
                    aria-label={sprintf(__("Turn “%s” on or off", "syncifyer-catalog-mode"), rule.name || __("Rule", "syncifyer-catalog-mode"))}
                    checked={rule.enabled}
                    disabled={saving}
                    onCheckedChange={(on) => toggle(index, on)}
                  />
                  <div className="synccm-rule__main">
                    <a
                      className="synccm-rule__name"
                      href={`#/rules/${rule.id}`}
                      onClick={(event) => {
                        event.preventDefault();
                        navigate(`/rules/${rule.id}`);
                      }}
                    >
                      {rule.name || __("Untitled rule", "syncifyer-catalog-mode")}
                    </a>{" "}
                    {!rule.enabled && (
                      <Badge size="sm" color="neutral">
                        {__("Off", "syncifyer-catalog-mode")}
                      </Badge>
                    )}{" "}
                    {scheduleText(rule) && (
                      <Badge size="sm" color="info">
                        {scheduleText(rule)}
                      </Badge>
                    )}
                    <div className="synccm-rule__summary">{ruleSentence(rule, roleLabel)}</div>
                  </div>
                  <IconBtn label={__("Move up", "syncifyer-catalog-mode")} icon={<Icon icon={IconArrowUpward} size={18} />} disabled={saving || index === 0} onClick={() => move(index, -1)} />
                  <IconBtn
                    label={__("Move down", "syncifyer-catalog-mode")}
                    icon={<Icon icon={IconArrowDownward} size={18} />}
                    disabled={saving || index === list.length - 1}
                    onClick={() => move(index, 1)}
                  />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button intent="ghost" size="sm" aria-label={__("Actions", "syncifyer-catalog-mode")}>
                        <Icon icon={IconMoreVert} size={18} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => navigate(`/rules/${rule.id}`)}>{__("Edit", "syncifyer-catalog-mode")}</DropdownMenuItem>
                      <DropdownMenuItem disabled={list.length >= max} onSelect={() => duplicate(index)}>
                        {__("Duplicate", "syncifyer-catalog-mode")}
                      </DropdownMenuItem>
                      <DropdownMenuItem intent="danger" onSelect={() => setToDelete(rule)}>
                        {__("Delete", "syncifyer-catalog-mode")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))
            )}
          </CardBody>
        </Card>
        <p className="synccm-muted">{__("Shop managers always see real prices. To check what shoppers see, use “Catalog Mode: preview as guest” in the admin bar on your shop.", "syncifyer-catalog-mode")}</p>
      </div>
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        intent="danger"
        title={__("Delete this rule?", "syncifyer-catalog-mode")}
        description={toDelete ? sprintf(__("“%s” will be deleted. Products it covered show prices again.", "syncifyer-catalog-mode"), toDelete.name || __("Rule", "syncifyer-catalog-mode")) : undefined}
        confirmLabel={__("Delete", "syncifyer-catalog-mode")}
        onConfirm={remove}
        loading={saving}
      />
    </>
  );
};

export default Rules;
