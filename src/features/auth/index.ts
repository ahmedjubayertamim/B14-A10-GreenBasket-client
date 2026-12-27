export {
  loginSchema,
  registerSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "./auth.schema";

export {
  isUserRole,
  getRoleLabel,
  getDefaultRouteForRole,
  normalizeSessionUser,
  getSafeRedirectPath,
  canAccessRoute,
  getAuthErrorMessage,
} from "./role.utils";

export { AuthGuard } from "./components/auth-guard";
export { LoginForm } from "./components/login-form";
export { RegisterForm } from "./components/register-form";
export { LogoutButton } from "./components/logout-button";
