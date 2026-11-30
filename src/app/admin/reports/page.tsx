
import { Box2, Heading2, Paragraph2 } from "./page.styled";
export default function ReportsPage() {
  return (
    <Box2>
      {/* The mobile top bar already names the page. */}
      <Heading2 level={1}>
        Reports
      </Heading2>
      <Paragraph2>
        Analytics and reporting module coming soon.
      </Paragraph2>
    </Box2>
  );
}
