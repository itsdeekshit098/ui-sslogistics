// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { SearchReload } from "@/components/layout/desktopHeader/searchReload";

const at = { path: "/admin/drivers", search: "" };
vi.mock("next/navigation", () => ({
  usePathname: () => at.path,
  useSearchParams: () => new URLSearchParams(at.search),
}));

const opened = vi.fn();
function Page() {
  useEffect(() => {
    opened();
  }, []);
  return null;
}
const show = (search: Parameters<typeof SearchReload>[0]["search"]) => (
  <SearchReload search={search}>
    <Page />
  </SearchReload>
);

beforeEach(() => {
  opened.mockClear();
  Object.assign(at, { path: "/admin/drivers", search: "" });
});
afterEach(cleanup);

it("opens the page again once the address holds the new search, and only then", () => {
  const { rerender } = render(show(null));
  const search = { path: "/admin/drivers", query: "Ravi", n: 1 };
  rerender(show(search));
  expect(opened).toHaveBeenCalledTimes(1);
  at.search = "search=Ravi";
  rerender(show(search));
  expect(opened).toHaveBeenCalledTimes(2);
  // The page changing its own address afterwards starts nothing again.
  at.search = "search=Ravi&page=2";
  rerender(show(search));
  at.search = "";
  rerender(show(search));
  expect(opened).toHaveBeenCalledTimes(2);
});

it("leaves another page alone", () => {
  const { rerender } = render(show(null));
  Object.assign(at, { path: "/admin/vehicles", search: "search=Ravi" });
  rerender(show({ path: "/admin/drivers", query: "Ravi", n: 1 }));
  expect(opened).toHaveBeenCalledTimes(1);
});
