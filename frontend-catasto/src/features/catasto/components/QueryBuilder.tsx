import { useCallback } from "react";
import { Plus, Trash2, FolderPlus } from "lucide-react";
import {
  AST_MAX_DEPTH,
  FIELD_REGISTRY,
  NO_VALUE_OPERATORS,
  getField,
  type Operator,
  type QueryCondition,
  type QueryGroup,
  type QueryNode,
} from "@catasto/shared";
import type { OptionsByKey } from "../lib/query-describe";
import { fieldLabel, operatorLabel, useLanguage, useT } from "../../../i18n";
import { FIELD_TERMS } from "../../../i18n/glossary";
import GlossaryTerm from "../../glossary/GlossaryTerm";
import { queryBuilderMessages } from "./QueryBuilder.messages";

interface QueryBuilderProps {
  value: QueryGroup;
  onChange: (next: QueryGroup) => void;
  options: OptionsByKey;
}

const DEFAULT_FIELD = FIELD_REGISTRY[0];

const newCondition = (): QueryCondition => ({
  kind: "condition",
  field: DEFAULT_FIELD.key,
  operator: DEFAULT_FIELD.operators[0],
  value: "",
});

const newGroup = (): QueryGroup => ({ kind: "group", op: "AND", children: [newCondition()] });

/**
 * Sostituisce il nodo all'indice `path` producendo un nuovo albero.
 * Aggiornamento immutabile: l'AST finisce in una queryKey di React Query, che
 * confronta per valore — mutarlo in place non farebbe ripartire la ricerca.
 */
function updateAt(node: QueryGroup, path: number[], updater: (n: QueryNode) => QueryNode | null): QueryGroup {
  const [index, ...rest] = path;
  const children = [...node.children];

  if (rest.length === 0) {
    const next = updater(children[index]);
    if (next === null) children.splice(index, 1);
    else children[index] = next;
  } else {
    const child = children[index];
    if (child.kind !== "group") return node;
    children[index] = updateAt(child, rest, updater);
  }

  return { ...node, children };
}

const selectClasses =
  "min-h-10 bg-bg-card border border-border-strong text-text-main text-xs md:text-sm rounded-ui px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary transition-colors";
const inputClasses = `${selectClasses} min-w-0 flex-1`;

export default function QueryBuilder({ value, onChange, options }: QueryBuilderProps) {
  const update = useCallback(
    (path: number[], updater: (n: QueryNode) => QueryNode | null) =>
      onChange(updateAt(value, path, updater)),
    [value, onChange],
  );

  const addTo = useCallback(
    (path: number[], node: QueryNode) => {
      if (path.length === 0) {
        onChange({ ...value, children: [...value.children, node] });
        return;
      }
      onChange(
        updateAt(value, path, (target) =>
          target.kind === "group" ? { ...target, children: [...target.children, node] } : target,
        ),
      );
    },
    [value, onChange],
  );

  return (
    <GroupEditor
      group={value}
      path={[]}
      depth={1}
      options={options}
      onUpdate={update}
      onAdd={addTo}
      onToggleOp={(path, op) =>
        path.length === 0
          ? onChange({ ...value, op })
          : update(path, (n) => (n.kind === "group" ? { ...n, op } : n))
      }
      onToggleNot={(path, not) =>
        path.length === 0
          ? onChange({ ...value, not })
          : update(path, (n) => (n.kind === "group" ? { ...n, not } : n))
      }
    />
  );
}

interface GroupEditorProps {
  group: QueryGroup;
  path: number[];
  depth: number;
  options: OptionsByKey;
  onUpdate: (path: number[], updater: (n: QueryNode) => QueryNode | null) => void;
  onAdd: (path: number[], node: QueryNode) => void;
  onToggleOp: (path: number[], op: "AND" | "OR") => void;
  onToggleNot: (path: number[], not: boolean) => void;
}

