import { env } from '../config/env';

export interface DailySummaryReportData {
  siteName: string;
  siteCode?: string;
  date: string;
  wallsCompletedCount: number;
  totalAreaSqft: number;
  totalBrass: number;
  totalBricks: number;
  attendance: {
    present: number;
    absent: number;
    total: number;
    mistriPresent: number;
    bigariPresent: number;
    baiPresent: number;
  };
  entries: Array<{
    wallCode: string;
    mistriName: string;
    helperName?: string | null;
    heightFt: number;
    areaSqft: number;
    brass: number;
    bricks: number;
  }>;
}

export function formatDailyWhatsAppMessage(report: DailySummaryReportData): string {
  const wallLines =
    report.entries.length > 0
      ? report.entries
          .map(
            (e, idx) =>
              `${idx + 1}. Wall *${e.wallCode}* (${e.heightFt} ft) - Mistri: ${e.mistriName}${
                e.helperName ? ` + ${e.helperName}` : ''
              } | ${e.areaSqft.toFixed(1)} sq.ft | ${e.brass.toFixed(3)} Brass | ${e.bricks} Bricks`
          )
          .join('\n')
      : 'No wall progress logged today.';

  return [
    `*DAILY SITE PROGRESS REPORT*`,
    `Site: *${report.siteName}*${report.siteCode ? ` (${report.siteCode})` : ''}`,
    `Date: *${report.date}*`,
    ``,
    `*1. ATTENDANCE SUMMARY*`,
    `Present: *${report.attendance.present}* / ${report.attendance.total} (Absent: ${report.attendance.absent})`,
    `• Mistri: ${report.attendance.mistriPresent} | Bigari: ${report.attendance.bigariPresent} | Bai: ${report.attendance.baiPresent}`,
    ``,
    `*2. WALL PROGRESS TOTALS*`,
    `• Walls Worked: *${report.wallsCompletedCount}*`,
    `• Total Area: *${report.totalAreaSqft.toFixed(2)} Sq.Ft.*`,
    `• Total Brass: *${report.totalBrass.toFixed(4)} Brass*`,
    `• Total Bricks Used/Req: *${report.totalBricks} Bricks*`,
    ``,
    `*3. WALL-WISE LOG*`,
    wallLines,
  ].join('\n');
}

export async function dispatchWhatsAppReport(
  report: DailySummaryReportData,
  recipientPhone?: string
) {
  const messageText = formatDailyWhatsAppMessage(report);
  const cleanPhone = (recipientPhone || '').replace(/[^0-9]/g, '');
  const deepLinkUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
    : `https://wa.me/?text=${encodeURIComponent(messageText)}`;

  if (env.whatsapp.mode === 'CLOUD_API' && env.whatsapp.token && env.whatsapp.phoneNumberId && cleanPhone) {
    const resp = await fetch(`https://graph.facebook.com/v20.0/${env.whatsapp.phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cleanPhone,
        type: 'text',
        text: { body: messageText },
      }),
    });
    const data = await resp.json();
    return {
      mode: 'CLOUD_API' as const,
      messageText,
      deepLinkUrl,
      cloudApiSent: resp.ok,
      cloudApiResponse: data,
    };
  }

  return {
    mode: 'DEEP_LINK' as const,
    messageText,
    deepLinkUrl,
    cloudApiSent: false,
  };
}
