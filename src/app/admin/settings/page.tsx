import { MaintenanceSettings } from "@/components/maintenanceSettings";
import { AppVersionSettings } from "@/components/appVersionSettings";
import { ListSettings } from "@/components/listSettings";
import { Box2 } from "./page.styled";

export default function AdminSettingsPage() {
  return (
    <Box2>
      <MaintenanceSettings />
      <AppVersionSettings />
      <ListSettings />
    </Box2>
  );
}
