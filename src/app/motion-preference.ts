/** Explicit local preview opt-in. Production always follows the OS preference. */
export const previewMotion =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_PREVIEW_MOTION === "full";