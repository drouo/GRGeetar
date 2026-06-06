import { Resend } from 'resend'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export async function sendContactRequestEmail({
  teacherEmail,
  teacherName,
  studentName,
  message,
  dashboardUrl,
}: {
  teacherEmail: string
  teacherName: string
  studentName: string
  message: string
  dashboardUrl: string
}) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  await resend.emails.send({
    from: 'GRGeetar <noreply@grgeetar.com>',
    to: teacherEmail,
    subject: `${studentName} wants to connect on GRGeetar`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 32px; border-radius: 8px;">
        <h2 style="color: #F59E0B; margin-top: 0;">New lesson request</h2>
        <p>Hi ${escapeHtml(teacherName)},</p>
        <p><strong>${escapeHtml(studentName)}</strong> wants to connect with you on GRGeetar:</p>
        <blockquote style="border-left: 3px solid #F59E0B; padding-left: 16px; color: #a1a1aa; margin: 16px 0;">
          ${escapeHtml(message)}
        </blockquote>
        <a href="${dashboardUrl}" style="display: inline-block; background: #F59E0B; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 8px;">
          View their profile
        </a>
        <p style="color: #71717a; font-size: 12px; margin-top: 24px;">GRGeetar · Guitar lessons marketplace</p>
      </div>
    `,
  })
}
