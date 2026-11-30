import type { Metadata } from "next";
import { Box } from "@ui/components/box";
import { Paragraph } from "@ui/components/text";
import { ListItem } from "@ui/components/list";
import { Box2, Box3, Box4, Box5, Heading2, Heading3, Paragraph2, Paragraph3, StyledAnchor, StyledLink, StyledList, Text2 } from "./page.styled";

export const metadata: Metadata = {
  title: "Privacy Policy | Sri Srinivasa Secure Logistics",
  description:
    "Privacy policy for the Sri Srinivasa Secure Logistics (SSLogistics) web operations portal and mobile app.",
};

const EFFECTIVE_DATE = "17 August 2026";
const CONTACT_EMAIL = "srisrinivasasecurelogistics@gmail.com";

export default function PrivacyPolicyPage() {
  return (
    <Box2>
      <Box3>
        <StyledLink
          href="/"
        >
          &larr; Back to Home
        </StyledLink>

        <Box4>
          <Heading2 level={1}>
            Privacy Policy
          </Heading2>
          <Paragraph2>
            Effective date: {EFFECTIVE_DATE}
          </Paragraph2>

          <Box5>
            <Box as="section">
              <Paragraph>
                This policy describes how Sri Srinivasa Secure Logistics
                (&ldquo;SSLogistics&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;)
                handles data in the SSLogistics operations portal (web) and the
                SSLogistics mobile app (Android/iOS). Both are internal
                business tools used by our employees, drivers, and authorized
                staff to manage fleet, loan, and logistics operations — they
                are not directed at the general public, and we do not sell or
                use personal data for advertising.
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Information we collect
              </Heading3>
              <StyledList>
                <ListItem>
                  <Text2>Account &amp; authentication data</Text2>
                  {" "}— name, email address, phone number, and role, used to
                  create your account and sign you in. Authentication is
                  handled by Supabase using secure session cookies; we do not
                  store your password.
                </ListItem>
                <ListItem>
                  <Text2>Operational business data</Text2>
                  {" "}— vehicles, drivers, trips, loans, fundings, and client
                  records entered by staff in the course of business. This is
                  company operational data, not data collected from your
                  device.
                </ListItem>
                <ListItem>
                  <Text2>Push notification token</Text2>
                  {" "}— the mobile app registers a device token with Firebase
                  Cloud Messaging so we can deliver operational alerts (e.g.
                  loan reminders). We do not use this token for advertising.
                </ListItem>
                <ListItem>
                  <Text2>Crash &amp; diagnostic data</Text2>
                  {" "}— we use Sentry to capture crash reports and errors. Our
                  configuration disables default PII collection and scrubs
                  cookies, auth headers, and request bodies before sending;
                  only your internal user ID and role are attached, never your
                  name or email.
                </ListItem>
                <ListItem>
                  <Text2>Basic usage logs</Text2>
                  {" "}— an internal activity log records actions taken in the
                  portal (e.g. who created or edited a record) for audit
                  purposes.
                </ListItem>
              </StyledList>
              <Paragraph3>
                The app does not access your device&rsquo;s location, camera,
                microphone, or contacts.
              </Paragraph3>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                How we use this information
              </Heading3>
              <StyledList>
                <ListItem>To authenticate you and maintain a secure session.</ListItem>
                <ListItem>
                  To operate core features: fleet, loan, funding, and client
                  management, and related notifications.
                </ListItem>
                <ListItem>To diagnose crashes and fix bugs.</ListItem>
                <ListItem>
                  To maintain an audit trail of who took what action, for
                  security and accountability.
                </ListItem>
              </StyledList>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Sharing
              </Heading3>
              <Paragraph>
                We do not sell your data or share it with third parties for
                advertising. We share data only with the service providers
                that host and run the app on our behalf: Supabase (database
                and authentication), Firebase (push notifications), and
                Sentry (crash reporting). Each processes data only as needed
                to provide their service to us.
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Data retention
              </Heading3>
              <Paragraph>
                Account and operational data is retained while your account is
                active and as required for our business and legal records.
                Activity log entries are retained for a minimum of 60 days and
                may be purged by an administrator after that.
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Security
              </Heading3>
              <Paragraph>
                Sessions use secure, cookie-based authentication with a
                single-active-session policy — signing in on a new device
                signs you out of others. Data is stored in a Postgres database
                with row-level security enabled, and access outside the app is
                restricted to service-role credentials on our servers.
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Your choices
              </Heading3>
              <Paragraph>
                To access, correct, or request deletion of your account data,
                or to ask us anything about this policy, contact{" "}
                <StyledAnchor
                  href={`mailto:${CONTACT_EMAIL}`}
                >
                  {CONTACT_EMAIL}
                </StyledAnchor>
                .
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Children&rsquo;s privacy
              </Heading3>
              <Paragraph>
                This app is a workplace tool for employees, drivers, and
                authorized staff. It is not directed at children, and we do
                not knowingly collect data from anyone under 18.
              </Paragraph>
            </Box>

            <Box as="section">
              <Heading3 level={2}>
                Changes to this policy
              </Heading3>
              <Paragraph>
                We may update this policy as the app changes. We&rsquo;ll
                update the effective date above when we do.
              </Paragraph>
            </Box>
          </Box5>
        </Box4>
      </Box3>
    </Box2>
  );
}
