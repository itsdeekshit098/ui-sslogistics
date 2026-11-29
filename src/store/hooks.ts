import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

/** `useDispatch` and `useSelector` with this app's types filled in. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
