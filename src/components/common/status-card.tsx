import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatusCardProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function StatusCard({
  icon,
  title,
  description,
  children,
  actions,
  className,
}: StatusCardProps) {
  return (
    <Card className={cn("text-center", className)}>
      <CardHeader className="items-center space-y-2 pb-4">
        {icon && (
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
            {icon}
          </span>
        )}
        <CardTitle>{title}</CardTitle>
        {description && (
          <CardDescription className="max-w-md">{description}</CardDescription>
        )}
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
      {actions && (
        <CardFooter className="flex flex-wrap justify-center gap-3">
          {actions}
        </CardFooter>
      )}
    </Card>
  );
}
