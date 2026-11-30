import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { makeStore } from "@/store/store";

/**
 * Renders a component inside a fresh Redux store, for anything that reads the
 * shared vehicle list (useVehicles). Returns the store so a test can inspect it.
 */
export function renderWithStore(ui: ReactElement) {
  const store = makeStore();
  const result = render(<Provider store={store}>{ui}</Provider>);
  return { ...result, store };
}
