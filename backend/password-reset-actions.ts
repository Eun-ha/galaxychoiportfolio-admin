"use server";
import { z } from "zod";
import { sql } from "@vercel/postgres";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { redirect } from "next/navigation";
import { sendPasswordResetEmail } from "@/lib/mail";

export type ResetState = { success: boolean; message: string } | undefined;

const EmailSchema = z.string().email({ message: "올바른 이메일을 입력해주세요." });
const PasswordSchema = z
  .string()
  .min(6, { message: "비밀번호는 6자 이상이어야 합니다." });

const TOKEN_TTL_MINUTES = 60;
const RESEND_COOLDOWN_SECONDS = 60;

const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      token_hash TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

function getBaseUrl() {
  // Host 헤더는 위조될 수 있으므로 환경변수로만 링크 주소를 만든다.
  const url =
    process.env.APP_URL ??
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    (process.env.NODE_ENV === "production" ? undefined : "http://localhost:3000");
  if (!url) throw new Error("APP_URL must be set.");
  return url.replace(/\/$/, "");
}

export async function requestPasswordReset(
  prevState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const parsed = EmailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }
  const email = parsed.data;

  // 가입 여부와 관계없이 항상 같은 응답을 돌려줘 계정 존재 여부를 숨긴다.
  const genericResponse: ResetState = {
    success: true,
    message: "가입된 이메일이라면 재설정 링크를 보냈습니다. 메일함을 확인해주세요.",
  };

  try {
    await ensureTable();

    const user = await sql`SELECT 1 FROM users WHERE email = ${email}`;
    if (user.rowCount === 0) return genericResponse;

    const recent = await sql`
      SELECT 1 FROM password_reset_tokens
      WHERE email = ${email}
        AND created_at > NOW() - make_interval(secs => ${RESEND_COOLDOWN_SECONDS})
    `;
    if (recent.rowCount !== 0) return genericResponse;

    const token = crypto.randomBytes(32).toString("hex");
    await sql`DELETE FROM password_reset_tokens WHERE email = ${email} OR expires_at < NOW()`;
    await sql`
      INSERT INTO password_reset_tokens (token_hash, email, expires_at)
      VALUES (${hashToken(token)}, ${email},
              NOW() + make_interval(mins => ${TOKEN_TTL_MINUTES}))
    `;

    await sendPasswordResetEmail(
      email,
      `${getBaseUrl()}/reset-password?token=${token}`
    );
  } catch (error) {
    console.error("Password reset request failed:", error);
    return {
      success: false,
      message: "메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요.",
    };
  }

  return genericResponse;
}

export async function resetPassword(
  prevState: ResetState,
  formData: FormData
): Promise<ResetState> {
  const token = formData.get("token");
  const password = PasswordSchema.safeParse(formData.get("password"));

  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) {
    return { success: false, message: "유효하지 않은 링크입니다." };
  }
  if (!password.success) {
    return { success: false, message: password.error.issues[0].message };
  }
  if (password.data !== formData.get("confirmPassword")) {
    return { success: false, message: "비밀번호가 일치하지 않습니다." };
  }

  try {
    await ensureTable();

    // 토큰 조회와 삭제를 한 문장으로 처리해 1회만 사용되도록 한다.
    const consumed = await sql`
      DELETE FROM password_reset_tokens
      WHERE token_hash = ${hashToken(token)} AND expires_at > NOW()
      RETURNING email
    `;
    if (consumed.rowCount === 0) {
      return {
        success: false,
        message: "링크가 만료되었거나 이미 사용되었습니다. 다시 요청해주세요.",
      };
    }

    const email = consumed.rows[0].email as string;
    const hashed = await bcrypt.hash(password.data, 10);
    await sql`UPDATE users SET password = ${hashed} WHERE email = ${email}`;
    await sql`DELETE FROM password_reset_tokens WHERE email = ${email}`;
  } catch (error) {
    console.error("Password reset failed:", error);
    return { success: false, message: "비밀번호 변경에 실패했습니다." };
  }

  redirect("/login?reset=success");
}
