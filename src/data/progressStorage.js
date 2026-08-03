const PROGRESS_REVIEWS_KEY =
  "speechcare-progress-reviews";

export function getProgressReviews() {
  try {
    const savedReviews =
      localStorage.getItem(
        PROGRESS_REVIEWS_KEY
      );

    return savedReviews
      ? JSON.parse(savedReviews)
      : [];
  } catch (error) {
    console.error(
      "Could not load progress reviews:",
      error
    );

    return [];
  }
}

function saveProgressReviews(
  reviews
) {
  localStorage.setItem(
    PROGRESS_REVIEWS_KEY,
    JSON.stringify(reviews)
  );
}

function notifyProgressUpdate() {
  window.dispatchEvent(
    new Event(
      "speechcare-progress-updated"
    )
  );
}

export function addProgressReview(
  reviewData
) {
  const reviews =
    getProgressReviews();

  const now =
    new Date().toISOString();

  const newReview = {
    id:
      typeof crypto !==
        "undefined" &&
      typeof crypto.randomUUID ===
        "function"
        ? crypto.randomUUID()
        : `progress-review-${Date.now()}`,

    patientId:
      reviewData.patientId,

    reviewDate:
      reviewData.reviewDate ||
      "",

    reviewPeriodStart:
      reviewData.reviewPeriodStart ||
      "",

    reviewPeriodEnd:
      reviewData.reviewPeriodEnd ||
      "",

    therapistName:
      reviewData.therapistName ||
      "",

    overallSummary:
      reviewData.overallSummary ||
      "",

    functionalChange:
      reviewData.functionalChange ||
      "",

    caregiverFeedback:
      reviewData.caregiverFeedback ||
      "",

    barriers:
      reviewData.barriers ||
      "",

    recommendations:
      reviewData.recommendations ||
      "",

    planChanges:
      reviewData.planChanges ||
      "",

    goalReviews:
      Array.isArray(
        reviewData.goalReviews
      )
        ? reviewData.goalReviews.map(
            (goalReview) => ({
              goalId:
                goalReview.goalId ||
                "",

              baselineValue:
                Number(
                  goalReview.baselineValue
                ) || 0,

              currentValue:
                Number(
                  goalReview.currentValue
                ) || 0,

              targetValue:
                Number(
                  goalReview.targetValue
                ) || 0,

              status:
                goalReview.status ||
                "Progressing",

              clinicalComment:
                goalReview.clinicalComment ||
                "",
            })
          )
        : [],

    status:
      reviewData.status ||
      "Draft",

    signedAt:
      reviewData.signedAt ||
      "",

    createdAt: now,

    updatedAt: now,
  };

  const updatedReviews = [
    ...reviews,
    newReview,
  ];

  saveProgressReviews(
    updatedReviews
  );

  notifyProgressUpdate();

  return newReview;
}

export function updateProgressReview(
  reviewId,
  updates
) {
  const reviews =
    getProgressReviews();

  const updatedReviews =
    reviews.map((review) => {
      if (
        String(review.id) !==
        String(reviewId)
      ) {
        return review;
      }

      return {
        ...review,
        ...updates,

        goalReviews:
          updates.goalReviews !==
            undefined &&
          Array.isArray(
            updates.goalReviews
          )
            ? updates.goalReviews.map(
                (goalReview) => ({
                  goalId:
                    goalReview.goalId ||
                    "",

                  baselineValue:
                    Number(
                      goalReview.baselineValue
                    ) || 0,

                  currentValue:
                    Number(
                      goalReview.currentValue
                    ) || 0,

                  targetValue:
                    Number(
                      goalReview.targetValue
                    ) || 0,

                  status:
                    goalReview.status ||
                    "Progressing",

                  clinicalComment:
                    goalReview.clinicalComment ||
                    "",
                })
              )
            : review.goalReviews ||
              [],

        updatedAt:
          new Date().toISOString(),
      };
    });

  saveProgressReviews(
    updatedReviews
  );

  notifyProgressUpdate();

  return updatedReviews.find(
    (review) =>
      String(review.id) ===
      String(reviewId)
  );
}

export function deleteProgressReview(
  reviewId
) {
  const reviews =
    getProgressReviews();

  const updatedReviews =
    reviews.filter(
      (review) =>
        String(review.id) !==
        String(reviewId)
    );

  saveProgressReviews(
    updatedReviews
  );

  notifyProgressUpdate();
}

export function getProgressReviewsByPatientId(
  patientId
) {
  return getProgressReviews()
    .filter(
      (review) =>
        String(review.patientId) ===
        String(patientId)
    )
    .sort(
      (first, second) =>
        new Date(
          second.reviewDate ||
          second.createdAt
        ) -
        new Date(
          first.reviewDate ||
          first.createdAt
        )
    );
}

export function getLatestProgressReviewByPatientId(
  patientId
) {
  return (
    getProgressReviewsByPatientId(
      patientId
    )[0] || null
  );
}