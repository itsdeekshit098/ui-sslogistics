"use client";

import styled, { css } from "styled-components";
import { Box } from "@ui/components/box";
import { MotionBox, MotionButton, MotionAnchor } from "@ui/components/motion";
import { Heading, Text, Paragraph } from "@ui/components/text";
import { Svg } from "@ui/components/svg";
import { ButtonBase } from "@ui/components/buttonBase";

export const StyledBox = styled(Box)`
  position: absolute;
  inset: 0;
  z-index: -2;
  background-image: linear-gradient(var(--home-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--home-grid-line) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.85), transparent 68%);
  pointer-events: none;
`;

export const StyledBox2 = styled(Box)`
  position: absolute;
  top: -9rem;
  right: -7rem;
  width: 25rem;
  height: 25rem;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.18);
  filter: blur(42px);
  z-index: -1;
`;

export const StyledBox3 = styled(Box)`
  position: absolute;
  top: 20rem;
  left: -11rem;
  width: 28rem;
  height: 28rem;
  border-radius: 999px;
  background: rgba(220, 38, 38, 0.1);
  filter: blur(48px);
  z-index: -1;
`;

export const Row = styled(Box)`
  position: relative;
  padding: clamp(4rem, 8vw, 7.5rem) 0;
  min-height: min(54rem, calc(100vh - 4rem));
  display: flex;
  align-items: center;
  padding-top: clamp(4rem, 8vw, 7rem);
`;

export const StyledBox4 = styled(Box)`
  width: calc(100% - clamp(1rem, 2vw, 2.5rem));
  max-width: 1600px;
  margin: 0 auto;
`;

export const Grid = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 31rem), 1fr));
  gap: clamp(2.25rem, 5vw, 5rem);
  align-items: center;
`;

export const Stack = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.45rem;
    width: min(100%, calc(100vw - 2rem));
    min-width: 0;
    max-width: 38rem;
    margin: 0 auto;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.45rem;
    width: min(100%, calc(100vw - 2rem));
    min-width: 0;
  `}
`;

export const StyledHeading = styled(Heading)`
  margin: 0;
  max-width: 100%;
  color: var(--home-foreground);
  font-size: clamp(3.25rem, 8.2vw, 7rem);
  line-height: 0.9;
  letter-spacing: -0.075em;
  font-weight: 900;
