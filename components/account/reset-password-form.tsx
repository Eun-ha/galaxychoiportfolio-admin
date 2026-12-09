"use client";
import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useFormStatus } from "react-dom";
import { resetPassword } from "@/backend/password-reset-actions";
import { Button } from "../button";

export default function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [state, dispatch] = React.useActionState(resetPassword, undefined);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl text-white mb-6 text-center">
          새 비밀번호 설정
        </h1>
        {!token ? (
          <div className="space-y-4 text-center">
            <p className="text-red-400">유효하지 않은 링크입니다.</p>
            <Link href="/forgot-password" className="text-gray-400 hover:text-white">
              재설정 링크 다시 요청하기
            </Link>
          </div>
        ) : (
          <form action={dispatch} className="space-y-5">
            <input type="hidden" name="token" value={token} />
            <div>
              <label className="block text-gray-300 mb-1" htmlFor="password">
                새 비밀번호
              </label>
              <input
                className="w-full px-4 py-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="password"
                id="password"
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div>
              <label
                className="block text-gray-300 mb-1"
                htmlFor="confirmPassword"
              >
                새 비밀번호 확인
              </label>
              <input
                className="w-full px-4 py-2 rounded bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <SubmitButton />
            {state && !state.success && (
              <p className="text-red-400">{state.message}</p>
            )}
            <div className="text-sm text-right">
              <Link href="/login" className="text-gray-400 hover:text-white">
                로그인으로 돌아가기
              </Link>
            </div>
          </form>
        )}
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
      {pending ? "변경 중..." : "비밀번호 변경"}
    </Button>
  );
}
