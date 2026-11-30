import { PublicFooter } from "@/components/publicFooter";
import { PublicNavbar } from "@/components/publicNavbar";
import { Stack, StyledBox } from "./layout.styled";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Stack>
      <PublicNavbar />
      <StyledBox forwardedAs="main">{children}</StyledBox>
      <PublicFooter />
    </Stack>
  );
}
