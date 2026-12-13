export type ResendOutcome = "sent" | "tooManyRequests" | "error";

const HTTP_TOO_MANY_REQUESTS = 429;

export const postLicenseResend = async (
  email: string,
): Promise<ResendOutcome> => {
  const res = await fetch("/api/license-resend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  if (res.ok) return "sent";
  return res.status === HTTP_TOO_MANY_REQUESTS ? "tooManyRequests" : "error";
};