`;

export const StyledText = styled(Text)`
  display: inline-block;
  background: linear-gradient(105deg, #0f4dd8 0%, #1d85ff 48%, #dc2626 100%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
`;

export const StyledParagraph = styled(Paragraph)`
  margin: 0;
  max-width: 100%;
  color: var(--home-muted);
  font-size: clamp(1rem, 2vw, 1.25rem);
  line-height: 1.75;
  font-weight: 500;
`;

export const Row2 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  align-items: center;
  margin-top: 0.35rem;
`;

export const Row3 = styled(MotionButton)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.35rem;
  padding: 0 1.35rem;
  border-radius: 999px;
  border: 0;
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  text-decoration: none;
  cursor: pointer;
  gap: 0.55rem;
  transition: box-shadow 0.2s ease, background 0.2s ease;
  color: #ffffff;
  background: linear-gradient(135deg, #0f4dd8 0%, #2563eb 48%, #dc2626 120%);
  box-shadow: 0 18px 38px rgba(37, 99, 235, 0.28);
`;

export const Row4 = styled(MotionButton)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.35rem;
  padding: 0 1.35rem;
  border-radius: 999px;
  border: 0;
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  text-decoration: none;
  cursor: pointer;
  gap: 0.55rem;
  transition: box-shadow 0.2s ease, background 0.2s ease;
  color: var(--home-foreground);
  background: var(--home-secondary-button-bg);
  border: 1px solid var(--home-secondary-button-border);
  box-shadow: 0 14px 35px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(14px);
`;

export const Grid2 = styled(Box)`
  display: grid;
  width: 100%;
  max-width: 34rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
  gap: 0.8rem;
  margin-top: 1rem;
`;

export const StyledMotionBox = styled(MotionBox)`
  padding: 1rem;
  border-radius: 1.3rem;
  background: var(--home-card-bg);
  border: 1px solid var(--home-card-border);
  box-shadow: var(--home-card-shadow);
  backdrop-filter: blur(16px);
`;

export const StyledText2 = styled(Text)`
  display: block;
  margin-top: 0.18rem;
  color: var(--home-muted-soft);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
`;

export const StyledMotionBox2 = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: relative;
    width: min(100%, calc(100vw - 2rem));
    min-height: clamp(31rem, 54vw, 42rem);
    min-width: 0;
    width: 100%;
    max-width: min(100%, 38rem);
    min-height: clamp(20rem, 48vw, 26rem);
    margin: 0 auto;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: relative;
    width: min(100%, calc(100vw - 2rem));
    min-height: clamp(31rem, 54vw, 42rem);
    min-width: 0;
  `}
`;

export const StyledMotionBox3 = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: relative;
    overflow: hidden;
    min-height: clamp(30rem, 52vw, 40rem);
    border-radius: 2.2rem;
    background: linear-gradient(145deg, rgba(7, 17, 31, 0.98) 0%, rgba(12, 26, 51, 0.94) 48%, rgba(6, 15, 30, 0.98) 100%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 34px 90px rgba(5, 12, 25, 0.32);
    min-height: clamp(20rem, 48vw, 26rem);
    border-radius: 1.5rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: relative;
    overflow: hidden;
    min-height: clamp(30rem, 52vw, 40rem);
    border-radius: 2.2rem;
    background: linear-gradient(145deg, rgba(7, 17, 31, 0.98) 0%, rgba(12, 26, 51, 0.94) 48%, rgba(6, 15, 30, 0.98) 100%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 34px 90px rgba(5, 12, 25, 0.32);
  `}
`;

export const StyledBox5 = styled(Box)`
  position: absolute;
  inset: -20% -15% auto auto;
  width: 22rem;
  height: 22rem;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.45);
  filter: blur(65px);
`;

export const Row5 = styled(Box)`
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.15rem 1.2rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

export const Row6 = styled(Box)`
  display: flex;
  gap: 0.45rem;
`;

export const StyledText3 = styled(Text)`
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.32);
  background: #ef4444;
`;

export const StyledText4 = styled(Text)`
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.32);
  background: #f59e0b;
`;

export const StyledText5 = styled(Text)`
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.32);
  background: #22c55e;
`;

export const StyledParagraph2 = styled(Paragraph)`
  margin: 0;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
`;

export const Row7 = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: #bbf7d0;
  font-size: 0.78rem;
  font-weight: 800;
`;

export const StyledText6 = styled(Text)`
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 999px;
  background: #22c55e;
  box-shadow: 0 0 0 8px rgba(34, 197, 94, 0.14);
`;

export const StyledBox6 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    inset: 4.2rem 1.2rem 8.5rem;
    overflow: hidden;
    border-radius: 1.55rem;
    background: radial-gradient(circle at 40% 34%, rgba(37, 99, 235, 0.24), transparent 16rem), linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
    border: 1px solid rgba(255, 255, 255, 0.12);
    inset: 3.2rem 0.75rem 6rem;
    border-radius: 1.1rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    inset: 4.2rem 1.2rem 8.5rem;
    overflow: hidden;
    border-radius: 1.55rem;
    background: radial-gradient(circle at 40% 34%, rgba(37, 99, 235, 0.24), transparent 16rem), linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.02));
    border: 1px solid rgba(255, 255, 255, 0.12);
  `}
`;

export const StyledBox7 = styled(Box)`
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 42px 42px;
  opacity: 0.75;
`;

