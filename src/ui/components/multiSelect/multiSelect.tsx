"use client";

import { useCallback, useEffect, useId, useState, type KeyboardEvent } from "react";
import { CheckIcon, ChevronDownIcon, XIcon } from "../../icons";
import { useControllableState } from "../../hooks/useControllableState";
import { Input } from "../input";
import { Popover } from "../popover";
import { Spinner } from "../spinner";
import {
  AllButton,
  Arrow,
  Clear,
  Description,
  List,
  Mark,
  Message,
  Option,
  OptionText,
  Root,
  Summary,
  Tools,
  Trigger,
} from "./multiSelect.styles";
import type { MultiSelectProps } from "./multiSelect.types";

const NONE: string[] = [];
const squash = (text: string) => text.toLowerCase().replace(/\s+/g, "");

/** Pick several from a list: a field that opens a searchable, tickable list. */
export function MultiSelect<TOption>({
  options,
  value,
  defaultValue = NONE,
  onValueChange,
  getOptionLabel,
  getOptionValue,
  getOptionDescription,
  getOptionDisabled,
  placeholder = "Select…",
  searchable = true,
  searchPlaceholder = "Search…",
  selectAll = true,
  clearable = true,
  maxLabels = 2,
  emptyMessage = "No results found.",
  loading = false,
  disabled = false,
  invalid = false,
  fieldSize = "default",
  className,
  "data-testid": testId,
  ...field
}: MultiSelectProps<TOption>) {
  const listId = useId();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: (next) =>
      onValueChange?.(next, options.filter((option) => next.includes(getOptionValue(option)))),
  });

  const shown = query ? options.filter((o) => squash(getOptionLabel(o)).includes(squash(query))) : options;
  const activeIndex = Math.min(active, Math.max(shown.length - 1, 0));
  const isOff = (option: TOption) => Boolean(getOptionDisabled?.(option));
  const labels = options.filter((o) => picked.includes(getOptionValue(o))).map(getOptionLabel);
  const summary =
    picked.length === 0 ? placeholder : labels.length <= maxLabels ? labels.join(", ") : `${labels.length} selected`;

  // "All" means everything the search is showing that can be picked.
  const pickable = shown.filter((o) => !isOff(o)).map(getOptionValue);
  const allPicked = pickable.length > 0 && pickable.every((v) => picked.includes(v));

  /** Keeps the picked values in the order of `options`, whatever order they were ticked in. */
  const keep = (wanted: Set<string>) => setPicked(options.map(getOptionValue).filter((v) => wanted.has(v)));

  const toggle = (option: TOption) => {
    if (isOff(option)) return;
    const next = new Set(picked);
    const v = getOptionValue(option);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    keep(next);
  };

  const toggleAll = () => {
    const next = new Set(picked);
    for (const v of pickable) {
      if (allPicked) next.delete(v);
      else next.add(v);
    }
    keep(next);
  };

  const openList = (next: boolean) => {
    setOpen(next);
    if (next) {
      setQuery("");
      setActive(0);
    }
  };

  const onKeys = (event: KeyboardEvent) => {
    const last = shown.length - 1;
    const move: Record<string, number> = {
      ArrowDown: activeIndex >= last ? 0 : activeIndex + 1,
      ArrowUp: activeIndex <= 0 ? last : activeIndex - 1,
      Home: 0,
      End: last,
    };
    if (event.key in move) {
      // Home and End stay with the text cursor while typing a search.
      if (searchable && (event.key === "Home" || event.key === "End")) return;
      event.preventDefault();
      setActive(Math.max(move[event.key], 0));
    } else if (event.key === "Enter" || (event.key === " " && !searchable)) {
      event.preventDefault();
      if (shown[activeIndex] !== undefined) toggle(shown[activeIndex]);
    } else if (event.key === "Tab") {
      setOpen(false);
      anchor?.focus();
    }
  };

  const activeId = shown.length ? `${listId}-${activeIndex}` : undefined;
  useEffect(() => {
    if (open && activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [open, activeId]);

  const focusList = useCallback((node: HTMLDivElement | null) => node?.focus({ preventScroll: true }), []);
  const showClear = clearable && picked.length > 0 && !disabled;

  return (
    <Root data-ui="multi-select" className={className}>
      <Trigger
        {...field}
        ref={setAnchor}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        data-testid={testId}
        $fieldSize={fieldSize}
        $invalid={invalid || Boolean(field["aria-invalid"])}
        onClick={() => openList(!open)}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            openList(true);
          }
        }}
      >
        <Summary $placeholder={picked.length === 0} $clearable={showClear}>{summary}</Summary>
        <Arrow aria-hidden>{loading ? <Spinner size="sm" /> : <ChevronDownIcon size={16} />}</Arrow>
      </Trigger>
      {showClear && (
        <Clear type="button" aria-label="Clear selection" onClick={() => setPicked([])}>
          <XIcon size={14} />
        </Clear>
      )}

      <Popover open={open} onOpenChange={setOpen} anchor={anchor} matchAnchorWidth role="presentation">
        {(searchable || selectAll) && (
          <Tools>
            {searchable && (
              <Input
                autoFocus
                fieldSize="sm"
                role="combobox"
                aria-expanded
                aria-controls={listId}
                aria-activedescendant={activeId}
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeys}
              />
            )}
            {selectAll && pickable.length > 0 && (
              <AllButton type="button" onClick={toggleAll}>
                {allPicked ? "Clear all" : "Select all"}
              </AllButton>
            )}
          </Tools>
        )}
        <List
          id={listId}
          role="listbox"
          aria-multiselectable
          aria-label={field["aria-label"] ?? placeholder}
          tabIndex={searchable ? -1 : 0}
          ref={searchable ? undefined : focusList}
          aria-activedescendant={searchable ? undefined : activeId}
          onKeyDown={searchable ? undefined : onKeys}
        >
          {shown.map((option, index) => {
            const v = getOptionValue(option);
            const on = picked.includes(v);
            return (
              <Option
                key={v}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={on}
                aria-disabled={isOff(option) || undefined}
                $active={index === activeIndex}
                $disabled={isOff(option)}
                onMouseEnter={() => setActive(index)}
                // Keeps focus where it is, so the keyboard carries on working.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => toggle(option)}
              >
                <Mark $on={on} aria-hidden>
                  {on && <CheckIcon size={12} />}
                </Mark>
                <OptionText>
                  {getOptionLabel(option)}
                  {getOptionDescription && <Description>{getOptionDescription(option)}</Description>}
                </OptionText>
              </Option>
            );
          })}
        </List>
        {shown.length === 0 && <Message>{loading ? <Spinner size="sm" /> : emptyMessage}</Message>}
      </Popover>
    </Root>
  );
}
