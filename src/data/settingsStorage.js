const SETTINGS_KEY =
  "speechcare-settings";

const DEFAULT_SETTINGS = {
  clinic: {
    clinicName: "SpeechCare Clinic",
    clinicEmail: "",
    clinicPhone: "",
    clinicAddress: "",
    website: "",
  },

  therapist: {
    fullName: "Sara Therapist",
    jobTitle: "Speech Therapist",
    email: "",
    phone: "",
    licenseNumber: "",
  },

  appointments: {
    defaultStatus: "Scheduled",
    allowPastAppointments: false,
    preventDoubleBooking: true,
    defaultTherapyType:
      "Articulation Therapy",
  },

  notifications: {
    appointmentReminders: true,
    paymentReminders: true,
    sessionNoteReminders: true,
    browserNotifications: false,
  },

  appearance: {
    theme: "light",
    compactMode: false,
    reduceMotion: false,
  },

  security: {
    autoLogoutMinutes: 30,
    requirePasswordOnSensitiveActions:
      false,
  },
};

export function getSettings() {
  try {
    const savedSettings =
      localStorage.getItem(
        SETTINGS_KEY
      );

    if (!savedSettings) {
      return DEFAULT_SETTINGS;
    }

    const parsedSettings =
      JSON.parse(savedSettings);

    return {
      clinic: {
        ...DEFAULT_SETTINGS.clinic,
        ...parsedSettings.clinic,
      },

      therapist: {
        ...DEFAULT_SETTINGS.therapist,
        ...parsedSettings.therapist,
      },

      appointments: {
        ...DEFAULT_SETTINGS.appointments,
        ...parsedSettings.appointments,
      },

      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        ...parsedSettings.notifications,
      },

      appearance: {
        ...DEFAULT_SETTINGS.appearance,
        ...parsedSettings.appearance,
      },

      security: {
        ...DEFAULT_SETTINGS.security,
        ...parsedSettings.security,
      },
    };
  } catch (error) {
    console.error(
      "Could not load settings:",
      error
    );

    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(
  settings
) {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify(settings)
  );

  window.dispatchEvent(
    new Event(
      "speechcare-settings-updated"
    )
  );

  return settings;
}

export function resetSettings() {
  localStorage.removeItem(
    SETTINGS_KEY
  );

  window.dispatchEvent(
    new Event(
      "speechcare-settings-updated"
    )
  );

  return DEFAULT_SETTINGS;
}

export function getDefaultSettings() {
  return DEFAULT_SETTINGS;
}