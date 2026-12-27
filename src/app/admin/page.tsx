"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch } from "@/store/hooks";
import { loadVehicles } from "@/store/vehiclesSlice";
import { isAdmin as isAdminRole } from "@/lib/routePermissions";
import { bankAccountsList, driversList, entitiesList, lendersList } from "@/store/lists";
import { DesktopHome } from "@/components/desktopHome";
import { MobileDashboard } from "@/components/mobileDashboard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { PhoneHome } from "./page.styled";

/** Home: the phone's own screen on a phone, the desktop one otherwise. */
export default function DashboardPage() {
  const { user, userRole, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();

  // Load the shared dropdown lists into the store early, so forms open
  // without waiting. Only the lists this role may read: the money lists are
  // admin-only on the server and would just answer 403. A page reached any
  // other way still loads what it needs itself, so this is only a head start.
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (authLoading || !user) return;
    void dispatch(loadVehicles());
    if (userRole === "driver") return;
    void dispatch(driversList.load());
    if (!isAdminRole(userRole)) return;
    void dispatch(entitiesList.load());
    void dispatch(bankAccountsList.load());
    void dispatch(lendersList.load());
  }, [authLoading, user, userRole, dispatch]);

  const name = user?.displayName || user?.email || null;
  if (isMobile) {
    return (
      <PhoneHome>
        <MobileDashboard name={name} role={userRole ?? null} />
      </PhoneHome>
    );
  }
  return <DesktopHome name={name} role={userRole ?? null} />;
}
