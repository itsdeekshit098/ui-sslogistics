"use client";

import { MessageCircleIcon } from "@ui/icons";
import { useEffect, useState } from "react";

import {
  PublicFooterContactItem,
  PublicFooterLinkGroup,
} from "./publicFooter.types";
import { ListItem } from "@ui/components/list";
import { Grid, Row, Row2, Row3, Row4, Stack, Stack2, StyledBox, StyledHeading, StyledImage, StyledListItem, StyledParagraph, StyledParagraph2, StyledText, StyledText2, StyledText3, Grid2, StyledBox2 } from "./publicFooter.styled";

const footerGroups: PublicFooterLinkGroup[] = [
  {
    title: "Services",
    links: [
      "Employee Transport",
      "Corporate Cars",
      "Tempo Travellers",
      "Truck Logistics",
    ],
  },
  {
    title: "Company",
    links: ["About", "Operations", "Careers", "Privacy"],
  },
];

const contactItems: PublicFooterContactItem[] = [
  { label: "WhatsApp", value: "+91 93989 21370" },
  { label: "Coverage", value: "Penukonda Industrial Area" },
  { label: "Focus", value: "KIA automotive corridor & vendor parks" },
];

function useCompactFooter() {
  const [isCompactFooter, setIsCompactFooter] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 920px)");
    const updateFooter = () => setIsCompactFooter(mediaQuery.matches);

    updateFooter();
    mediaQuery.addEventListener("change", updateFooter);

    return () => mediaQuery.removeEventListener("change", updateFooter);
  }, []);

  return isCompactFooter;
}

export function PublicFooter() {
  const isCompactFooter = useCompactFooter();

  return (
    <StyledBox2 forwardedAs="footer"
    >
      <StyledBox>
        <Grid2 $isCompactFooter={Boolean((isCompactFooter))}>
          <Stack>
            <Row>
              <StyledImage
                src="/logo/sslogo.png"
                alt="Sri Srinivasa Logo"
                width={220}
                height={40}
              />
            </Row>
            <StyledParagraph>
              Premium enterprise transport, employee mobility, and auto-parts
              logistics support built for Penukonda Industrial Area.
            </StyledParagraph>
            <Row2
              href="https://wa.me/919398921370"
              rel="noopener noreferrer"
              target="_blank"
            >
              <MessageCircleIcon size={18} />
              WhatsApp Operations
            </Row2>
          </Stack>

          {footerGroups.map((group) => (
            <Stack2 key={group.title}>
              <StyledHeading level={3}>{group.title}</StyledHeading>
              <Grid>
                {group.links.map((link) => (
                  <StyledListItem key={link}>
                    {link}
                  </StyledListItem>
                ))}
              </Grid>
            </Stack2>
          ))}

          <Stack2>
            <StyledHeading level={3}>Contact</StyledHeading>
            <Grid>
              {contactItems.map((item) => (
                <ListItem key={item.label}>
                  <StyledText>{item.label}</StyledText>
                  <StyledText2>{item.value}</StyledText2>
                </ListItem>
              ))}
            </Grid>
          </Stack2>
        </Grid2>

        <Row3>
          <StyledParagraph2>
            © {new Date().getFullYear()} Sri Srinivasa Secure Logistics. All
            rights reserved.
          </StyledParagraph2>
          <Row4>
            <StyledText3 />
            Operations-ready transport partner
          </Row4>
        </Row3>
      </StyledBox>
    </StyledBox2>
  );
}
