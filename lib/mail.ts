import nodemailer from "nodemailer";

function createTransport() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER, SMTP_PASS must be set.");
  }
  const port = Number(process.env.SMTP_PORT ?? 465);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const from = process.env.MAIL_FROM ?? process.env.SMTP_USER;
  await createTransport().sendMail({
    from,
    to,
    subject: "[운영툴] 비밀번호 재설정 안내",
    text: `비밀번호를 재설정하려면 아래 링크를 열어주세요. (1시간 동안 유효)\n\n${resetUrl}\n\n본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다.`,
    html: `
      <p>비밀번호를 재설정하려면 아래 버튼을 눌러주세요. (1시간 동안 유효)</p>
      <p><a href="${resetUrl}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none">비밀번호 재설정</a></p>
      <p>버튼이 동작하지 않으면 아래 주소를 브라우저에 붙여넣으세요.<br>${resetUrl}</p>
      <p>본인이 요청하지 않았다면 이 메일을 무시하셔도 됩니다.</p>
    `,
  });
}
