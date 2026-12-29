import { useEffect } from "react";
import { visibleArea } from "../utils/visibleArea";

/** Less than this is a browser bar or a hardware keyboard's strip, not an on-screen keyboard. */
const KEYBOARD_FROM = 100;
/** With less room than this above the keyboard, a dialog scrolls as one piece instead of keeping its title and buttons in place. */
const TIGHT_BELOW = 340;
/** Kept clear around the field being typed in: its label above, a little air below. */
const ROOM_ABOVE = 32;
const ROOM_BELOW = 12;

const NOT_TYPED = /^(?:button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/;

/** The field being typed in, or null: only then is a keyboard up. */
function typedIn(): HTMLElement | null {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement) return NOT_TYPED.test(el.type) || el.readOnly ? null : el;
  if (el instanceof HTMLTextAreaElement) return el;
  return el instanceof HTMLElement && el.isContentEditable ? el : null;
}

function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
    if (up.scrollHeight > up.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(up).overflowY)) return up;
  }
  return null;
}

/** Scrolls the field's own list or form, never the page behind it, until the field is clear of the keyboard. */
function reveal(field: HTMLElement, top: number, bottom: number) {
  const scroller = scrollerOf(field);
  if (!scroller) return;
  const box = scroller.getBoundingClientRect();
  const from = Math.max(top, box.top);
  const to = Math.min(bottom, box.bottom);
  const at = field.getBoundingClientRect();
  // On a phone held sideways hardly a line is left: the label gives way to the field.
  const above = Math.min(ROOM_ABOVE, Math.max(4, to - from - ROOM_BELOW - Math.min(at.height, 48)));
  if (at.top < from + above) scroller.scrollTop -= from + above - at.top;
  else if (at.bottom > to - ROOM_BELOW) {
    // A tall field shows its start rather than its end.
    scroller.scrollTop += Math.min(at.bottom - (to - ROOM_BELOW), at.top - (from + above));
  }
}

/**
 * Tells the styles how much of the screen the on-screen keyboard leaves.
 *
 * A phone's keyboard slides over the page without making it any smaller, so
 * anything fixed to the bottom (every sheet) would be behind it. While a field
 * is being typed in, `<html>` carries `data-keyboard` ("open", or "tight" when
 * little is left) and three lengths:
 *
 *   --keyboard        what the keyboard covers, up from the screen's bottom edge
 *   --visible-top     where the visible part starts (iPhones push the page up)
 *   --visible-height  how tall the visible part is
 *
 * `aboveKeyboard` in styles/keyboard.ts turns them into a sheet that fits.
 * Used once, at the root of the app.
 */
export function useKeyboardRoom() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;

    // Where fixed things really are: the home-screen app's page height is not the
    // screen's, and an iPhone moves them all when it pushes the page up.
    const edge = document.createElement("div");
    edge.setAttribute("aria-hidden", "true");
    edge.style.cssText = "position:fixed;top:0;bottom:0;left:0;width:0;visibility:hidden;pointer-events:none";
    document.body.append(edge);

    let frame = 0;
    const clear = () => {
      if (!root.dataset.keyboard) return;
      delete root.dataset.keyboard;
      for (const name of ["--keyboard", "--visible-top", "--visible-height"]) root.style.removeProperty(name);
    };
    const measure = () => {
      frame = 0;
      const field = typedIn();
      const fixed = edge.getBoundingClientRect();
      // Zoomed in with two fingers, the visible part is small for another reason.
      if (!field || vv.scale > 1.05 || fixed.bottom - fixed.top - vv.height < KEYBOARD_FROM) return clear();
      const visible = visibleArea();
      root.dataset.keyboard = vv.height < TIGHT_BELOW ? "tight" : "open";
      root.style.setProperty("--keyboard", `${Math.max(0, Math.round(fixed.bottom - visible.bottom))}px`);
      root.style.setProperty("--visible-top", `${Math.max(0, Math.round(visible.top - fixed.top))}px`);
      root.style.setProperty("--visible-height", `${Math.max(0, Math.round(vv.height))}px`);
      reveal(field, visible.top, visible.bottom);
    };
    const later = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    vv.addEventListener("resize", later);
    vv.addEventListener("scroll", later);
    window.addEventListener("scroll", later);
    document.addEventListener("focusin", later);
    document.addEventListener("focusout", later);
    // A shorter or longer list of matches can move the field.
    document.addEventListener("input", later);
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", later);
      vv.removeEventListener("scroll", later);
      window.removeEventListener("scroll", later);
      document.removeEventListener("focusin", later);
      document.removeEventListener("focusout", later);
      document.removeEventListener("input", later);
      edge.remove();
      clear();
    };
  }, []);
}
