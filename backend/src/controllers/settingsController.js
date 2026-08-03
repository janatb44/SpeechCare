const {
  createDefaultSettings,
  deleteSettingsByUserId,
  getSettingsByUserId,
  updateSettings,
} = require("../models/settingsModel");

function cleanOptionalText(value) {
  if (
    value === undefined ||
    value === null
  ) {
    return null;
  }

  const cleaned =
    String(value).trim();

  return cleaned || null;
}

async function getMySettings(
  request,
  response
) {
  let settings =
    await getSettingsByUserId(
      request.user.id
    );

  if (!settings) {
    settings =
      await createDefaultSettings(
        request.user.id
      );
  }

  return response.json({
    settings,
  });
}

async function saveMySettings(
  request,
  response
) {
  const current =
    (await getSettingsByUserId(
      request.user.id
    )) ||
    (await createDefaultSettings(
      request.user.id
    ));

  const {
    clinicName =
      current.clinicName,
    clinicPhone =
      current.clinicPhone,
    clinicAddress =
      current.clinicAddress,
    therapistName =
      current.therapistName,
    therapistJobTitle =
      current.therapistJobTitle,
    defaultTherapyType =
      current.defaultTherapyType,
    preventDoubleBooking =
      current.preventDoubleBooking,
    allowPastAppointments =
      current.allowPastAppointments,
    appointmentReminders =
      current.appointmentReminders,
    paymentReminders =
      current.paymentReminders,
    sessionNoteReminders =
      current.sessionNoteReminders,
    theme =
      current.theme,
    compactMode =
      current.compactMode,
    reduceMotion =
      current.reduceMotion,
    autoLogoutMinutes =
      current.autoLogoutMinutes,
  } = request.body;

  if (!clinicName?.trim()) {
    return response.status(400).json({
      message:
        "Clinic name is required.",
    });
  }

  if (
    !["light", "dark"].includes(
      theme
    )
  ) {
    return response.status(400).json({
      message:
        "Theme must be light or dark.",
    });
  }

  const logoutMinutes =
    Number(autoLogoutMinutes);

  if (
    !Number.isInteger(
      logoutMinutes
    ) ||
    logoutMinutes < 5
  ) {
    return response.status(400).json({
      message:
        "Automatic logout must be at least 5 minutes.",
    });
  }

  const settings =
    await updateSettings(
      request.user.id,
      {
        clinicName:
          clinicName.trim(),
        clinicPhone:
          cleanOptionalText(
            clinicPhone
          ),
        clinicAddress:
          cleanOptionalText(
            clinicAddress
          ),
        therapistName:
          cleanOptionalText(
            therapistName
          ),
        therapistJobTitle:
          cleanOptionalText(
            therapistJobTitle
          ),
        defaultTherapyType:
          String(
            defaultTherapyType ||
            "Articulation Therapy"
          ).trim(),
        preventDoubleBooking:
          Boolean(
            preventDoubleBooking
          ),
        allowPastAppointments:
          Boolean(
            allowPastAppointments
          ),
        appointmentReminders:
          Boolean(
            appointmentReminders
          ),
        paymentReminders:
          Boolean(
            paymentReminders
          ),
        sessionNoteReminders:
          Boolean(
            sessionNoteReminders
          ),
        theme,
        compactMode:
          Boolean(compactMode),
        reduceMotion:
          Boolean(reduceMotion),
        autoLogoutMinutes:
          logoutMinutes,
      }
    );

  return response.json({
    message:
      "Settings saved successfully.",
    settings,
  });
}

async function resetMySettings(
  request,
  response
) {
  await deleteSettingsByUserId(
    request.user.id
  );

  const settings =
    await createDefaultSettings(
      request.user.id
    );

  return response.json({
    message:
      "Settings reset successfully.",
    settings,
  });
}

module.exports = {
  getMySettings,
  resetMySettings,
  saveMySettings,
};
