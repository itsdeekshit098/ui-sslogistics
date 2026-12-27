"use client";

import { Explain } from "@/components/loansPage/loansDesktop.styled";
import type { LookupOption } from "@/components/lookupSelect";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { FormField } from "@ui/components/formField";
import { Input } from "@ui/components/input";
import { Skeleton } from "@ui/components/skeleton";
import { CheckIcon, Trash2Icon, XIcon } from "@ui/icons";
import { EmptyState } from "@ui/patterns/emptyState";
import { ErrorState } from "@ui/patterns/errorState";
import { ListCard, ListHead } from "@ui/patterns/listCard";
import { RecordBox } from "@ui/patterns/recordParts";
import { RowMenu } from "@ui/patterns/rowMenu";
import { LISTS } from "./listSettings.constants";
import { AddRow, Grow, ListName, Names, Options, Panel, Split } from "./listSettingsDesktop.styled";

export interface ListSettingsDesktopProps {
  active: string;
  onActive: (key: string) => void;
  /** How many choices each list has, once known. */
  counts: Record<string, number>;
  options: LookupOption[];
  loading: boolean;
  loadError: string | null;
  onRetry: () => void;
  /** An add or a switch that was refused. */
  error: string | null;
  newLabel: string;
  onNewLabel: (text: string) => void;
  adding: boolean;
  onAdd: () => void;
  /** The choice being switched on or off. */
  busyId: number | null;
  onToggle: (option: LookupOption) => void;
  onDelete: (option: LookupOption) => void;
}

const stateWords = (option: LookupOption) => [option.is_system && "Built in", !option.is_active && "Turned off"].filter(Boolean).join(" · ");

/** The lists that forms pick from, on the wide Settings page. */
export function ListSettingsDesktop(p: ListSettingsDesktopProps) {
  const list = LISTS.find((l) => l.key === p.active) ?? LISTS[0];
  return (
    <ListCard>
      <ListHead title="Lists used in forms" />
      <Split>
        <Names role="group" aria-label="Lists">
          {LISTS.map((l) => (
            <ListName key={l.key} type="button" aria-pressed={l.key === p.active} onClick={() => p.onActive(l.key)} data-testid={`lists-${l.key}`}>
              <Grow>{l.name}</Grow>
              {p.counts[l.key]}
            </ListName>
          ))}
        </Names>
        <Panel>
          <Explain>You pick from these when you {list.use}. Built-in ones can be turned off, not deleted.</Explain>
          {p.loadError ? (
            <ErrorState title={`${list.name} did not load`} description={p.loadError} onRetry={p.onRetry} retrying={p.loading} />
          ) : p.loading ? (
            <Options aria-busy="true" aria-label="Loading the list">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} block width="100%" height="3.5rem" />
              ))}
            </Options>
          ) : p.options.length === 0 ? (
            <EmptyState title="Nothing in this list yet" description="Add the first one below." />
          ) : (
            <Options>
              {p.options.map((option) => (
                <RecordBox
                  key={option.id}
                  data-testid={`lists-option-${option.id}`}
                  title={option.label}
                  sub={p.busyId === option.id ? "Saving…" : stateWords(option) || undefined}
                  action={
                    p.busyId === option.id ? undefined : (
                      <RowMenu
                        name={option.label}
                        items={[
                          { key: "toggle", label: option.is_active ? "Turn off" : "Turn on", icon: option.is_active ? <XIcon size={16} /> : <CheckIcon size={16} />, onSelect: () => p.onToggle(option) },
                          !option.is_system && { key: "delete", label: "Delete", icon: <Trash2Icon size={16} />, tone: "danger", onSelect: () => p.onDelete(option) },
                        ]}
                      />
                    )
                  }
                />
              ))}
            </Options>
          )}
          <AddRow>
            <FormField label="Add a new one" htmlFor="lists-new">
              <Input
                id="lists-new"
                placeholder="Name"
                maxLength={80}
                value={p.newLabel}
                disabled={p.adding}
                onChange={(e) => p.onNewLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.repeat) return;
                  e.preventDefault();
                  p.onAdd();
                }}
              />
            </FormField>
            <Button onClick={p.onAdd} loading={p.adding} disabled={!p.newLabel.trim() || p.loading}>
              Add
            </Button>
          </AddRow>
          {p.error && <Alert tone="danger">{p.error}</Alert>}
        </Panel>
      </Split>
    </ListCard>
  );
}
