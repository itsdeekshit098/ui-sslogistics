"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SearchIcon } from "@ui/icons";
import { Text } from "@ui/components/text";
import { useEscapeKey } from "@ui/hooks/useEscapeKey";
import { useOutsideClick } from "@ui/hooks/useOutsideClick";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { scopesFor, searchHref } from "@/components/searchPage";
import type { HeaderSearch } from "./desktopHeader.types";
import { isTyping, searchChoices } from "./desktopHeader.utils";
import { SearchInput } from "./searchInput";
import { KeyHint, Quiet, SearchButton, SearchForm, SearchLabel, SearchList, SearchPopup, SearchRow, SearchSlot, SearchWords, Strong } from "./desktopHeader.styled";

/**
 * The search box in the top bar. It searches one list at a time and opens
 * that list already searched, as the phone's Search does (decision 0032);
 * nothing here looks through everything at once. "/" opens it from anywhere
 * except a field, and arrows move between the box and the lists.
 */
export function SearchMenu({ onSearch }: { onSearch: (search: Omit<HeaderSearch, "n">) => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { userRole } = useAuth();
  const role = userRole as UserRole | null;
  const all = scopesFor(role);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const available = all.length > 0;

  const close = useCallback((focusButton: boolean) => {
    setOpen(false);
    if (focusButton) requestAnimationFrame(() => button.current?.focus({ preventScroll: true }));
  }, []);

  useEscapeKey(() => close(true), open);
  useOutsideClick([popup], () => close(false), open);

  useEffect(() => {
    if (!available) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      // Not while typing, and not behind an open pop-up.
      if (isTyping(e.target) || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [available]);

  if (!available) return null;

  const choices = searchChoices(role, query);
  const typed = query.trim().slice(0, 100);

  const go = (href: string) => {
    close(false);
    setQuery("");
    if (typed) onSearch({ path: href, query: typed });
    // Asking the list already open for nothing would only reload it.
    if (typed || pathname !== href) router.push(searchHref(href, typed) ?? href);
  };

  const move = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const stops = Array.from(popup.current?.querySelectorAll<HTMLElement>("input, a") ?? []);
    if (stops.length === 0) return;
    e.preventDefault();
    const at = stops.indexOf(document.activeElement as HTMLElement);
    stops[(at + (e.key === "ArrowDown" ? 1 : -1) + stops.length) % stops.length]?.focus();
  };

  return (
    <SearchSlot>
      <SearchButton ref={button} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} data-testid="header-search">
        <SearchIcon size={16} aria-hidden="true" />
        <SearchWords>Search {all.map((s) => s.label.toLowerCase()).join(", ")}</SearchWords>
        <KeyHint title="Press / to search" aria-hidden="true">
          /
        </KeyHint>
      </SearchButton>
      {open && (
        <SearchPopup ref={popup} role="dialog" aria-label="Search" onKeyDown={move} data-testid="header-search-popup">
          <SearchForm
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed) go(choices[0].href);
            }}
          >
            <SearchIcon size={18} aria-hidden="true" />
            <SearchInput value={query} onChange={setQuery} onClose={() => close(true)} />
          </SearchForm>
          <SearchList>
            {choices.map((s) => (
              <SearchRow
                key={s.id}
                href={searchHref(s.href, typed) ?? s.href}
                data-testid={`header-search-${s.id}`}
                onClick={(e) => {
                  // A new tab or window is the browser's business.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  go(s.href);
                }}
              >
                <s.icon size={18} aria-hidden="true" />
                <SearchLabel>
                  {typed ? (
                    <>
                      Search <Strong>“{typed}”</Strong> in {s.label}
                    </>
                  ) : (
                    <Text>{s.label}</Text>
                  )}
                </SearchLabel>
                <Quiet>{s.hint}</Quiet>
              </SearchRow>
            ))}
          </SearchList>
        </SearchPopup>
      )}
    </SearchSlot>
  );
}
