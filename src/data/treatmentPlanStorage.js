const TREATMENT_PLANS_KEY =
  "speechcare-treatment-plans";

export function getTreatmentPlans() {
  try {
    const savedPlans =
      localStorage.getItem(
        TREATMENT_PLANS_KEY
      );

    return savedPlans
      ? JSON.parse(savedPlans)
      : [];
  } catch (error) {
    console.error(
      "Could not load treatment plans:",
      error
    );

    return [];
  }
}

function saveTreatmentPlans(
  treatmentPlans
) {
  localStorage.setItem(
    TREATMENT_PLANS_KEY,
    JSON.stringify(treatmentPlans)
  );
}

export function addTreatmentPlan(
  treatmentPlanData
) {
  const treatmentPlans =
    getTreatmentPlans();

  const newTreatmentPlan = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `treatment-plan-${Date.now()}`,

    patientId:
      treatmentPlanData.patientId,

    startDate:
      treatmentPlanData.startDate ||
      "",

    primaryClinicalFocus:
      treatmentPlanData.primaryClinicalFocus ||
      "",

    recommendedFrequency:
      treatmentPlanData.recommendedFrequency ||
      "",

    sessionDuration:
      treatmentPlanData.sessionDuration ||
      "",

    reviewDate:
      treatmentPlanData.reviewDate ||
      "",

    longTermOutcome:
      treatmentPlanData.longTermOutcome ||
      "",

    treatmentApproach:
      treatmentPlanData.treatmentApproach ||
      "",

    caregiverInvolvement:
      treatmentPlanData.caregiverInvolvement ||
      "",

    homeProgramExpectations:
      treatmentPlanData.homeProgramExpectations ||
      "",

    dischargeCriteria:
      treatmentPlanData.dischargeCriteria ||
      "",

    status:
      treatmentPlanData.status ||
      "Draft",

    therapistName:
      treatmentPlanData.therapistName ||
      "",

    signedAt:
      treatmentPlanData.signedAt ||
      "",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  };

  const updatedPlans = [
    ...treatmentPlans,
    newTreatmentPlan,
  ];

  saveTreatmentPlans(
    updatedPlans
  );

  window.dispatchEvent(
    new Event(
      "speechcare-treatment-plans-updated"
    )
  );

  return newTreatmentPlan;
}

export function updateTreatmentPlan(
  treatmentPlanId,
  updates
) {
  const treatmentPlans =
    getTreatmentPlans();

  const updatedPlans =
    treatmentPlans.map((plan) => {
      if (
        String(plan.id) !==
        String(treatmentPlanId)
      ) {
        return plan;
      }

      return {
        ...plan,
        ...updates,

        updatedAt:
          new Date().toISOString(),
      };
    });

  saveTreatmentPlans(
    updatedPlans
  );

  window.dispatchEvent(
    new Event(
      "speechcare-treatment-plans-updated"
    )
  );

  return updatedPlans.find(
    (plan) =>
      String(plan.id) ===
      String(treatmentPlanId)
  );
}

export function deleteTreatmentPlan(
  treatmentPlanId
) {
  const treatmentPlans =
    getTreatmentPlans();

  const updatedPlans =
    treatmentPlans.filter(
      (plan) =>
        String(plan.id) !==
        String(treatmentPlanId)
    );

  saveTreatmentPlans(
    updatedPlans
  );

  window.dispatchEvent(
    new Event(
      "speechcare-treatment-plans-updated"
    )
  );
}

export function getTreatmentPlansByPatientId(
  patientId
) {
  return getTreatmentPlans().filter(
    (plan) =>
      String(plan.patientId) ===
      String(patientId)
  );
}

export function getLatestTreatmentPlanByPatientId(
  patientId
) {
  const patientPlans =
    getTreatmentPlansByPatientId(
      patientId
    );

  return (
    patientPlans
      .sort(
        (first, second) =>
          new Date(
            second.startDate ||
            second.createdAt
          ) -
          new Date(
            first.startDate ||
            first.createdAt
          )
      )[0] || null
  );
}