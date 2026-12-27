import {
  ActivityIcon,
  Building2Icon,
  CalendarIcon,
  FuelIcon,
  HandCoinsIcon,
  HomeIcon,
  LandmarkIcon,
  PackageIcon,
  RouteIcon,
  SettingsIcon,
  ShieldIcon,
  TruckIcon,
  UserCogIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
  WrenchIcon,
} from "@ui/icons";

/**
 * One icon for each part of the app. The menu, the phone's bars, Search, Add
 * and the notifications all read it, so a trip looks like a trip everywhere.
 */
export const MODULE_ICON = {
  home: HomeIcon,
  trips: RouteIcon,
  attendance: CalendarIcon,
  vehicles: TruckIcon,
  diesel: FuelIcon,
  repairs: WrenchIcon,
  warranty: PackageIcon,
  drivers: UsersIcon,
  technicians: UserCogIcon,
  loans: LandmarkIcon,
  clients: Building2Icon,
  salaries: HandCoinsIcon,
  entities: UserIcon,
  bankAccounts: WalletIcon,
  activity: ActivityIcon,
  sessions: ShieldIcon,
  settings: SettingsIcon,
} as const;
