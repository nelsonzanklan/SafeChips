export type ApiErrorCode = "NETWORK" | "HTTP" | "PARSE" | "UNKNOWN";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;

  constructor(message: string, status = 0, code: ApiErrorCode = "UNKNOWN") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  static network(message = "Connexion impossible. Vérifiez votre réseau.") {
    return new ApiError(message, 0, "NETWORK");
  }

  static http(status: number, message: string) {
    return new ApiError(message || `Erreur serveur (${status})`, status, "HTTP");
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Une erreur inattendue est survenue.";
}