export const StyledSvg = styled(Svg)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
`;

export const Row8 = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    right: 8%;
    top: 14%;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.75rem 0.9rem;
    border-radius: 999px;
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(16px);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
    font-size: 0.78rem;
    font-weight: 800;
    padding: 0.45rem 0.65rem;
    font-size: 0.68rem;
    top: 10%;
    right: 4%;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    right: 8%;
    top: 14%;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.75rem 0.9rem;
    border-radius: 999px;
    color: #ffffff;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(16px);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.18);
    font-size: 0.78rem;
    font-weight: 800;
  `}
`;

export const StyledText7 = styled(Text)`
  position: absolute;
  left: 0.8rem;
  top: -0.36rem;
  width: 0.72rem;
  height: 0.72rem;
  border-radius: 999px;
  background: #38bdf8;
  box-shadow: 0 0 0 8px rgba(56, 189, 248, 0.14);
`;

export const StyledText8 = styled(Text)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    display: block;
    font-size: 0.88rem;
    font-weight: 900;
    letter-spacing: -0.02em;
    font-size: 0.78rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    display: block;
    font-size: 0.88rem;
    font-weight: 900;
    letter-spacing: -0.02em;
  `}
`;

export const StyledText9 = styled(Text)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    display: block;
    margin-top: 0.2rem;
    color: #cbd5e1;
    font-size: 0.72rem;
    font-weight: 700;
    font-size: 0.62rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    display: block;
    margin-top: 0.2rem;
    color: #cbd5e1;
    font-size: 0.72rem;
    font-weight: 700;
  `}
`;

export const Grid3 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    left: 1.2rem;
    right: 1.2rem;
    bottom: 1.2rem;
    z-index: 4;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;
    left: 0.75rem;
    right: 0.75rem;
    bottom: 0.75rem;
    gap: 0.5rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    left: 1.2rem;
    right: 1.2rem;
    bottom: 1.2rem;
    z-index: 4;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;
  `}
`;

export const StyledBox8 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    padding: 0.88rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(16px);
    padding: 0.5rem 0.35rem;
    border-radius: 0.75rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    padding: 0.88rem;
    border-radius: 1rem;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(16px);
  `}
`;

export const StyledText10 = styled(Text)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    display: block;
    color: #ffffff;
    font-size: 1rem;
    font-weight: 900;
    letter-spacing: -0.04em;
    font-size: 0.85rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    display: block;
    color: #ffffff;
    font-size: 1rem;
    font-weight: 900;
    letter-spacing: -0.04em;
  `}
`;

export const StyledText11 = styled(Text)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    display: block;
    margin-top: 0.2rem;
    color: #93a4bd;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-size: 0.55rem;
    letter-spacing: 0.04em;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    display: block;
    margin-top: 0.2rem;
    color: #93a4bd;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  `}
`;

export const StyledBox9 = styled(Box)`
  position: relative;
  padding: clamp(4rem, 8vw, 7.5rem) 0;
`;

export const Grid4 = styled(MotionBox)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
  gap: 1.5rem;
  align-items: end;
  margin-bottom: clamp(2rem, 5vw, 3.75rem);
`;

export const StyledHeading2 = styled(Heading)`
  margin: 0;
  color: var(--home-foreground);
  font-size: clamp(2.25rem, 5vw, 4.4rem);
  line-height: 0.98;
  letter-spacing: -0.065em;
  font-weight: 900;
`;

export const StyledParagraph3 = styled(Paragraph)`
  margin: 0;
  color: var(--home-muted);
  font-size: clamp(1rem, 2vw, 1.12rem);
  line-height: 1.75;
  font-weight: 500;
`;

export const Grid5 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15.5rem), 1fr));
  gap: 1rem;
`;

export const StyledHeading3 = styled(Heading)`
  margin: 1.15rem 0 0;
  color: var(--home-foreground);
  font-size: 1.25rem;
  font-weight: 900;
  letter-spacing: -0.035em;
