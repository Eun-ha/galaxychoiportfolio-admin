import ForgotPasswordForm from "@/components/account/forgot-password-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "비밀번호 찾기",
};

export default function Page() {
  return <ForgotPasswordForm />;
}
