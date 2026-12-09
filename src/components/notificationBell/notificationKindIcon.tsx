import type { ReactNode } from "react";
import { AlertCircleIcon, BellIcon, CalendarIcon, CheckIcon, FileTextIcon, FuelIcon, RouteIcon, TruckIcon } from "@ui/icons";
import type { NotificationKind } from "./notificationPhone.utils";

/** The icon at the start of a notification's row on a phone. */
export const KIND_ICON: Record<NotificationKind, ReactNode> = {
  overdue: <AlertCircleIcon />,
  due: <CalendarIcon />,
  paid: <CheckIcon />,
  diesel: <FuelIcon />,
  vehicle: <TruckIcon />,
  document: <FileTextIcon />,
  trip: <RouteIcon />,
  other: <BellIcon />,
};
