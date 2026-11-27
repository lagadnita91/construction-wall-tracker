import crypto from 'crypto';
import cron from 'node-cron';
import { memoryStore } from './dataStore';

export function generateDailySupervisorLinks(targetDate?: string) {
  const dateStr = targetDate || new Date().toISOString().slice(0, 10);
  const generated: Array<{
    siteId: number;
    siteName: string;
    supervisorId: number;
    supervisorName: string;
    token: string;
    accessUrl: string;
  }> = [];

  for (const assignment of memoryStore.userSites) {
    const site = memoryStore.sites.find((s) => s.id === assignment.siteId && s.status === 'ACTIVE');
    const sup = memoryStore.users.find((u) => u.id === assignment.userId && u.isActive);
    if (!site || !sup) continue;

    let existing = memoryStore.dailyTokens.find(
      (t) => t.siteId === site.id && t.supervisorId === sup.id && t.validDate === dateStr
    );

    if (!existing) {
      existing = {
        id: memoryStore.dailyTokens.length + 1,
        siteId: site.id,
        supervisorId: sup.id,
        token: crypto.randomBytes(20).toString('hex'),
        validDate: dateStr,
        expiresAt: `${dateStr}T23:59:59.000Z`,
      };
      memoryStore.dailyTokens.push(existing);
    }

    generated.push({
      siteId: site.id,
      siteName: site.name,
      supervisorId: sup.id,
      supervisorName: sup.name,
      token: existing.token,
      accessUrl: `/supervisor/progress?siteId=${site.id}&date=${dateStr}&dailyToken=${existing.token}`,
    });
  }

  return generated;
}

export function startDailyScheduler(): void {
  cron.schedule('0 7 * * *', () => {
    const links = generateDailySupervisorLinks();
    console.log(`[Scheduler] Issued ${links.length} daily supervisor links for ${new Date().toISOString().slice(0, 10)}`);
  });
}
