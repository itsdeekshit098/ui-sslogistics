"use client";

import { motion } from "framer-motion";
import { Anchor } from "../anchor";
import { Box } from "../box";
import { ButtonBase } from "../buttonBase";
import { SvgPath } from "../svg";
import { Text } from "../text";

/*
 * The library's own primitives, made animatable with framer-motion. Give them
 * `initial`, `animate`, `whileHover` and the rest exactly as on `motion.div`.
 * App code never uses `motion.div`, `motion.span` and so on: those are bare
 * HTML elements.
 */

export const MotionBox = motion.create(Box);
export const MotionText = motion.create(Text);
export const MotionButton = motion.create(ButtonBase);
export const MotionAnchor = motion.create(Anchor);
export const MotionSvgPath = motion.create(SvgPath);