function GroupEditor({ group, path, depth, options, onUpdate, onAdd, onToggleOp, onToggleNot }: GroupEditorProps) {
  const t = useT(queryBuilderMessages);
  const isRoot = path.length === 0;
  // Il limite di annidamento è imposto anche dal backend: meglio non offrire
  // un pulsante che produrrebbe una query rifiutata.
  const canNest = depth < AST_MAX_DEPTH;

  return (
    <div
      className={
        isRoot
          ? "space-y-2.5"
          : "space-y-2.5 border border-border-base border-l-2 border-l-primary/60 rounded-ui px-3 md:px-4 py-3 bg-bg-card/80 shadow-xs"
      }
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="inline-flex rounded-ui bg-bg-subtle p-0.5 border border-border-base/60">
          {(["AND", "OR"] as const).map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => onToggleOp(path, op)}
              aria-pressed={group.op === op}
              className={`px-2.5 py-1 rounded-sm text-xs font-semibold small-caps transition-colors cursor-pointer ${
                group.op === op
                  ? "bg-bg-card text-primary shadow-xs"
                  : "text-text-accent hover:text-text-main"
              }`}
            >
              {op === "AND" ? t("all") : t("atLeastOne")}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-1.5 text-xs text-text-accent small-caps cursor-pointer">
          <input
            type="checkbox"
            checked={group.not === true}
            onChange={(e) => onToggleNot(path, e.target.checked)}
            className="accent-primary"
          />
          {t("exclude")}
        </label>

        <div className="ml-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAdd(path, newCondition())}
            className="inline-flex items-center gap-1 min-h-8 px-2 rounded-ui text-xs font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {t("condition")}
          </button>
          {canNest && (
            <button
              type="button"
              onClick={() => onAdd(path, newGroup())}
              className="inline-flex items-center gap-1 min-h-8 px-2 rounded-ui text-xs font-semibold text-text-accent hover:text-primary hover:bg-item-hover transition-colors cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" /> {t("group")}
            </button>
          )}
          {!isRoot && (
            <button
              type="button"
              onClick={() => onUpdate(path, () => null)}
              className="p-2 -m-1 rounded-ui text-text-accent hover:text-accent hover:bg-item-hover transition-colors cursor-pointer"
              title={t("removeGroup")}
              aria-label={t("removeGroup")}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {group.children.length === 0 ? (
        <p className="text-xs text-text-accent italic">
          {t("noConditions")}
        </p>
      ) : (
        group.children.map((child, index) =>
          child.kind === "group" ? (
            <GroupEditor
              key={index}
              group={child}
              path={[...path, index]}
              depth={depth + 1}
              options={options}
              onUpdate={onUpdate}
              onAdd={onAdd}
              onToggleOp={onToggleOp}
              onToggleNot={onToggleNot}
            />
          ) : (
            <ConditionEditor
              key={index}
              condition={child}
              options={options}
              onChange={(next) => onUpdate([...path, index], () => next)}
              onRemove={() => onUpdate([...path, index], () => null)}
            />
          ),
        )
      )}
    </div>
  );
}

interface ConditionEditorProps {
  condition: QueryCondition;
  options: OptionsByKey;
  onChange: (next: QueryCondition) => void;
  onRemove: () => void;
}

function ConditionEditor({ condition, options, onChange, onRemove }: ConditionEditorProps) {
  const t = useT(queryBuilderMessages);
  const { lang } = useLanguage();
  const field = getField(condition.field) ?? DEFAULT_FIELD;
  const label = fieldLabel(field.key, lang);
  const operator = condition.operator as Operator;
  const needsValue = !NO_VALUE_OPERATORS.includes(operator);
  const enumOptions = field.optionsKey ? (options[field.optionsKey] ?? []) : [];

  const handleFieldChange = (key: string) => {
    const next = getField(key) ?? DEFAULT_FIELD;
    // Cambiando campo l'operatore precedente può non essere più ammesso e il
    // valore appartiene a un dominio diverso: ripartiamo puliti.
    onChange({ kind: "condition", field: next.key, operator: next.operators[0], value: "" });
  };

  const handleOperatorChange = (nextOperator: Operator) => {
    if (nextOperator === "between") {
      onChange({ ...condition, operator: nextOperator, value: ["", ""] });
      return;
    }
    if (nextOperator === "in" || nextOperator === "not_in") {
      const current = Array.isArray(condition.value) ? condition.value : [];
      onChange({ ...condition, operator: nextOperator, value: current });
      return;
    }
    if (NO_VALUE_OPERATORS.includes(nextOperator)) {
      onChange({ kind: "condition", field: condition.field, operator: nextOperator });
      return;
    }
    const current = Array.isArray(condition.value) ? condition.value[0] : condition.value;
    onChange({ ...condition, operator: nextOperator, value: current ?? "" });
  };

  const range = Array.isArray(condition.value) ? condition.value : ["", ""];

  return (
    <div className="flex flex-wrap items-center gap-2 bg-bg-card border border-border-base rounded-ui px-3 py-2.5 shadow-xs">
      <select
        aria-label={t("field")}
        value={field.key}
        onChange={(e) => handleFieldChange(e.target.value)}
        className={selectClasses}
      >
        {FIELD_REGISTRY.map((f) => (
          <option key={f.key} value={f.key}>
            {fieldLabel(f.key, lang)}
          </option>
        ))}
      </select>
      {/* Il termine del campo scelto, se è un termine tecnico del catasto. */}
      {FIELD_TERMS[field.key] && <GlossaryTerm id={FIELD_TERMS[field.key]!} />}

      <select
        aria-label={t("operator")}
        value={operator}
        onChange={(e) => handleOperatorChange(e.target.value as Operator)}
        className={selectClasses}
      >
        {field.operators.map((op) => (
          <option key={op} value={op}>
            {operatorLabel(op, lang)}
          </option>
        ))}
      </select>

      {needsValue &&
        (operator === "between" ? (
          <div className="flex items-center gap-1 flex-1 min-w-[180px]">
            <input
              type="number"
              value={String(range[0] ?? "")}
              onChange={(e) => onChange({ ...condition, value: [e.target.value, range[1] ?? ""] })}
              aria-label={t("minAria", { field: label })}
              placeholder={t("min")}
              className={inputClasses}
            />
            <span className="text-text-accent">-</span>
            <input
              type="number"
              value={String(range[1] ?? "")}
              onChange={(e) => onChange({ ...condition, value: [range[0] ?? "", e.target.value] })}
              aria-label={t("maxAria", { field: label })}
              placeholder={t("max")}
              className={inputClasses}
            />
          </div>
        ) : operator === "in" || operator === "not_in" ? (
          <select
            multiple
            aria-label={t("valuesOf", { field: label })}
            value={(Array.isArray(condition.value) ? condition.value : []).map(String)}
            onChange={(e) =>
              onChange({
                ...condition,
                value: Array.from(e.target.selectedOptions, (o) => o.value),
              })
            }
            className={`${inputClasses} h-20`}
          >
            {enumOptions.map((o) => (
              <option key={String(o.id)} value={String(o.id)}>
                {o.label}
              </option>
            ))}
          </select>
        ) : enumOptions.length > 0 ? (
          <select
            aria-label={t("valueOf", { field: label })}
            value={String(condition.value ?? "")}
            onChange={(e) => onChange({ ...condition, value: e.target.value })}
            className={inputClasses}
          >
            <option value="">{t("select")}</option>
            {enumOptions.map((o) => (
              <option key={String(o.id)} value={String(o.id)}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={field.type === "number" ? "number" : "text"}
            value={String(condition.value ?? "")}
            onChange={(e) => onChange({ ...condition, value: e.target.value })}
            aria-label={t("valueOf", { field: label })}
            placeholder={t("valuePlaceholder")}
            className={inputClasses}
          />
        ))}

      <button
        type="button"
        onClick={onRemove}
        className="p-2 -m-1 text-text-accent hover:text-red-500 transition-colors ml-auto"
        title={t("removeCondition")}
        aria-label={t("removeCondition")}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
