"use client";

import { AppVersionSettings } from "@/components/appVersionSettings";
import { DeskPage } from "@/components/desktopParts";
import { ListSettings } from "@/components/listSettings";
import { MaintenanceSettings } from "@/components/maintenanceSettings";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { ListCard, ListHead } from "@ui/patterns/listCard";
import { PageHeader } from "@ui/patterns/pageHeader";
import { Box2, Columns } from "./page.styled";

export default function AdminSettingsPage() {
  const isMobile = useIsMobile();
  if (!isMobile) {
    return (
      <DeskPage>
        <PageHeader title="Settings" />
        <ListCard>
          <ListHead title="Who can use the app" />
          <MaintenanceSettings />
          <AppVersionSettings />
        </ListCard>
        <ListSettings />
      </DeskPage>
    );
  }
  return (
    <Box2>
      <PageHeader title="Settings" description="Who can use the app, which version, and what the pickers offer." />
      <Columns>
        <MaintenanceSettings />
        <AppVersionSettings />
        <ListSettings />
      </Columns>
    </Box2>
  );
}
