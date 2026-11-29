import { configureStore } from "@reduxjs/toolkit";
import vehiclesReducer from "./vehiclesSlice";
import lookupsReducer from "./lookupsSlice";
import {
  bankAccountsList,
  driversList,
  entitiesList,
  lendersList,
  partOptionsList,
  specializationsList,
  techniciansList,
  vendorsList,
} from "./lists";

/** Builds the app's Redux store. One per browser tab (see StoreProvider). */
export const makeStore = () =>
  configureStore({
    reducer: {
      vehicles: vehiclesReducer,
      lookups: lookupsReducer,
      // Each list is registered under the name it was created with (createListSlice reads it from there).
      entities: entitiesList.reducer,
      bankAccounts: bankAccountsList.reducer,
      lenders: lendersList.reducer,
      drivers: driversList.reducer,
      technicians: techniciansList.reducer,
      specializations: specializationsList.reducer,
      vendors: vendorsList.reducer,
      partOptions: partOptionsList.reducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
