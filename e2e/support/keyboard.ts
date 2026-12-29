import type { Page } from "@playwright/test";

/**
 * A pretend on-screen keyboard. A desktop browser never opens one, so without
 * this no test can see what a phone's keyboard covers.
 *
 * It behaves as an iPhone's does: while a text field has focus, a block covers
 * the bottom of the screen, the page itself stays exactly as tall as it was,
 * and only `visualViewport` says less is visible.
 *
 * Many browsers push the page up as well, to show the field, in one of two ways:
 * - 375px wide, as measured on an iPhone: Safari scrolls the whole window, so
 *   every rectangle moves and "bottom: 0" may end up right above the keyboard.
 * - 820px wide, as Chrome does: only what is seen moves, the rectangles stay.
 * Other widths are not pushed.
 */
export async function installKeyboard(page: Page) {
  await page.addInitScript(() => {
    const NOT_TYPED = /^(?:button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/;
    const typing = () => {
      const el = document.activeElement;
      return (el instanceof HTMLInputElement && !NOT_TYPED.test(el.type) && !el.readOnly) || el instanceof HTMLTextAreaElement;
    };
    const real = window.visualViewport!;
    // Tall screens lose about 40%, a phone on its side a little over half.
    const covered = () => (typing() ? Math.round(window.innerHeight * (window.innerHeight < 500 ? 0.54 : window.innerHeight < 700 ? 0.46 : 0.4)) : 0);
    const likeSafari = () => window.innerWidth === 375;
    // Never so far that a field near the top would leave the screen.
    let push = 0;
    const pushed = () => (typing() ? push : 0);
    const decidePush = () => {
      const top = (document.activeElement?.getBoundingClientRect().top ?? 0) + (likeSafari() ? moved : 0);
      const most = likeSafari() ? covered() : window.innerWidth === 820 ? covered() / 2 : 0;
      push = Math.round(Math.max(0, Math.min(most, top - 60)));
    };
    // Safari's window scroll: a transform on <html> moves the page and all that is fixed to it.
    let moved = 0;
    const scrollWindow = () => {
      moved = likeSafari() ? pushed() : 0;
      const { style } = document.documentElement;
      style.transform = moved ? `translateY(${-moved}px)` : "";
      style.height = moved ? `${window.innerHeight}px` : "";
    };
    Object.defineProperty(window, "scrollY", { get: () => moved });
    const fake = new EventTarget();
    Object.defineProperties(fake, {
      height: { get: () => window.innerHeight - covered() },
      width: { get: () => window.innerWidth },
      offsetTop: { get: pushed },
      offsetLeft: { get: () => 0 },
      pageTop: { get: pushed },
      scale: { get: () => 1 },
    });
    Object.defineProperty(window, "visualViewport", { get: () => fake });

    const block = document.createElement("div");
    block.id = "pretend-keyboard";
    block.setAttribute("aria-hidden", "true");
    block.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:0;z-index:2147483646;background:#6b7280";
    const move = () => {
      scrollWindow();
      if (!block.isConnected) document.documentElement.append(block);
      block.style.height = `${covered()}px`;
      // Where the keyboard's top edge falls on a page that was pushed up.
      block.style.transform = `translateY(${pushed()}px)`;
      block.dataset.top = String(pushed() - moved);
      fake.dispatchEvent(new Event("resize"));
    };
    // It slides up after the field has focus, not with it.
    const later = () => setTimeout(move, 30);
    document.addEventListener("focusin", () => {
      decidePush();
      later();
    }, true);
    document.addEventListener("focusout", later);
    real.addEventListener("resize", later);
  });
}

/** What is wrong with the field being typed in, or null when it and its sheet are clear of the keyboard. */
export function hiddenByKeyboard(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const field = document.activeElement as HTMLElement | null;
    const keyboard = document.getElementById("pretend-keyboard")?.getBoundingClientRect();
    if (!field?.matches("input, textarea")) return null; // It gave the focus away: nothing is being typed.
    if (!keyboard?.height) return "the keyboard did not open";
    const top = Number(document.getElementById("pretend-keyboard")?.dataset.top ?? 0);
    const at = field.getBoundingClientRect();
    if (at.top < top) return `the field is ${Math.round(top - at.top)}px above the screen`;
    // A tall box for notes shows its first lines.
    if (at.top + Math.min(at.height, 48) > keyboard.top + 1) return `the field is ${Math.round(at.top + Math.min(at.height, 48) - keyboard.top)}px behind the keyboard`;
    const over = document.elementFromPoint(at.left + Math.min(at.width / 2, 60), at.top + Math.min(at.height / 2, 20));
    if (!over || !(over === field || field.contains(over) || over.contains(field) || field.parentElement?.contains(over))) return `the field is covered by ${over?.tagName} ${over?.getAttribute("data-ui") ?? ""}`;

    const sheet = field.closest<HTMLElement>('[role="dialog"]');
    if (!sheet) return null;
    if (sheet.getBoundingClientRect().top < top) return "the top of the sheet is off the screen";
    // With very little room the sheet scrolls as one piece, buttons and all.
    if (document.documentElement.dataset.keyboard === "tight") return null;
    const foot = sheet.querySelector('[data-ui="modal-footer"], [data-ui="bottom-sheet-footer"]')?.getBoundingClientRect();
    return foot && foot.bottom > keyboard.top + 1 ? "the sheet's buttons are behind the keyboard" : null;
  });
}
