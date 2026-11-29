import { configureStore } from "@reduxjs/toolkit";
import vehiclesReducer from "./vehiclesSlice";

/** Builds the app's Redux store. One per browser tab (see StoreProvider). */
export const makeStore = () =>
  configureStore({
    reducer: {
      vehicles: vehiclesReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
