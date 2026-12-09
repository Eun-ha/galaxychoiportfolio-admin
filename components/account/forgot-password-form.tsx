"use client";
import React from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { requestPasswordReset } from "@/backend/password-reset-actions";
import { Button } from "../button";

export default function ForgotPasswordForm() {
  const [state, dispatch] = React.useActionState(requestPasswordReset, undefined);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl text-white mb-2 text-center">비밀번호 찾기</h1>
        <p className="text-gray-400 text-sm mb-6 text-center">
          가입한 이메일을 입력하면 재설정 링크를 보내드립니다.
        </p>
        <form action={dispatch} className="space-y-5">
          <div>
            <label className="block text-gray-300 mb-1" htmlFor="email">
              이메일
            </label>
            <input
              className="w-full px-4 py-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email address"
              required
            />
          </div>
          <SubmitButton />
          {state && (
            <p className={state.success ? "text-green-400" : "text-red-400"}>
              {state.message}
            </p>
          )}
          <div className="text-sm text-right">
            <Link href="/login" className="text-gray-400 hover:text-white">
              로그인으로 돌아가기
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition-colors"
      aria-disabled={pending}
      disabled={pending}
    >
      {pending ? "전송 중..." : "재설정 링크 보내기"}
    </Button>
  );
}
