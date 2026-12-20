const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/not-configured":
    "Firebase no está configurado. Usa el acceso demo o añade tus claves en .env.local.",
  "auth/invalid-email": "El email no tiene un formato válido.",
  "auth/invalid-credential": "Email o contraseña incorrectos.",
  "auth/wrong-password": "Email o contraseña incorrectos.",
  "auth/user-not-found": "Email o contraseña incorrectos.",
  "auth/user-disabled": "Esta cuenta está deshabilitada.",
  "auth/too-many-requests":
    "Demasiados intentos fallidos. Espera un momento e inténtalo de nuevo.",
  "auth/network-request-failed":
    "No se pudo conectar con Firebase. Comprueba tu conexión.",
  "auth/operation-not-allowed":
    "Ese método de acceso no está habilitado en Firebase.",
  "auth/configuration-not-found":
    "Firebase Auth no está configurado correctamente para este proyecto.",
  "auth/popup-closed-by-user":
    "Se cerró la ventana de Google antes de completar el acceso.",
  "auth/cancelled-popup-request": "Ya hay una ventana de acceso abierta.",
  "auth/popup-blocked":
    "El navegador bloqueó la ventana de Google. Permite ventanas emergentes e inténtalo de nuevo.",
  "auth/unauthorized-domain":
    "Este dominio no está autorizado en Firebase Auth. Añádelo en Authentication → Settings → Authorized domains.",
  "auth/account-exists-with-different-credential":
    "Ya existe una cuenta con este email usando otro método de acceso.",
};

const DEFAULT_AUTH_ERROR =
  "No se pudo iniciar sesión. Inténtalo de nuevo en unos segundos.";

export function getAuthErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return AUTH_ERROR_MESSAGES[error.code] ?? DEFAULT_AUTH_ERROR;
  }

  return DEFAULT_AUTH_ERROR;
}
