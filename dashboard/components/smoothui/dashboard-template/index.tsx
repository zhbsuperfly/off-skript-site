"use client";

import Toaster from "@/components/smoothui/toast";
import { cn } from "@/lib/utils";
import type { PipelineSnapshot } from "@/lib/pipeline/types";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { DURATION_INSTANT, EASE_OUT } from "@/components/smoothui/lib/animation";
import {
  type AppScreen,
  type DashboardScreen,
} from "./dashboard-data";
import { DashboardShell } from "./dashboard-shell";
import { OverviewScreen } from "./overview-screen";
import { PipelineScreen } from "./pipeline-screen";
import { ProfileScreen } from "./profile-screen";
import { SettingsScreen } from "./settings-screen";
import { WeeklyScreen } from "./weekly-screen";

const SCREEN_FADE = { duration: 0.2, ease: EASE_OUT };

export interface DashboardTemplateProps {
  className?: string;
  snapshot: PipelineSnapshot;
  defaultScreen?: DashboardScreen;
  onScreenChange?: (screen: DashboardScreen) => void;
  screen?: DashboardScreen;
}

/**
 * Offskript's internal back office. Pipeline numbers are read on the server
 * from the Tilt State Pipeline sheet and passed in as `snapshot`.
 */
const DashboardTemplate = ({
  className,
  snapshot,
  defaultScreen = "overview",
  onScreenChange,
  screen: screenProp,
}: DashboardTemplateProps) => {
  const [internalScreen, setInternalScreen] =
    useState<DashboardScreen>(defaultScreen);
  const screen = screenProp ?? internalScreen;
  const shouldReduceMotion = useReducedMotion();

  const navigate = (next: DashboardScreen) => {
    setInternalScreen(next);
    onScreenChange?.(next);
  };

  const transition = shouldReduceMotion ? DURATION_INSTANT : SCREEN_FADE;
  const appScreen: AppScreen =
    screen === "pipeline" ||
    screen === "weekly" ||
    screen === "profile" ||
    screen === "settings"
      ? screen
      : "overview";

  return (
    <Toaster>
      <div
        className={cn(
          "relative flex h-full min-h-0 w-full overflow-hidden bg-background text-foreground",
          className,
        )}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            animate={{ opacity: 1 }}
            className="flex min-h-0 w-full"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="app"
            transition={transition}
          >
            <DashboardShell
              onNavigate={navigate}
              onSignOut={() => {
                // Full navigation so the browser drops HTTP basic auth.
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.href = "/logout";
              }}
              screen={appScreen}
              snapshot={snapshot}
            >
              <AppScreenView
                navigate={navigate}
                screen={appScreen}
                snapshot={snapshot}
              />
            </DashboardShell>
          </motion.div>
        </AnimatePresence>
      </div>
    </Toaster>
  );
};

const AppScreenView = ({
  navigate,
  screen,
  snapshot,
}: {
  navigate: (screen: DashboardScreen) => void;
  screen: AppScreen;
  snapshot: PipelineSnapshot;
}) => {
  switch (screen) {
    case "pipeline":
      return <PipelineScreen snapshot={snapshot} />;
    case "weekly":
      return <WeeklyScreen snapshot={snapshot} />;
    case "profile":
      return <ProfileScreen onNavigate={navigate} />;
    case "settings":
      return (
        <SettingsScreen
          onNavigate={navigate}
          onSignOut={() => {
            // Full navigation so the browser drops HTTP basic auth.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.href = "/logout";
          }}
        />
      );
    default:
      return <OverviewScreen onNavigate={navigate} snapshot={snapshot} />;
  }
};

export default DashboardTemplate;
export type {
  AppScreen,
  AuthScreen,
  DashboardScreen,
} from "./dashboard-data";
