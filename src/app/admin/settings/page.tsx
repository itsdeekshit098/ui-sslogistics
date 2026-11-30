import { MaintenanceSettings } from "@/components/maintenanceSettings";
import { AppVersionSettings } from "@/components/appVersionSettings";
import { ListSettings } from "@/components/listSettings";
import { Box2, Columns } from "./page.styled";
import { PageHeader } from "@ui/patterns/pageHeader";

export default function AdminSettingsPage() {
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
