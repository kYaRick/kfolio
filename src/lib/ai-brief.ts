import type { Lang } from '@/lib/site';
import { url } from '@/lib/site';
import type { getCv } from '@/lib/cv';

type CvData = Awaited<ReturnType<typeof getCv>>;

/**
 * Builds a concise, copy-ready prompt + context block for recruiters or AI assistants
 * evaluating Yaroslav Kyliushyk's profile.
 */
export function buildAiBrief(cv: CvData, lang: Lang, siteOrigin = 'https://kyarick.github.io'): string {
  const origin = siteOrigin.replace(/\/$/, '');
  const topTools = Object.values(cv.toolsets)
    .flat()
    .slice(0, 14)
    .join(', ');
  const recentRoles = cv.experience
    .slice(0, 3)
    .map((j) => `${j.role} @ ${j.company} (${j.start}..${j.end ?? 'present'})`)
    .join('; ');

  const llmsUrl = origin + url('llms.txt');
  const agentJsonUrl = origin + url('api/agent.json');
  const labUrl = origin + url(`${lang}/lab/`);

  if (lang === 'uk') {
    return [
      `Профіль кандидата: ${cv.name} - ${cv.title} (${cv.experienceYears}+ років досвіду, ${cv.contacts.location}).`,
      `Останні ролі: ${recentRoles}.`,
      `Ключовий стек: ${topTools}.`,
      `Контакти: ${cv.contacts.email} | https://${cv.contacts.linkedin} | https://${cv.contacts.github}`,
      `Машиночитані дані для AI-аналізу: ${llmsUrl} | ${agentJsonUrl} | ${labUrl}`,
      `Завдання: оціни відповідність цього профілю вакансії, виділи сильні сторони та сформуй 3 технічні питання для співбесіди.`,
    ].join('\n');
  }

  return [
    `Candidate Profile: ${cv.name} - ${cv.title} (${cv.experienceYears}+ years experience, ${cv.contacts.location}).`,
    `Recent Roles: ${recentRoles}.`,
    `Core Stack: ${topTools}.`,
    `Contacts: ${cv.contacts.email} | https://${cv.contacts.linkedin} | https://${cv.contacts.github}`,
    `Machine-readable endpoints for AI analysis: ${llmsUrl} | ${agentJsonUrl} | ${labUrl}`,
    `Prompt: Evaluate this candidate against my role requirements, summarize key strengths, and suggest 3 targeted technical interview questions.`,
  ].join('\n');
}
