"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button, type ButtonProps } from "@/components/ui/button";
import { signOut } from "@/lib/auth/auth-client";
import { getAuthErrorMessage } from "../role.utils";

interface LogoutButtonProps extends Omit<ButtonProps, "onClick"> {
  redirectTo?: string;
  label?: string;
  showIcon?: boolean;
}

export function LogoutButton({
  redirectTo = "/login",
  label = "Sign out",
  showIcon = true,
  variant = "outline",
  size = "sm",
  disabled,
  ...props
}: LogoutButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);

  const handleLogout = async () => {
    setIsPending(true);
    try {
      const result = await signOut();
      if (result.error) {
        toast.error(
          getAuthErrorMessage(result.error, "Unable to sign out. Please retry.")
        );
        return;
      }

      queryClient.clear();
      toast.success("You have been signed out.");
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      toast.error(
        getAuthErrorMessage(error, "Unable to sign out. Please retry.")
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled || isPending}
      onClick={handleLogout}
      {...props}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        showIcon && <LogOut className="h-4 w-4" aria-hidden="true" />
      )}
      <span>{isPending ? "Signing out..." : label}</span>
    </Button>
  );
}
