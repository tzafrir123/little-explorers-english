export type SignupFailure = "weak-password" | "duplicate-username" | "network" | "unknown";

// FunctionsHttpError.message is generic; the actual Auth error is in its response.
export async function classifySignupFailure(data: unknown, error: unknown): Promise<SignupFailure> {
  let responseData = data;
  if (error && typeof error === "object" && "context" in error && error.context instanceof Response) {
    try {
      responseData = await error.context.clone().json();
    } catch {
      // A proxy may return an empty or non-JSON response.
    }
  }

  const fields = (value: unknown): string => {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    return ["error", "message", "code", "name"].map((key) => {
      const field = (value as Record<string, unknown>)[key];
      return typeof field === "string" ? field : "";
    }).join(" ");
  };
  const detail = `${fields(responseData)} ${fields(error)}`.toLowerCase();
  if (/weak_password|password.*(weak|easy to guess|pwned|breached|leaked|at least|too short)/.test(detail)) {
    return "weak-password";
  }
  if (/already registered|already exists|email_exists|user_already_exists/.test(detail)) {
    return "duplicate-username";
  }
  if (/functionsfetcherror|functionsrelayerror|failed to fetch|failed to send|network|load failed/.test(detail)) {
    return "network";
  }
  return "unknown";
}

export const signupFailureMessage: Record<SignupFailure, string> = {
  "weak-password": "הסיסמה חלשה או נפוצה מדי. נסו סיסמה אחרת 🔑",
  "duplicate-username": "השם הזה כבר תפוס, נסו שם אחר 😊",
  network: "לא הצלחנו להתחבר. בדקו את החיבור לאינטרנט ונסו שוב 🌐",
  unknown: "משהו השתבש, נסו שוב 🤔",
};