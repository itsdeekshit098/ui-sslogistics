import styled, { css } from "styled-components";
import { phone } from "../../tokens/tokens";
import { onPhone } from "../../styles/mixins";

/**
 * On a desktop this wrapper is invisible to layout (`display: contents`) and
 * the field shows as the page drew it. On a phone the field is folded away
 * until the top-bar icon opens it (or a search is in force), so the list
 * starts higher; open, it is the field and a round × that closes it, on one line.
 * (`onPhone` adds its own layer, so it sits outside the base block.)
 */
export const Root = styled.div`
  @layer ui {
    display: contents;
  }

  ${onPhone(css`
    &[data-open="false"] {
      display: none;
    }
    &[data-open="true"] {
      display: flex;
      /* The whole row, even inside a page's toolbar row shared with desktop buttons. */
      flex: 1 1 100%;
      width: 100%;
      min-width: 0;
      /* A vehicle picker's list opens under its field; the × stays by the field. */
      align-items: flex-start;
      gap: 0.5rem;
      animation: phone-search-in 160ms ease-out;
    }
    @media (prefers-reduced-motion: reduce) {
      &[data-open="true"] {
        animation: none;
      }
    }
    @keyframes phone-search-in {
      from {
        opacity: 0;
        translate: 0 -0.375rem;
      }
    }
  `)}
`;

export const Field = styled.div`
  @layer ui {
    display: contents;
  }

  ${onPhone(css`
    display: block;
    flex: 1;
    min-width: 0;
    /* Boxes a page draws round its field for the desktop (a padded band
       with a rule under it, a 24rem cap) give way here, so the field is
       the same full row on every list. */
    & div:not([data-ui="combobox"], [data-ui="combobox"] *):has([data-ui="input"], [data-ui="combobox"]) {
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
    }
    /* The × beside the field clears and closes; a second × inside would repeat it.
       A vehicle picker here reads as a search field: no chevron. */
    [data-ui="input-clear"],
    [data-ui="combobox-clear"],
    [data-ui="combobox-chevron"] {
      display: none;
    }
    /* Its list is a card of rows the full width of the row, under the × too,
       sitting on the page rather than floating over it. */
    [data-ui="combobox-listbox"] {
      margin-top: 0.5rem;
      margin-right: calc(-0.5rem - ${phone.tap} + 0.375rem);
      max-height: min(20rem, 45dvh, max(8rem, calc(var(--visible-height, 100dvh) - 9rem)));
      padding: 0.25rem 0;
      border-color: var(--border);
      border-radius: ${phone.radiusCard};
      background-color: var(--card);
      box-shadow: none;
    }
    [data-ui="combobox-listbox"] [role="option"] {
      min-height: ${phone.tap};
      border-radius: 0;
      padding-inline: 1rem;
      font-weight: 600;
    }
    [data-ui="combobox-listbox"] [role="option"] + [role="option"] {
      border-top: 1px solid var(--border);
    }
  `)}
`;

/** The round × beside the open field: clears the search and folds it away. */
export const Close = styled.button`
  @layer ui {
    display: none;
  }

  ${onPhone(css`
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: ${phone.tap};
    height: ${phone.tap};
    margin-top: calc((${phone.field} - ${phone.tap}) / 2);
    margin-right: -0.375rem;
    border: 0;
    border-radius: ${phone.radiusPill};
    background: none;
    color: var(--muted-foreground);
    cursor: pointer;
    transition: background-color 120ms ease-out;
    &:active {
      background-color: var(--muted);
    }
    &:focus-visible {
      outline: 2px solid var(--ring);
      outline-offset: -2px;
    }
  `)}
`;