`;

export const StyledParagraph4 = styled(Paragraph)`
  margin: 0.7rem 0 0;
  color: var(--home-muted-soft);
  font-size: 0.96rem;
  line-height: 1.65;
  font-weight: 500;
`;

export const Row9 = styled(Box)`
  width: 2.4rem;
  height: 2.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: var(--home-foreground);
  background: var(--home-card-bg-strong);
  border: 1px solid var(--home-card-border);
`;

export const StyledBox10 = styled(Box)`
  position: relative;
  padding: clamp(4rem, 8vw, 7.5rem) 0;
  padding: clamp(3.5rem, 7vw, 5.5rem) 0;
  overflow: hidden;
  background: var(--home-partner-band-bg);
  border-top: 1px solid var(--home-partner-band-border);
  border-bottom: 1px solid var(--home-partner-band-border);
`;

export const StyledParagraph5 = styled(Paragraph)`
  margin: 0 0 2.5rem;
  color: var(--home-partner-header-color);
  font-size: 0.82rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  text-align: center;
`;

export const StyledBox11 = styled(Box)`
  position: relative;
  width: 100%;
  overflow: hidden;
`;

export const StyledBox12 = styled(Box)`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: min(8rem, 14vw);
  z-index: 2;
  background: linear-gradient(90deg, var(--home-partner-fade) 0%, transparent 100%);
  pointer-events: none;
`;

export const StyledBox13 = styled(Box)`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: min(8rem, 14vw);
  z-index: 2;
  background: linear-gradient(90deg, var(--home-partner-fade) 0%, transparent 100%);
  pointer-events: none;
  left: auto;
  right: 0;
  background: linear-gradient(270deg, var(--home-partner-fade) 0%, transparent 100%);
`;

export const Row10 = styled(MotionBox)`
  display: flex;
  align-items: center;
  gap: clamp(3rem, 6vw, 5rem);
  width: max-content;
`;

export const StyledMotionBox4 = styled(MotionBox)`
  width: 20rem;
  height: 7rem;
  flex-shrink: 0;
  position: relative;
  opacity: 0.82;
  transition: opacity 0.3s ease, box-shadow 0.3s ease;
  background: var(--home-partner-card-bg);
  border: 1px solid var(--home-partner-card-border);
  border-radius: 1.25rem;
  overflow: hidden;
`;

export const Grid6 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
  gap: clamp(2rem, 5vw, 4.75rem);
  align-items: center;
`;

export const StyledParagraph6 = styled(Paragraph)`
  margin: 0;
  color: var(--home-muted);
  font-size: clamp(1rem, 2vw, 1.12rem);
  line-height: 1.75;
  font-weight: 500;
  margin-top: 1.25rem;
`;

export const Grid7 = styled(Box)`
  display: grid;
  gap: 1rem;
  margin-top: 2.25rem;
`;

export const Grid8 = styled(MotionBox)`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1.35rem;
  background: var(--home-card-bg);
  border: 1px solid var(--home-card-border);
  box-shadow: var(--home-card-shadow);
`;

export const Row11 = styled(Box)`
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 1rem;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.1);
`;

export const StyledText12 = styled(Text)`
  display: block;
  color: #dc2626;
  font-size: 0.73rem;
  font-weight: 900;
  letter-spacing: 0.14em;
`;

export const StyledHeading4 = styled(Heading)`
  margin: 0.18rem 0 0;
  color: var(--home-foreground);
  font-size: 1.1rem;
  font-weight: 900;
  letter-spacing: -0.03em;
`;

export const StyledParagraph7 = styled(Paragraph)`
  margin: 0.35rem 0 0;
  color: var(--home-muted-soft);
  font-size: 0.94rem;
  line-height: 1.6;
`;

