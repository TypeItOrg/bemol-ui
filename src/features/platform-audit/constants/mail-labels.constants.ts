export const MAIL_TYPE_LABELS: Readonly<Record<string, string>> = {
  ACCOUNT_EMAIL_CHANGE: "Cambio de correo de acceso",
  EMAIL_VERIFICATION: "Verificación de correo",
  PASSWORD_CHANGE: "Cambio de contraseña",
  PASSWORD_RECOVERY: "Recuperación de contraseña",
  PERSON_ACCESS_INVITATION: "Invitación de acceso propio",
};

export const MAIL_RESULT_LABELS: Readonly<Record<string, string>> = {
  EMAIL_SENT: "Enviado",
  EMAIL_FAILED: "Fallido",
};

export const PLATFORM_MAIL_TYPE_LABELS: Readonly<Record<string, string>> = {
  ...MAIL_TYPE_LABELS,
  CONTACT_REQUEST: "Contacto desde la landing",
  PASSKEY_REGISTERED: "Registro de llave de acceso",
};

export const PLATFORM_MAIL_RESULT_LABELS: Readonly<Record<string, string>> = {
  ...MAIL_RESULT_LABELS,
  EMAIL_BLOCKED: "Bloqueado",
};
