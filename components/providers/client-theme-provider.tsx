"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/components/providers/theme-provider";

export default function ClientThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ThemeProvider><MotionConfig reducedMotion="user">{children}</MotionConfig></ThemeProvider>;
}
