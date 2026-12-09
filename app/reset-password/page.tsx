import ResetPasswordForm from "@/components/account/reset-password-form";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "비밀번호 재설정",
  referrer: "no-referrer",
};

export default function Page() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
