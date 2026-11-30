
import { Box2, Heading2, MaintenanceScreen2, Paragraph2, StyledWrenchIcon } from "./maintenanceScreen.styled";

interface MaintenanceScreenProps {
  message?: string | null;
}

export function MaintenanceScreen({ message }: MaintenanceScreenProps) {
  return (
    <MaintenanceScreen2
      data-testid="maintenance-screen"
    >
      <Box2>
        <StyledWrenchIcon size={40} />
      </Box2>
      <Heading2 level={1}>We&apos;ll be right back</Heading2>
      <Paragraph2>
        {message || "The app is currently undergoing scheduled maintenance. Please check back shortly."}
      </Paragraph2>
    </MaintenanceScreen2>
  );
}
