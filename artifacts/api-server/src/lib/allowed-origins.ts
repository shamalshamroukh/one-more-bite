const configuredFrontendOrigins = new Set(
  (process.env.BAKERY_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((value) => {
      try {
        return new URL(value.trim()).origin;
      } catch {
        return "";
      }
    })
    .filter(Boolean),
);

export function isConfiguredFrontendOrigin(origin: string): boolean {
  try {
    return configuredFrontendOrigins.has(new URL(origin).origin);
  } catch {
    return false;
  }
}