export const StyledMotionBox5 = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: relative;
    overflow: hidden;
    min-height: clamp(30rem, 48vw, 38rem);
    border-radius: 2rem;
    background: var(--home-operations-panel);
    border: 1px solid var(--home-card-border);
    box-shadow: var(--home-card-shadow);
    min-height: clamp(20rem, 45vw, 26rem);
    border-radius: 1.5rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: relative;
    overflow: hidden;
    min-height: clamp(30rem, 48vw, 38rem);
    border-radius: 2rem;
    background: var(--home-operations-panel);
    border: 1px solid var(--home-card-border);
    box-shadow: var(--home-card-shadow);
  `}
`;

export const StyledBox14 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    inset: 1rem;
    overflow: hidden;
    border-radius: 1.45rem;
    background: var(--home-operations-map);
    border: 1px solid rgba(148, 163, 184, 0.22);
    inset: 0.6rem;
    border-radius: 1rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    inset: 1rem;
    overflow: hidden;
    border-radius: 1.45rem;
    background: var(--home-operations-map);
    border: 1px solid rgba(148, 163, 184, 0.22);
  `}
`;

export const StyledBox15 = styled(Box)`
  position: absolute;
  inset: 0;
  background-image: linear-gradient(var(--home-map-grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--home-map-grid-line) 1px, transparent 1px);
  background-size: 46px 46px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.78), transparent 84%);
`;

export const StyledMotionBox6 = styled(MotionBox)`
  position: absolute;
  inset: 12% 9%;
  border-radius: 999px;
  border: 2px dashed rgba(37, 99, 235, 0.34);
  transform: rotate(-16deg);
`;

export const Row12 = styled(MotionBox)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    left: 50%;
    top: 46%;
    width: 9.5rem;
    height: 9.5rem;
    margin-left: -4.75rem;
    margin-top: -4.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: 50%;
    color: #ffffff;
    background: linear-gradient(135deg, #0f4dd8, #2563eb);
    box-shadow: 0 24px 60px rgba(37, 99, 235, 0.34);
    width: 6.5rem;
    height: 6.5rem;
    margin-left: -3.25rem;
    margin-top: -3.25rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    left: 50%;
    top: 46%;
    width: 9.5rem;
    height: 9.5rem;
    margin-left: -4.75rem;
    margin-top: -4.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    border-radius: 50%;
    color: #ffffff;
    background: linear-gradient(135deg, #0f4dd8, #2563eb);
    box-shadow: 0 24px 60px rgba(37, 99, 235, 0.34);
  `}
`;

export const StyledText13 = styled(Text)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    line-height: 1.35;
    text-transform: uppercase;
    font-size: 0.65rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    font-size: 0.78rem;
    font-weight: 900;
    letter-spacing: 0.12em;
    line-height: 1.35;
    text-transform: uppercase;
  `}
`;

export const Grid9 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    left: 1.7rem;
    right: 1.7rem;
    bottom: 1.7rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8.8rem, 1fr));
    gap: 0.8rem;
    left: 0.6rem;
    right: 0.6rem;
    bottom: 0.6rem;
    gap: 0.4rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    left: 1.7rem;
    right: 1.7rem;
    bottom: 1.7rem;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(8.8rem, 1fr));
    gap: 0.8rem;
  `}
`;

export const StyledBox16 = styled(Box)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    padding: 1rem;
    border-radius: 1.15rem;
    background: var(--home-card-bg-strong);
    border: 1px solid var(--home-card-border);
    backdrop-filter: blur(14px);
    padding: 0.6rem 0.5rem;
    border-radius: 0.8rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    padding: 1rem;
    border-radius: 1.15rem;
    background: var(--home-card-bg-strong);
    border: 1px solid var(--home-card-border);
    backdrop-filter: blur(14px);
  `}
`;

export const Row13 = styled(Text)`
  display: inline-flex;
  color: #2563eb;
`;

