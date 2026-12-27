import { ActivityIcon, Building2Icon, CalendarIcon, FileTextIcon, FuelIcon, HandCoinsIcon, LandmarkIcon, PackageIcon, RouteIcon, SettingsIcon, ShieldIcon, SlidersIcon, Trash2Icon, TruckIcon, UserCogIcon, UserIcon, UsersIcon, WalletIcon, WrenchIcon } from "@ui/icons";
import type { ActionArea } from "./activityLog.utils";

/** The picture for each part of the app. */
export const AREA_ICONS: Record<ActionArea, typeof ActivityIcon> = {
  vehicle: TruckIcon,
  document: FileTextIcon,
  diesel: FuelIcon,
  repair: WrenchIcon,
  technician: UserCogIcon,
  driver: UserIcon,
  attendance: CalendarIcon,
  salary: WalletIcon,
  loan: LandmarkIcon,
  funding: HandCoinsIcon,
  client: Building2Icon,
  people: UsersIcon,
  bank: LandmarkIcon,
  trip: RouteIcon,
  vendor: PackageIcon,
  lookup: SlidersIcon,
  account: ShieldIcon,
  settings: SettingsIcon,
  log: Trash2Icon,
  other: ActivityIcon,
};
