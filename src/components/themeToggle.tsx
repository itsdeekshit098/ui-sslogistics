"use client"

import * as React from "react"
import { useTheme } from "@wrksz/themes/client"
import { ComponentsThemeToggleButton1, StyledMoonIcon, StyledSunIcon, Text2 } from "./themeToggle.styled";

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()

  return (
    <ComponentsThemeToggleButton1 data-testid="components-themeToggle-button-1"
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <StyledSunIcon size={20} />
      <StyledMoonIcon size={20} />
      <Text2>Toggle theme</Text2>
    </ComponentsThemeToggleButton1>
  )
}
