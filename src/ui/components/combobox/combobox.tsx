"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { XIcon } from "../../icons";
import { Highlight } from "../highlight";
import { Spinner } from "../spinner";
import { useIsMobile } from "../../hooks/useIsMobile";
import {
  ClearButton,
  CustomLeadingIcon,
  Empty,
  Field,
  FieldBox,
  GroupLabel,
  InlineListbox,
  LeadingIcon,
  TrailingSpinner,
  Listbox,
  Option,
  OptionDescription,
  OptionLabel,
  OptionText,
  Placement,
  Root,
  SelectedMark,
  TrailingIcon,
} from "./combobox.styles";
import type { ComboboxProps } from "./combobox.types";

const normalizeSearchText = (value: string): string =>
  value.trim().toLowerCase();

const compactSearchText = (value: string): string =>
  normalizeSearchText(value).replace(/\s+/g, "");

const Combobox = <TOption,>({
  options,
  value,
  onValueChange,
  getOptionLabel,
  getOptionValue,
  getOptionDescription,
  getOptionKeywords,
  id,
  placeholder = "Search...",
  emptyMessage = "No results found.",
  disabled = false,
  invalid = false,
  className,
  inputClassName,
  clearable = true,
  footer,
  "data-testid": dataTestId,
  getOptionDisabled,
  getOptionGroup,
  renderOption,
  filter = true,
  matchLabelOnly = false,
  onSearch,
  debounce = 300,
  onInputChange,
  minChars = 0,
  maxOptions,
  highlightMatches = false,
  openOnFocus = true,
  loading = false,
  loadingMessage = "Loading…",
  icon,
  fieldSize,
}: ComboboxProps<TOption>) => {
  const generatedId = useId();
  // On a phone the list opens inside the form, under its field, rather than
  // floating over the page: with the keyboard up the floating list had no
  // reliable room and could land on its own field and label.
  const inline = useIsMobile();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const clearingRef = useRef(false);
  const programmaticFocusRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const selectedOption = useMemo(
    () => options.find((option) => getOptionValue(option) === value) ?? null,
    [getOptionValue, options, value],
  );

  const selectedLabel = selectedOption ? getOptionLabel(selectedOption) : "";

  const listboxRef = useRef<HTMLDivElement | null>(null);
  const [dropdownRect, setDropdownRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (open && !inline && rootRef.current) {
      const measure = () => {
        const next = rootRef.current?.getBoundingClientRect();
        if (!next) return;
        // Keep the same object when nothing moved, so an unrelated scroll doesn't re-render the list.
        setDropdownRect((prev) =>
          prev &&
          prev.left === next.left &&
          prev.top === next.top &&
          prev.width === next.width &&
          prev.height === next.height
            ? prev
            : next,
        );
      };
      measure();

      // Scroll and resize events arrive many times per frame; measure once per frame.
      let frame = 0;
      const updateRect = (event?: Event) => {
        // The list scrolling inside itself doesn't move the field.
        if (event && listboxRef.current?.contains(event.target as Node)) return;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          measure();
        });
      };
      window.addEventListener("scroll", updateRect, true);
      window.addEventListener("resize", updateRect);

      // On mobile, listen to visualViewport changes (keyboard open/close)
      const vv = window.visualViewport;
      if (vv) {
        vv.addEventListener("resize", updateRect);
        vv.addEventListener("scroll", updateRect);
      }

      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", updateRect, true);
        window.removeEventListener("resize", updateRect);
        if (vv) {
          vv.removeEventListener("resize", updateRect);
          vv.removeEventListener("scroll", updateRect);
        }
      };
    } else {
      const handle = requestAnimationFrame(() => setDropdownRect(null));
      return () => cancelAnimationFrame(handle);
    }
  }, [open, inline]);

  // On a phone the keyboard eats half the screen, so a field left mid-form has
  // a sliver of room either side for its options. Once the keyboard has slid
  // up, scroll the field to the top of its container (keeping the label in
  // view via scroll-margin) so the list drops into the space beneath it.
  useEffect(() => {
    if (!open || !(inline || window.matchMedia("(pointer: coarse)").matches)) return;
    // A picker that narrows a list (in a phone search) is already at the top
    // of the page; scrolling it there would push the tabs off the screen.
    if (rootRef.current?.closest('[data-ui="phone-search"]')) return;
    const timer = window.setTimeout(() => {
      rootRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open, inline]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        (rootRef.current && rootRef.current.contains(target)) ||
        (listboxRef.current && listboxRef.current.contains(target))
      ) {
        return;
      }
      setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchText);
    const compactQuery = compactSearchText(searchText);

    if (!normalizedQuery || filter === false) {
      return options;
    }
    if (typeof filter === "function") {
      return options.filter((option) => filter(option, searchText));
    }

    return options.filter((option) => {
      const searchableText = [
        getOptionLabel(option),
        ...(matchLabelOnly ? [] : (getOptionKeywords?.(option) ?? [])),
      ].join(" ");
      const normalizedText = normalizeSearchText(searchableText);
      const compactText = compactSearchText(searchableText);

      return (
        normalizedText.includes(normalizedQuery) ||
        compactText.includes(compactQuery)
      );
    });
  }, [filter, getOptionKeywords, getOptionLabel, matchLabelOnly, options, searchText]);

  // What the list shows, in the order it shows it: capped at `maxOptions`, then
  // gathered under their headings, so the arrow keys walk the same order the eye does.
  const shownOptions = useMemo(() => {
    const capped = maxOptions != null ? filteredOptions.slice(0, maxOptions) : filteredOptions;
    if (!getOptionGroup) return capped;
    const groups = new Map<string, TOption[]>();
    for (const option of capped) {
      const name = getOptionGroup(option);
      const list = groups.get(name);
      if (list) list.push(option);
      else groups.set(name, [option]);
    }
    return [...groups.values()].flat();
  }, [filteredOptions, getOptionGroup, maxOptions]);

  const isDisabled = useCallback(
    (index: number) => {
      const option = shownOptions[index];
      return option === undefined || Boolean(getOptionDisabled?.(option));
    },
    [getOptionDisabled, shownOptions],
  );

  /** The nearest pickable option from `from`, going `step` (+1 down, -1 up); `fallback` if there is none. */
  const nearestEnabled = useCallback(
    (from: number, step: 1 | -1, fallback: number) => {
      for (let i = from; i >= 0 && i < shownOptions.length; i += step) {
        if (!isDisabled(i)) return i;
      }
      return fallback;
    },
    [isDisabled, shownOptions.length],
  );

  const inputValue = open ? searchText : selectedLabel;
  const shouldShowClear = clearable && !disabled && Boolean(inputValue);
  // Below `minChars` the list stays shut even though the field is "open" (focused and typing).
  const listShown = open && searchText.trim().length >= minChars;
  const activeIndex = (() => {
    if (shownOptions.length === 0) return -1;
    const start = Math.min(highlightedIndex, shownOptions.length - 1);
    const down = nearestEnabled(start, 1, -1);
    return down >= 0 ? down : nearestEnabled(start, -1, -1);
  })();

  // `onSearch` waits for typing to pause; the timer lives across renders.
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  });
  useEffect(
    () => () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    },
    [],
  );
  const typed = (text: string, wait: number) => {
    onInputChange?.(text);
    if (!onSearchRef.current) return;
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (wait <= 0) onSearchRef.current(text);
    else searchTimerRef.current = setTimeout(() => onSearchRef.current?.(text), wait);
  };

  const selectOption = useCallback(
    (option: TOption) => {
      onValueChange(getOptionValue(option), option);
      setSearchText(getOptionLabel(option));
      setOpen(false);
      if (document.activeElement !== inputRef.current) {
        programmaticFocusRef.current = true;
        inputRef.current?.focus();
      }
    },
    [getOptionLabel, getOptionValue, onValueChange],
  );

  const clearSelection = useCallback(() => {
    onValueChange("", null);
    setSearchText("");
    // Clearing is a search for nothing, straight away (no pause to wait for).
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    onInputChange?.("");
    onSearchRef.current?.("");
    setHighlightedIndex(0);
    setOpen(true);

    // Only set the clearing flag and trigger focus if the input isn't already focused.
    // This prevents clearingRef from getting "stuck" if onFocus doesn't fire.
    if (document.activeElement !== inputRef.current) {
      clearingRef.current = true;
      inputRef.current?.focus();
    }
  }, [onInputChange, onValueChange]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key === "Tab") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        // The first press only opens the list, on the first option, whatever was highlighted last time.
        setSearchText(selectedLabel);
        setHighlightedIndex(0);
        setOpen(true);
        return;
      }
      // Step from the option actually highlighted, past any that can't be picked.
      setHighlightedIndex(
        event.key === "ArrowDown"
          ? nearestEnabled(activeIndex + 1, 1, Math.max(activeIndex, 0))
          : nearestEnabled(activeIndex - 1, -1, Math.max(activeIndex, 0)),
      );
      return;
    }

    if (event.key === "Enter") {
      if (!listShown || activeIndex < 0) return;
      event.preventDefault();
      selectOption(shownOptions[activeIndex]);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
  };

  /**
   * Where the list sits. Trigger rect and `position: fixed` are both in
   * layout-viewport coordinates, but with the iOS keyboard up only the visual
   * viewport is on screen — and it's usually scrolled down inside the layout
   * one (offsetTop). Measuring free space against the visual viewport without
   * that offset made the list flip upward and land on top of its own input.
   */
  const placement = (rect: DOMRect): Placement => {
    const vv = window.visualViewport;
    const visibleTop = vv?.offsetTop ?? 0;
    const visibleBottom = visibleTop + (vv?.height ?? window.innerHeight);
    const spaceBelow = visibleBottom - rect.bottom - 8;
    const spaceAbove = rect.top - visibleTop - 8;
    if (spaceBelow < 160 && spaceAbove > spaceBelow) {
      // Open upward — anchor bottom to the top of the trigger
      return {
        left: rect.left,
        width: rect.width,
        bottom: document.documentElement.clientHeight - rect.top + 6,
        maxHeight: Math.max(spaceAbove - 6, 120),
      };
    }
    // Open downward — stop at the top of the keyboard
    return {
      left: rect.left,
      width: rect.width,
      top: rect.bottom + 6,
      maxHeight: Math.max(spaceBelow - 6, 120),
    };
  };

  const listItems = (
    <>
            {shownOptions.length > 0 ? (
              shownOptions.map((option, index) => {
                const optionValue = getOptionValue(option);
                const isSelected = optionValue === value;
                const isHighlighted = index === activeIndex;
                const optionDisabled = isDisabled(index);
                const group = getOptionGroup?.(option);
                const startsGroup = group !== undefined && (index === 0 || getOptionGroup?.(shownOptions[index - 1]) !== group);
                const label = getOptionLabel(option);

                return (
                  <Fragment key={optionValue}>
                    {startsGroup && <GroupLabel role="presentation">{group}</GroupLabel>}
                    <Option
                      variant="ghost"
                      id={`${inputId}-option-${index}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      aria-disabled={optionDisabled || undefined}
                      $highlighted={isHighlighted}
                      $selected={isSelected}
                      $disabled={optionDisabled}
                      onMouseEnter={() => {
                        if (!optionDisabled) setHighlightedIndex(index);
                      }}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        if (!optionDisabled) selectOption(option);
                      }}
                    >
                      {renderOption ? (
                        <OptionText>
                          {renderOption(option, {
                            selected: isSelected,
                            highlighted: isHighlighted,
                            disabled: optionDisabled,
                            query: searchText,
                          })}
                        </OptionText>
                      ) : (
                        <OptionText>
                          <OptionLabel>
                            {highlightMatches ? <Highlight text={label} query={searchText} /> : label}
                          </OptionLabel>
                          {getOptionDescription && (
                            <OptionDescription>{getOptionDescription(option)}</OptionDescription>
                          )}
                        </OptionText>
                      )}
                      {/* On the right, as in the Select dropdown. It used to sit
                          in a reserved slot on the left of every row, which left
                          a blank gutter on all the options that weren't selected. */}
                      {isSelected && <SelectedMark size={16} />}
                    </Option>
                  </Fragment>
                );
              })
            ) : (
              <Empty>{loading ? loadingMessage : emptyMessage}</Empty>
            )}
            {footer}
    </>
  );

  return (
    <Root
      data-ui="combobox"
      ref={rootRef}
      className={className}
      onBlur={(event) => {
        const nextFocusedElement = event.relatedTarget;
        if (
          nextFocusedElement instanceof Node &&
          (rootRef.current?.contains(nextFocusedElement) ||
            listboxRef.current?.contains(nextFocusedElement))
        ) {
          return;
        }
        setOpen(false);
      }}
    >
      <FieldBox>
      {icon === undefined ? (
        <LeadingIcon size={16} />
      ) : (
        icon !== null && <CustomLeadingIcon aria-hidden>{icon}</CustomLeadingIcon>
      )}
      <Field
        fieldSize={fieldSize}
        ref={inputRef}
        id={inputId}
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={listShown}
        aria-invalid={invalid}
        aria-busy={loading || undefined}
        aria-activedescendant={
          listShown && activeIndex >= 0 ? `${inputId}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        disabled={disabled}
        data-testid={dataTestId}
        placeholder={placeholder}
        value={inputValue}
        onFocus={() => {
          if (clearingRef.current) {
            clearingRef.current = false;
            return;
          }
          if (programmaticFocusRef.current) {
            programmaticFocusRef.current = false;
            return;
          }
          if (!openOnFocus) return;
          setSearchText(selectedLabel);
          setHighlightedIndex(0);
          setOpen(true);
        }}
        onChange={(event) => {
          setSearchText(event.target.value);
          typed(event.target.value, debounce);
          setHighlightedIndex(0);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className={inputClassName}
        $invalid={!!invalid}
        $withIcon={icon !== null}
      />
      {shouldShowClear && (
        <ClearButton
          variant="ghost"
          type="button"
          data-ui="combobox-clear"
          aria-label="Clear selection"
          onMouseDown={(event) => event.preventDefault()}
          onClick={clearSelection}
        >
          <XIcon size={16} />
        </ClearButton>
      )}
      {loading ? <TrailingSpinner aria-hidden><Spinner size="sm" /></TrailingSpinner> : <TrailingIcon size={16} data-ui="combobox-chevron" />}
      </FieldBox>

      {listShown && !disabled && inline && (
        <InlineListbox data-ui="combobox-listbox" ref={listboxRef} id={listboxId} role="listbox">
          {listItems}
        </InlineListbox>
      )}
      {listShown &&
        !disabled &&
        !inline &&
        dropdownRect &&
        createPortal(
          <Listbox
            data-ui="combobox-listbox"
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            $placement={placement(dropdownRect)}
          >
            {listItems}
          </Listbox>,
          document.body,
        )}
    </Root>
  );
};

export { Combobox };
