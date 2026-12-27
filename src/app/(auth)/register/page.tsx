import type { Metadata } from "next";

import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a GreenBasket customer account.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
