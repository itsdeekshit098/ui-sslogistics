"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Chip } from "@ui/components/chip";
import { Input } from "@ui/components/input";
import { SearchIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { EmptyState } from "@ui/patterns/emptyState";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { SEARCH_SCOPES, type SearchScopeId } from "./searchPage.constants";
import { scopesFor, searchHref } from "./searchPage.utils";
import { Note, Page, Scopes, SearchRow } from "./searchPage.styled";

/**
 * The phone Search screen, opened from Home's search box: type, pick a list
 * (Trips, Vehicles, …, only those the role can open), and Search opens that
 * list already searched. Each row below is a shortcut to search that list.
 */
export function SearchPage() {
  const router = useRouter();
  const { userRole } = useAuth();
  const scopes = scopesFor(userRole as UserRole | null);
  const [query, setQuery] = useState("");
  // A list's own search button opens this screen with that list picked (`?in=trips`).
  const wanted = useSearchParams()?.get("in") ?? null;
  const [scopeId, setScopeId] = useState<SearchScopeId | null>(
    SEARCH_SCOPES.some((s) => s.id === wanted) ? (wanted as SearchScopeId) : null,
  );
  const scope = scopes.find((s) => s.id === scopeId) ?? scopes[0];

  const go = (href: string) => {
    const target = searchHref(href, query);
    router.push(target ?? href);
  };

  // Home shows no search box to such a role; this is for the address typed in.
  if (userRole && scopes.length === 0) {
    return (
      <Page data-testid="search-page">
        <EmptyState
          icon={SearchIcon}
          title="Nothing to search"
          description="Your account has no lists to search."
        />
      </Page>
    );
  }

  return (
    <Page data-testid="search-page">
      <SearchRow
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (scope) go(scope.href);
        }}
      >
        <Input
          type="search"
          aria-label="Search"
          placeholder={scope ? `Search ${scope.label.toLowerCase()}` : "Search"}
          icon={<SearchIcon />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={100}
          enterKeyHint="search"
          autoFocus
          data-testid="search-input"
          // The top bar's back arrow leaves; × only empties the box.
          clearable
        />
      </SearchRow>

      {scopes.length > 0 && (
        <Scopes role="radiogroup" aria-label="Search in">
          {scopes.map((s) => (
            <Chip
              key={s.id}
              role="radio"
              aria-checked={s.id === scope?.id}
              selected={s.id === scope?.id}
              onClick={() => setScopeId(s.id)}
              data-testid={`search-scope-${s.id}`}
            >
              {s.label}
            </Chip>
          ))}
        </Scopes>
      )}

      {scope && <Note>{scope.hint}. Press Search to open {scope.label} with what you typed.</Note>}

      <SectionCard title="Search in" variant="list">
        {scopes.map((s) => (
          <ListRow
            key={s.id}
            icon={<s.icon />}
            title={s.label}
            lines={[query.trim() ? `“${query.trim()}”` : s.hint]}
            href={searchHref(s.href, query) ?? s.href}
            linkAs={Link}
            testId={`search-go-${s.id}`}
          />
        ))}
      </SectionCard>
    </Page>
  );
}
