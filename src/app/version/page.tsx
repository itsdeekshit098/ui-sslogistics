import type { Metadata } from "next";
import { BUILD_INFO, builtAtLabel, versionLabel } from "@/lib/buildInfo";
import { BackLink, Card, Help, Label, Page, Row, Title, Value, VersionText } from "./page.styled";

export const metadata: Metadata = {
  title: "Version | SS Logistics",
};

// Always the build the server is running right now, never a cached page.
export const dynamic = "force-dynamic";

export default function VersionPage() {
  const rows: [string, string][] = [
    ["Version", BUILD_INFO.version],
    ["Commit", BUILD_INFO.localChanges ? `${BUILD_INFO.commit} (with local edits)` : BUILD_INFO.commit],
    ["Branch", BUILD_INFO.branch],
    ["Built", builtAtLabel(BUILD_INFO.builtAt)],
    ["Environment", BUILD_INFO.environment],
  ];

  return (
    <Page>
      <BackLink href="/admin">&larr; Back to the app</BackLink>
      <Card data-testid="version-page">
        <Title level={1}>SS Logistics</Title>
        <VersionText data-testid="version-label">{versionLabel()}</VersionText>
        {rows.map(([label, value]) => (
          <Row key={label}>
            <Label>{label}</Label>
            <Value data-testid={`version-${label.toLowerCase()}`}>{value}</Value>
          </Row>
        ))}
      </Card>
      <Help>
        This is the version on the server. The phone Menu shows the version the app on your phone is running; if they
        differ, tap Reload there. The same details as JSON: /api/system/build.
      </Help>
    </Page>
  );
}
