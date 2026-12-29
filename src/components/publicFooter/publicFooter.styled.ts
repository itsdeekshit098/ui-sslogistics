"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import Image from "next/image";
import { Paragraph, Heading, Text } from "@ui/components/text";
import { Anchor } from "@ui/components/anchor";
import { List, ListItem } from "@ui/components/list";

export const StyledBox = styled(Box)`
  position: relative;
  width: calc(100% - clamp(2rem, 5vw, 8rem));
  max-width: 1600px;
  margin: 0 auto;
  padding: clamp(3rem, 6vw, 5rem) 0 2rem;
`;

export const Stack = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
`;

export const Row = styled(Box)`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
`;

export const StyledImage = styled(Image)`
  width: 220px;
  height: auto;
  object-fit: contain;
  flex-shrink: 0;
`;

export const StyledParagraph = styled(Paragraph)`
  max-width: 25rem;
  margin: 0;
  color: var(--public-footer-muted);
  font-size: 0.98rem;
  line-height: 1.75;
  font-weight: 500;
`;

export const Row2 = styled(Anchor)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  min-height: 2.9rem;
  padding: 0 1.05rem;
  border-radius: 999px;
  color: var(--primary-foreground);
  background: var(--primary);
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
`;

export const Stack2 = styled(Box)`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
`;

export const StyledHeading = styled(Heading)`
  margin: 0;
  color: var(--public-footer-title);
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

export const Grid = styled(List)`
  display: grid;
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const StyledListItem = styled(ListItem)`
  color: var(--public-footer-muted);
  font-size: 0.94rem;
  font-weight: 600;
`;

export const StyledText = styled(Text)`
  display: block;
  color: var(--public-footer-soft);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
`;

export const StyledText2 = styled(Text)`
  display: block;
  margin-top: 0.15rem;
  color: var(--public-footer-fg);
  font-size: 0.94rem;
  font-weight: 600;
  line-height: 1.45;
`;

export const Row3 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: clamp(2.5rem, 6vw, 4rem);
  padding-top: 1.4rem;
  border-top: 1px solid var(--public-footer-border);
`;

export const StyledParagraph2 = styled(Paragraph)`
  margin: 0;
  color: var(--public-footer-soft);
  font-size: 0.86rem;
  font-weight: 650;
`;

export const Row4 = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 0.82rem;
  border-radius: 999px;
  color: var(--public-footer-success-fg);
  background: var(--public-footer-success-bg);
  border: 1px solid var(--public-footer-success-border);
  font-size: 0.8rem;
  font-weight: 600;
`;

export const StyledText3 = styled(Text)`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: var(--success);
`;

export const StyledBox2 = styled(Box)`
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  color: var(--public-footer-fg);
  background: var(--public-footer-bg);
  border-top: 1px solid var(--public-footer-border);
  transition: background 0.3s ease, color 0.3s ease;
  --public-footer-bg: var(--card);
  --public-footer-fg: var(--foreground);
  --public-footer-title: var(--foreground);
  --public-footer-muted: var(--muted-foreground);
  --public-footer-soft: var(--placeholder-foreground);
  --public-footer-grid: transparent;
  --public-footer-border: var(--border);
  --public-footer-success-fg: var(--success-subtle-foreground);
  --public-footer-success-bg: var(--success-subtle);
  --public-footer-success-border: var(--border);
`;

export const Grid2 = styled(Box)<{ $isCompactFooter?: boolean }>`
  ${(p) => (p.$isCompactFooter) && css`
    display: grid;
    grid-template-columns: minmax(min(100%, 24rem), 1.2fr) repeat(3, minmax(10rem, 0.8fr));
    gap: clamp(1.8rem, 4vw, 3rem);
    grid-template-columns: 1fr;
  `}
  ${(p) => (!p.$isCompactFooter) && css`
    display: grid;
    grid-template-columns: minmax(min(100%, 24rem), 1.2fr) repeat(3, minmax(10rem, 0.8fr));
    gap: clamp(1.8rem, 4vw, 3rem);
    /* Four columns need about 1000px: below that the first takes a row of its own. */
    @media (width < 64rem) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      & > :first-child {
        grid-column: 1 / -1;
      }
    }
  `}
`;
