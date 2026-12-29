"use client";

import { AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, TruckIcon, XIcon } from "@ui/icons";
import { useEffect, useState, useSyncExternalStore } from "react";

import { PartnerLogo } from "@/components/homePage/partnerLogo";
import { useIsDarkMode } from "@/hooks/useResolvedTheme";

import {
  commandStats,
  contactOptions,
  ctaHighlights,
  features,
  flowCards,
  heroMetrics,
  partnerNames,
  proofPoints,
  routeStops,
  services,
  whatsappUrl,
} from "./homePage.constants";
import { Box } from "@ui/components/box";
import { LineBreak } from "@ui/components/text";
import { SvgDefs, SvgLinearGradient, SvgPath, SvgStop } from "@ui/components/svg";
import { MotionBox, MotionSvgPath } from "@ui/components/motion";
import { Grid, Grid10, Grid11, Grid2, Grid3, Grid4, Grid5, Grid6, Grid7, Grid8, Grid9, Row, Row10, Row11, Row12, Row13, Row14, Row15, Row16, Row17, Row18, Row19, Row2, Row20, Row21, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, StyledBox, StyledBox10, StyledBox11, StyledBox12, StyledBox13, StyledBox14, StyledBox15, StyledBox16, StyledBox17, StyledBox2, StyledBox3, StyledBox4, StyledBox5, StyledBox6, StyledBox7, StyledBox8, StyledBox9, StyledHeading, StyledHeading2, StyledHeading3, StyledHeading4, StyledHeading5, StyledHeading6, StyledHeading7, StyledMotionBox, StyledMotionBox2, StyledMotionBox3, StyledMotionBox4, StyledMotionBox5, StyledMotionBox6, StyledMotionBox7, StyledMotionBox8, StyledParagraph, StyledParagraph10, StyledParagraph2, StyledParagraph3, StyledParagraph4, StyledParagraph5, StyledParagraph6, StyledParagraph7, StyledParagraph8, StyledParagraph9, StyledSvg, StyledText, StyledText10, StyledText11, StyledText12, StyledText13, StyledText14, StyledText2, StyledText3, StyledText4, StyledText5, StyledText6, StyledText7, StyledText8, StyledText9, Row22, Row23, Stack2, StyledBox18, StyledMotionBox9, StyledText15 } from "./homePage.styled";

const revealViewport = { once: true, amount: 0.22 };

function useCompactViewport() {
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1024px)");
    const updateViewport = () => setIsCompactViewport(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  return isCompactViewport;
}

/** For a value that never changes after the page has loaded. */
const noChanges = () => () => {};

