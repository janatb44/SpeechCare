import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getSettings,
} from "../api/settingsApi";

const SettingsContext =
  createContext(null);

function mapBackendSettings(settings) {
  return {
    clinic: {
      clinicName:
        settings.clinicName ||
        "SpeechCare Clinic",

      clinicPhone:
        settings.clinicPhone || "",

      clinicAddress:
        settings.clinicAddress || "",
    },

    therapist: {
      fullName:
        settings.therapistName ||
        "Therapist",

      jobTitle:
        settings.therapistJobTitle ||
        "Speech Therapist",
    },

    appearance: {
      theme:
        settings.theme || "light",

      compactMode:
        Boolean(
          settings.compactMode
        ),

      reduceMotion:
        Boolean(
          settings.reduceMotion
        ),
    },
  };
}

export function SettingsProvider({
  children,
}) {
  const [settings, setSettings] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  async function refreshSettings() {
    try {
      setIsLoading(true);

      const result =
        await getSettings();

      setSettings(
        mapBackendSettings(
          result.settings
        )
      );
    } catch (error) {
      console.error(
        "Could not load global settings:",
        error
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setSettings,
        refreshSettings,
        isLoading,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context =
    useContext(
      SettingsContext
    );

  if (!context) {
    throw new Error(
      "useSettings must be used inside SettingsProvider."
    );
  }

  return context;
}