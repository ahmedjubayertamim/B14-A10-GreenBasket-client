export {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type LoginFormValues,
  type RegisterFormValues,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "./auth.schema";

export {
  isUserRole,
  getRoleLabel,
  getDefaultRouteForRole,
  normalizeSessionUser,
  getSafeRedirectPath,
  canAccessRoute,
  getOAuthErrorMessage,
  getAuthErrorMessage,
} from "./role.utils";

export { AuthGuard } from "./components/auth-guard";
export { LoginForm } from "./components/login-form";
export { RegisterForm } from "./components/register-form";
export { GoogleAuthButton } from "./components/google-auth-button";
export { ForgotPasswordForm } from "./components/forgot-password-form";
export { ResetPasswordForm } from "./components/reset-password-form";
export { LogoutButton } from "./components/logout-button";