export function HomePage() {
  const [showContactOptions, setShowContactOptions] = useState(false);
  // The server can't know the setting, so the first drawing matches its page.
  const hydrated = useSyncExternalStore(noChanges, () => true, () => false);
  const shouldReduceMotion = Boolean(useReducedMotion()) && hydrated;
  const isDarkMode = useIsDarkMode();
  const isCompactViewport = useCompactViewport();
  const partnerLoop = [...partnerNames, ...partnerNames, ...partnerNames];

  const handleContactClick = () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setShowContactOptions(true);
  };

  const revealInitial = shouldReduceMotion ? false : { opacity: 0, y: 28 };
  const revealAnimate = { opacity: 1, y: 0 };
  const floatAnimation = shouldReduceMotion
    ? undefined
    : { y: [0, -12, 0], rotate: [0, 1.2, 0] };

  return (
    <StyledBox18 $isDarkMode={Boolean((isDarkMode))}>
      <StyledBox />
      <StyledBox2 />
      <StyledBox3 />

      <Row forwardedAs="section">
        <StyledBox4>
          <Grid>
            <Stack
              initial={false}
              animate={revealAnimate}
              transition={{ duration: 0.7, ease: "easeOut" }}
              $isCompactViewport={Boolean(isCompactViewport)}
            >
              <StyledHeading level={1}>
                Enterprise Transport{" "}
                <StyledText>Reimagined for Speed</StyledText>
              </StyledHeading>
              <StyledParagraph>
                Reliable employee mobility, executive cars, tempo travellers,
                and truck logistics for automotive manufacturers in
                Penukonda&apos;s KIA industrial corridor.
              </StyledParagraph>

              <Row2>
                <Row3
                  type="button"
                  onClick={handleContactClick}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                >
                  Start Now
                  <ArrowRightIcon size={18} />
                </Row3>
                <Row4
                  type="button"
                  onClick={handleContactClick}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                >
                  Contact Sales
                  <ArrowUpRightIcon size={18} />
                </Row4>
              </Row2>

              <Grid2 aria-label="Operations summary">
                {heroMetrics.map((metric) => (
                  <StyledMotionBox
                    key={metric.label}
                    whileHover={
                      shouldReduceMotion ? undefined : { y: -4, scale: 1.015 }
                    }
                  >
                    <StyledText15
                      $metricValue={Boolean(metric.value.length > 6)}
                    >
                      {metric.value}
                    </StyledText15>
                    <StyledText2>{metric.label}</StyledText2>
                  </StyledMotionBox>
                ))}
              </Grid2>
            </Stack>

            <StyledMotionBox2
              $isCompactViewport={Boolean(isCompactViewport)}
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: "easeOut" }}
            >
              <StyledMotionBox3
                $isCompactViewport={Boolean(isCompactViewport)}
                animate={floatAnimation}
                transition={{
                  duration: 8,
                  ease: "easeInOut",
                  repeat: Infinity,
                }}
              >
                <StyledBox5 />
                <Row5>
                  <Row6 aria-hidden="true">
                    <StyledText3 />
                    <StyledText4 />
                    <StyledText5 />
                  </Row6>
                  <StyledParagraph2>Operations Control</StyledParagraph2>
                  <Row7>
                    <StyledText6 />
                    Active
                  </Row7>
                </Row5>

                <StyledBox6 $isCompactViewport={Boolean(isCompactViewport)}>
                  <StyledBox7 />
                  <StyledSvg
                    aria-hidden="true"
                    focusable="false"
                    preserveAspectRatio="none"
                    viewBox="0 0 600 420"
                  >
                    <SvgPath
                      d="M72 268 C148 134 222 316 306 180 C374 70 456 142 526 72"
                      fill="none"
                      stroke="rgba(148, 163, 184, 0.22)"
                      strokeLinecap="round"
                      strokeWidth="16"
                    />
                    <MotionSvgPath
                      d="M72 268 C148 134 222 316 306 180 C374 70 456 142 526 72"
                      fill="none"
                      initial={shouldReduceMotion ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      stroke="url(#routeGlow)"
                      strokeDasharray="10 16"
                      strokeLinecap="round"
                      strokeWidth="6"
                      transition={{
                        duration: shouldReduceMotion ? 0 : 2.4,
                        ease: "easeInOut",
                        repeat: shouldReduceMotion ? 0 : Infinity,
                        repeatType: "reverse",
                      }}
                    />
                    <SvgDefs>
                      <SvgLinearGradient
                        id="routeGlow"
                        x1="0"
                        x2="1"
                        y1="0"
                        y2="1"
                      >
                        <SvgStop offset="0%" stopColor="#38bdf8" />
                        <SvgStop offset="48%" stopColor="#60a5fa" />
                        <SvgStop offset="100%" stopColor="#f87171" />
                      </SvgLinearGradient>
                    </SvgDefs>
                  </StyledSvg>

                  <Row8
                    $isCompactViewport={Boolean(isCompactViewport)}
                    animate={shouldReduceMotion ? undefined : { x: [0, 12, 0] }}
                    transition={{
                      duration: 4.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <TruckIcon size={18} />
                    Fleet on schedule
                  </Row8>

                  {routeStops.map((stop, index) => (
                    <StyledMotionBox9
                      key={stop.label}
                      $left={`clamp(0.5rem, ${(stop).left}, calc(100% - 8.25rem))`}
                      $top={(stop).top}
                      $left3={`clamp(0.75rem, ${(stop).left}, calc(100% - 10.75rem))`}
                      $isCompactViewport={Boolean(isCompactViewport)}
                      initial={false}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.35 + index * 0.16, duration: 0.5 }}
                    >
                      <StyledText7 />
                      <StyledText8 $isCompactViewport={Boolean(isCompactViewport)}>{stop.label}</StyledText8>
                      <StyledText9 $isCompactViewport={Boolean(isCompactViewport)}>{stop.status}</StyledText9>
                    </StyledMotionBox9>
                  ))}
                </StyledBox6>

                <Grid3 $isCompactViewport={Boolean(isCompactViewport)}>
                  {commandStats.map((stat) => (
                    <StyledBox8 key={stat.label} $isCompactViewport={Boolean(isCompactViewport)}>
                      <StyledText10 $isCompactViewport={Boolean(isCompactViewport)}>{stat.value}</StyledText10>
                      <StyledText11 $isCompactViewport={Boolean(isCompactViewport)}>{stat.label}</StyledText11>
                    </StyledBox8>
                  ))}
                </Grid3>
              </StyledMotionBox3>
            </StyledMotionBox2>
          </Grid>
        </StyledBox4>
      </Row>

      <StyledBox9 forwardedAs="section" id="services">
        <StyledBox4>
          <Grid4
            initial={revealInitial}
            whileInView={revealAnimate}
            viewport={revealViewport}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <StyledHeading2 level={2}>Our Services</StyledHeading2>
            <StyledParagraph3>
              A tighter, safer transport layer for the automotive industry:
              workforce movement, executive mobility, crew vans, and parts
              logistics working as one Penukonda industrial system.
            </StyledParagraph3>
          </Grid4>

          <Grid5>
            {services.map((service, index) => {
              const ServiceIcon = service.icon;

              return (
                <Stack2 forwardedAs="article"
                  key={service.title}
                  $background={`linear-gradient(180deg, ${(service.accent)}18, var(--home-card-bg) 48%)`}
                  initial={revealInitial}
                  whileInView={revealAnimate}
                  viewport={revealViewport}
                  transition={{
                    delay: index * 0.08,
                    duration: 0.55,
                    ease: "easeOut",
                  }}
                  whileHover={
                    shouldReduceMotion ? undefined : { y: -8, scale: 1.012 }
                  }
                >
                  <Box>
                    <Row22 $color={(service.accent)} $background={`${(service.accent)}14`}>
                      <ServiceIcon size={26} />
                    </Row22>
                    <StyledHeading3 level={3}>{service.title}</StyledHeading3>
                    <StyledParagraph4>
                      {service.description}
                    </StyledParagraph4>
                  </Box>
                  <Row9 aria-hidden="true">
                    <ArrowUpRightIcon size={18} />
                  </Row9>
                </Stack2>
              );
            })}
          </Grid5>
        </StyledBox4>
      </StyledBox9>

      <StyledBox10 forwardedAs="section" id="partners">
        <StyledBox4>
          <StyledParagraph5>Trusted by Industry Leaders</StyledParagraph5>
        </StyledBox4>
        <StyledBox11>
          <StyledBox12 />
          <StyledBox13 />
          <Row10
            animate={shouldReduceMotion ? undefined : { x: ["0%", "-33.333%"] }}
            transition={{
              duration: partnerLoop.length * 2.5,
              ease: "linear",
              repeat: Infinity,
            }}
          >
            {partnerLoop.map((partner, index) => (
              <StyledMotionBox4
                key={`${partner}-${index}`}
                whileHover={
                  shouldReduceMotion ? undefined : { opacity: 1, scale: 1.06 }
                }
              >
                <PartnerLogo name={partner} />
              </StyledMotionBox4>
            ))}
          </Row10>
        </StyledBox11>
      </StyledBox10>

      <StyledBox9 forwardedAs="section" id="operations">
        <StyledBox4>
          <Grid6>
            <MotionBox
              initial={revealInitial}
              whileInView={revealAnimate}
              viewport={revealViewport}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <StyledHeading2 level={2}>
                Precision Logistics. Zero Downtime.
              </StyledHeading2>
              <StyledParagraph6>
                We combine route discipline, driver coordination, vehicle
                readiness, and responsive communication so every shift and every
                load moves with confidence.
              </StyledParagraph6>

              <Grid7>
                {features.map((feature, index) => {
                  const FeatureIcon = feature.icon;

                  return (
                    <Grid8 forwardedAs="article"
                      key={feature.title}
                      initial={revealInitial}
                      whileInView={revealAnimate}
                      viewport={revealViewport}
                      transition={{
                        delay: index * 0.08,
                        duration: 0.55,
                        ease: "easeOut",
                      }}
                    >
                      <Row11>
                        <FeatureIcon size={22} />
                      </Row11>
                      <Box>
                        <StyledText12>{feature.label}</StyledText12>
                        <StyledHeading4 level={3}>{feature.title}</StyledHeading4>
                        <StyledParagraph7>
                          {feature.description}
                        </StyledParagraph7>
                      </Box>
                    </Grid8>
                  );
                })}
              </Grid7>
            </MotionBox>

            <StyledMotionBox5
              $isCompactViewport={Boolean(isCompactViewport)}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={revealAnimate}
              viewport={revealViewport}
              transition={{ duration: 0.65, ease: "easeOut" }}
            >
              <StyledBox14 $isCompactViewport={Boolean(isCompactViewport)}>
                <StyledBox15 />
                <StyledMotionBox6
                  animate={
                    shouldReduceMotion ? undefined : { rotate: [-16, -14, -16] }
                  }
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <Row12
                  $isCompactViewport={Boolean(isCompactViewport)}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                        boxShadow: [
                          "0 24px 60px rgba(37, 99, 235, 0.34)",
                          "0 24px 80px rgba(37, 99, 235, 0.52)",
                          "0 24px 60px rgba(37, 99, 235, 0.34)",
                        ],
                      }
                  }
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <StyledText13 $isCompactViewport={Boolean(isCompactViewport)}>
                    Live
                    <LineBreak />
                    Operations
                  </StyledText13>
                </Row12>

                <Grid9 $isCompactViewport={Boolean(isCompactViewport)}>
                  {flowCards.map((card) => {
                    const FlowIcon = card.icon;

                    return (
                      <StyledBox16 forwardedAs="article" key={card.title} $isCompactViewport={Boolean(isCompactViewport)}>
                        <Row13>
                          <FlowIcon size={19} />
                        </Row13>
                        <StyledHeading5 level={3} $isCompactViewport={Boolean(isCompactViewport)}>{card.title}</StyledHeading5>
                        <StyledParagraph8 $isCompactViewport={Boolean(isCompactViewport)}>{card.text}</StyledParagraph8>
                      </StyledBox16>
                    );
                  })}
                </Grid9>
              </StyledBox14>
            </StyledMotionBox5>
          </Grid6>

          <Grid10>
            {proofPoints.map((point) => (
              <Row14
                key={point}
                initial={revealInitial}
                whileInView={revealAnimate}
                viewport={revealViewport}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <StyledText14 />
                {point}
              </Row14>
            ))}
          </Grid10>
        </StyledBox4>
      </StyledBox9>

      <StyledBox17 forwardedAs="section" id="contact">
        <StyledBox4>
          <StyledMotionBox7
            initial={shouldReduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={revealAnimate}
            viewport={revealViewport}
            transition={{ duration: 0.65, ease: "easeOut" }}
          >
            <StyledHeading6 level={2}>Ready to Optimize Your Logistics?</StyledHeading6>
            <StyledParagraph9>
              Talk to the operations team and turn daily movement into a
              reliable, modern transport experience.
            </StyledParagraph9>

            <Row15>
              <Row16>
                {ctaHighlights.map((highlight) => {
                  const HighlightIcon = highlight.icon;

                  return (
                    <Row17 key={highlight.text}>
                      <HighlightIcon size={16} />
                      {highlight.text}
                    </Row17>
                  );
                })}
              </Row16>

              <Row3
                type="button"
                onClick={handleContactClick}
                whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
              >
                Contact Us Today
                <ArrowRightIcon size={18} />
              </Row3>
            </Row15>
          </StyledMotionBox7>
        </StyledBox4>
      </StyledBox17>

      <AnimatePresence>
        {showContactOptions && (
          <Row18
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="homepage-contact-title"
          >
            <StyledMotionBox8
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={
                shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }
              }
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Row19>
                <StyledHeading7 level={3} id="homepage-contact-title">
                  Contact Us
                </StyledHeading7>
                <Row20
                  type="button"
                  aria-label="Close contact options"
                  onClick={() => setShowContactOptions(false)}
                >
                  <XIcon size={19} />
                </Row20>
              </Row19>
              <Grid11>
                <StyledParagraph10>
                  Choose how you want to connect with the Sri Srinivasa
                  operations team.
                </StyledParagraph10>
                {contactOptions.map((option) => {
                  const OptionIcon = option.icon;
                  const isExternal = option.href.startsWith("https://");

                  return (
                    <Row23
                      key={option.label}
                      href={option.href}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      $toneWhatsapp={Boolean((option.tone) === "whatsapp")}
                      target={isExternal ? "_blank" : undefined}
                      whileTap={
                        shouldReduceMotion ? undefined : { scale: 0.98 }
                      }
                    >
                      <OptionIcon size={20} />
                      {option.label}
                    </Row23>
                  );
                })}
                <Row21>
                  <CheckIcon size={16} />
                  Quick response during operating hours
                </Row21>
              </Grid11>
            </StyledMotionBox8>
          </Row18>
        )}
      </AnimatePresence>
    </StyledBox18>
  );
}
