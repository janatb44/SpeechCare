const ASSESSMENTS_KEY =
  "speechcare-assessments";

export function getAssessments() {
  try {
    const savedAssessments =
      localStorage.getItem(
        ASSESSMENTS_KEY
      );

    return savedAssessments
      ? JSON.parse(savedAssessments)
      : [];
  } catch (error) {
    console.error(
      "Could not load assessments:",
      error
    );

    return [];
  }
}

function saveAssessments(
  assessments
) {
  localStorage.setItem(
    ASSESSMENTS_KEY,
    JSON.stringify(assessments)
  );
}

export function addAssessment(
  assessmentData
) {
  const assessments =
    getAssessments();

  const newAssessment = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `assessment-${Date.now()}`,

    patientId:
      assessmentData.patientId,

    assessmentDate:
      assessmentData.assessmentDate ||
      "",

    referralReason:
      assessmentData.referralReason ||
      "",

    caregiverConcerns:
      assessmentData.caregiverConcerns ||
      "",

    medicalHistory:
      assessmentData.medicalHistory ||
      "",

    developmentalHistory:
      assessmentData.developmentalHistory ||
      "",

    hearingInformation:
      assessmentData.hearingInformation ||
      "",

    languagesSpoken:
      assessmentData.languagesSpoken ||
      "",

    communicationEnvironment:
      assessmentData.communicationEnvironment ||
      "",

    assessmentTools:
      assessmentData.assessmentTools ||
      "",

    standardizedScores:
      assessmentData.standardizedScores ||
      "",

    clinicalObservations:
      assessmentData.clinicalObservations ||
      "",

    strengths:
      assessmentData.strengths ||
      "",

    areasOfNeed:
      assessmentData.areasOfNeed ||
      "",

    functionalImpact:
      assessmentData.functionalImpact ||
      "",

    clinicalImpression:
      assessmentData.clinicalImpression ||
      "",

    recommendations:
      assessmentData.recommendations ||
      "",

    status:
      assessmentData.status ||
      "Draft",

    therapistName:
      assessmentData.therapistName ||
      "",

    signedAt:
      assessmentData.signedAt ||
      "",

    createdAt:
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),
  };

  const updatedAssessments = [
    ...assessments,
    newAssessment,
  ];

  saveAssessments(
    updatedAssessments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-assessments-updated"
    )
  );

  return newAssessment;
}

export function updateAssessment(
  assessmentId,
  updates
) {
  const assessments =
    getAssessments();

  const updatedAssessments =
    assessments.map(
      (assessment) => {
        if (
          String(
            assessment.id
          ) !==
          String(
            assessmentId
          )
        ) {
          return assessment;
        }

        return {
          ...assessment,
          ...updates,

          updatedAt:
            new Date().toISOString(),
        };
      }
    );

  saveAssessments(
    updatedAssessments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-assessments-updated"
    )
  );

  return updatedAssessments.find(
    (assessment) =>
      String(
        assessment.id
      ) ===
      String(
        assessmentId
      )
  );
}

export function deleteAssessment(
  assessmentId
) {
  const assessments =
    getAssessments();

  const updatedAssessments =
    assessments.filter(
      (assessment) =>
        String(
          assessment.id
        ) !==
        String(
          assessmentId
        )
    );

  saveAssessments(
    updatedAssessments
  );

  window.dispatchEvent(
    new Event(
      "speechcare-assessments-updated"
    )
  );
}

export function getAssessmentsByPatientId(
  patientId
) {
  return getAssessments().filter(
    (assessment) =>
      String(
        assessment.patientId
      ) ===
      String(
        patientId
      )
  );
}

export function getLatestAssessmentByPatientId(
  patientId
) {
  const patientAssessments =
    getAssessmentsByPatientId(
      patientId
    );

  return (
    patientAssessments
      .sort(
        (first, second) =>
          new Date(
            second.assessmentDate ||
            second.createdAt
          ) -
          new Date(
            first.assessmentDate ||
            first.createdAt
          )
      )[0] || null
  );
}