export const StyledHeading5 = styled(Heading)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    margin: 0.55rem 0 0;
    color: var(--home-foreground);
    font-size: 0.9rem;
    font-weight: 900;
    font-size: 0.75rem;
    margin-top: 0.3rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    margin: 0.55rem 0 0;
    color: var(--home-foreground);
    font-size: 0.9rem;
    font-weight: 900;
  `}
`;

export const StyledParagraph8 = styled(Paragraph)<{ $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    margin: 0.25rem 0 0;
    color: var(--home-muted-soft);
    font-size: 0.76rem;
    line-height: 1.45;
    font-weight: 650;
    font-size: 0.62rem;
    margin-top: 0.15rem;
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    margin: 0.25rem 0 0;
    color: var(--home-muted-soft);
    font-size: 0.76rem;
    line-height: 1.45;
    font-weight: 650;
  `}
`;

export const Grid10 = styled(Box)`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 0.8rem;
  margin-top: 2rem;
`;

export const Row14 = styled(MotionBox)`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.85rem 0.9rem;
  border-radius: 999px;
  color: var(--home-foreground-soft);
  background: var(--home-card-bg);
  border: 1px solid var(--home-card-border);
  font-size: 0.88rem;
  font-weight: 800;
`;

export const StyledText14 = styled(Text)`
  width: 0.5rem;
  height: 0.5rem;
  flex-shrink: 0;
  border-radius: 999px;
  background: #dc2626;
`;

export const StyledBox17 = styled(Box)`
  position: relative;
  padding: clamp(4rem, 8vw, 7.5rem) 0;
  padding-bottom: clamp(5rem, 8vw, 8rem);
`;

export const StyledMotionBox7 = styled(MotionBox)`
  position: relative;
  overflow: hidden;
  padding: clamp(2rem, 6vw, 4.75rem);
  border-radius: 2.25rem;
  color: #ffffff;
  background: radial-gradient(circle at 18% 22%, rgba(96, 165, 250, 0.38), transparent 20rem), linear-gradient(135deg, #07111f 0%, #0b2552 58%, #dc2626 145%);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 34px 90px rgba(5, 12, 25, 0.32);
`;

export const StyledHeading6 = styled(Heading)`
  margin: 0;
  max-width: 12ch;
  color: #ffffff;
  font-size: clamp(2.5rem, 6vw, 5.3rem);
  line-height: 0.96;
  letter-spacing: -0.07em;
  font-weight: 900;
`;

export const StyledParagraph9 = styled(Paragraph)`
  margin: 1.1rem 0 0;
  max-width: 40rem;
  color: #dbeafe;
  font-size: clamp(1rem, 2vw, 1.18rem);
  line-height: 1.7;
  font-weight: 550;
`;

export const Row15 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 2.2rem;
`;

export const Row16 = styled(Box)`
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
`;

export const Row17 = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.72rem 0.85rem;
  border-radius: 999px;
  color: #eaf2ff;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.13);
  font-size: 0.82rem;
  font-weight: 800;
`;

export const Row18 = styled(MotionBox)`
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(7, 17, 31, 0.58);
  backdrop-filter: blur(14px);
`;

export const StyledMotionBox8 = styled(MotionBox)`
  width: min(100%, 24rem);
  overflow: hidden;
  border-radius: 1.65rem;
  background: var(--home-modal-bg);
  border: 1px solid var(--home-card-border);
  box-shadow: 0 34px 90px rgba(5, 12, 25, 0.32);
`;

export const Row19 = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.25rem 1.25rem 0.8rem;
`;

export const StyledHeading7 = styled(Heading)`
  margin: 0;
  color: var(--home-foreground);
  font-size: 1.35rem;
  font-weight: 900;
  letter-spacing: -0.04em;
`;

export const Row20 = styled(ButtonBase)`
  width: 2.35rem;
  height: 2.35rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1px solid var(--home-card-border);
  color: var(--home-foreground);
  background: var(--home-modal-close-bg);
  cursor: pointer;
`;

export const Grid11 = styled(Box)`
  display: grid;
  gap: 0.8rem;
  padding: 0.6rem 1.25rem 1.25rem;
`;

export const StyledParagraph10 = styled(Paragraph)`
  margin: 0 0 0.35rem;
  color: var(--home-muted-soft);
  font-size: 0.94rem;
  line-height: 1.55;
`;

export const Row21 = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.85rem 0.9rem;
  border-radius: 999px;
  color: var(--home-foreground-soft);
  background: var(--home-card-bg);
  border: 1px solid var(--home-card-border);
  font-size: 0.88rem;
  font-weight: 800;
`;

export const StyledBox18 = styled(Box)<{ $isDarkMode?: boolean }>`
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: var(--home-shell-bg);
  color: var(--home-foreground);
  isolation: isolate;
  transition: background 0.3s ease, color 0.3s ease;
  ${(p) => (p.$isDarkMode) && css`
    --home-shell-bg: radial-gradient(circle at 12% 8%, rgba(37, 99, 235, 0.22), transparent 30rem), radial-gradient(circle at 84% 18%, rgba(220, 38, 38, 0.16), transparent 27rem), linear-gradient(180deg, #07111f 0%, #0b1628 42%, #080d18 100%);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-shell-bg: radial-gradient(circle at 12% 8%, rgba(37, 99, 235, 0.16), transparent 30rem), radial-gradient(circle at 84% 18%, rgba(220, 38, 38, 0.12), transparent 27rem), linear-gradient(180deg, #f8fbff 0%, #eef5ff 38%, #ffffff 100%);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-foreground: #f8fbff;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-foreground: #07111f;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-foreground-soft: #dbeafe;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-foreground-soft: #334155;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-muted: #9fb0ca;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-muted: #4b5d74;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-muted-soft: #7184a3;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-muted-soft: #64748b;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-grid-line: rgba(255, 255, 255, 0.055);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-grid-line: rgba(15, 23, 42, 0.045);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-card-bg: rgba(15, 28, 52, 0.78);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-card-bg: rgba(255, 255, 255, 0.8);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-card-bg-strong: rgba(18, 34, 62, 0.92);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-card-bg-strong: rgba(255, 255, 255, 0.92);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-card-bg: rgba(248, 250, 252, 0.94);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-card-bg: rgba(255, 255, 255, 0.94);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-card-border: rgba(255, 255, 255, 0.2);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-card-border: rgba(148, 163, 184, 0.22);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-band-bg: #0d1a2e;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-band-bg: #ffffff;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-band-border: rgba(148, 163, 184, 0.12);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-band-border: rgba(148, 163, 184, 0.15);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-fade: #0d1a2e;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-fade: #ffffff;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-partner-header-color: #94a3b8;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-partner-header-color: #64748b;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-card-border: rgba(148, 163, 184, 0.18);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-card-border: rgba(148, 163, 184, 0.22);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-card-shadow: 0 20px 60px rgba(0, 0, 0, 0.34);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-card-shadow: 0 18px 55px rgba(15, 23, 42, 0.08);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-secondary-button-bg: rgba(15, 28, 52, 0.82);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-secondary-button-bg: rgba(255, 255, 255, 0.74);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-secondary-button-border: rgba(148, 163, 184, 0.2);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-secondary-button-border: rgba(15, 23, 42, 0.12);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-operations-panel: linear-gradient(145deg, rgba(15, 28, 52, 0.92), rgba(11, 22, 40, 0.82));
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-operations-panel: linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(239, 246, 255, 0.82));
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-operations-map: radial-gradient(circle at 54% 45%, rgba(37, 99, 235, 0.28), transparent 14rem), linear-gradient(135deg, #0f1d35, #101827);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-operations-map: radial-gradient(circle at 54% 45%, rgba(37, 99, 235, 0.22), transparent 14rem), linear-gradient(135deg, #eaf2ff, #ffffff);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-map-grid-line: rgba(255, 255, 255, 0.06);
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-map-grid-line: rgba(15, 23, 42, 0.052);
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-modal-bg: #0f1d35;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-modal-bg: #ffffff;
  `}
  ${(p) => (p.$isDarkMode) && css`
    --home-modal-close-bg: #17243a;
  `}
  ${(p) => (!p.$isDarkMode) && css`
    --home-modal-close-bg: #f8fafc;
  `}
`;

export const StyledMotionBox9 = styled(MotionBox).attrs<{ $left: string | number; $top: string | number; $left3: string | number }>((p) => ({ style: { "--left": p.$left, "--top": p.$top, "--left3": p.$left3 } }))<{ $left: string | number; $top: string | number; $left3: string | number; $isCompactViewport?: boolean }>`
  ${(p) => (p.$isCompactViewport) && css`
    position: absolute;
    z-index: 3;
    min-width: 9.75rem;
    padding: 0.82rem 0.9rem;
    border-radius: 1.1rem;
    color: #ffffff;
    background: rgba(7, 17, 31, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.25);
    backdrop-filter: blur(18px);
    min-width: 7.5rem;
    padding: 0.5rem 0.6rem;
    border-radius: 0.8rem;
    left: var(--left);
    top: var(--top);
  `}
  ${(p) => (!p.$isCompactViewport) && css`
    position: absolute;
    z-index: 3;
    min-width: 9.75rem;
    padding: 0.82rem 0.9rem;
    border-radius: 1.1rem;
    color: #ffffff;
    background: rgba(7, 17, 31, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.25);
    backdrop-filter: blur(18px);
    left: var(--left3);
    top: var(--top);
  `}
`;

export const Stack2 = styled(MotionBox).attrs<{ $background: string | number }>((p) => ({ style: { "--background": p.$background } }))<{ $background: string | number }>`
  min-height: 18rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.35rem;
  border-radius: 1.6rem;
  background: var(--home-card-bg);
  border: 1px solid var(--home-card-border);
  box-shadow: var(--home-card-shadow);
  backdrop-filter: blur(18px);
  background: var(--background);
`;

export const Row22 = styled(Box).attrs<{ $color: string | number; $background: string | number }>((p) => ({ style: { "--color": p.$color, "--background": p.$background } }))<{ $color: string | number; $background: string | number }>`
  width: 3.25rem;
  height: 3.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 1.05rem;
  color: var(--color);
  background: var(--background);
`;

export const Row23 = styled(MotionAnchor)<{ $toneWhatsapp?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.35rem;
  padding: 0 1.35rem;
  border-radius: 999px;
  border: 0;
  font-size: 0.98rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  text-decoration: none;
  cursor: pointer;
  gap: 0.55rem;
  transition: box-shadow 0.2s ease, background 0.2s ease;
  width: 100%;
  min-height: 3.35rem;
  color: #ffffff;
  ${(p) => (p.$toneWhatsapp) && css`
    background: linear-gradient(135deg, #22c55e, #16a34a);
  `}
  ${(p) => (!p.$toneWhatsapp) && css`
    background: linear-gradient(135deg, #0f4dd8, #2563eb);
  `}
`;

export const StyledText15 = styled(Text)<{ $metricValue?: boolean }>`
  display: block;
  color: var(--home-foreground);
  font-size: clamp(1.3rem, 3vw, 2rem);
  font-weight: 900;
  letter-spacing: -0.06em;
  ${(p) => (p.$metricValue) && css`
    font-size: clamp(1.15rem, 2.4vw, 1.5rem);
  `}
  ${(p) => (!p.$metricValue) && css`
    font-size: clamp(1.3rem, 3vw, 2rem);
  `}
  ${(p) => (p.$metricValue) && css`
    letter-spacing: -0.03em;
  `}
  ${(p) => (!p.$metricValue) && css`
    letter-spacing: -0.06em;
  `}
`;
