import { saveAccountPrefs } from "@/api/onboarding";
import type { AccountMinutes } from "@/api/schemas/auth";
import { patchJourney } from "@/lib/journey";
import { rememberProfile } from "@/lib/session";

export const DAILY_MINUTE_CHOICES: readonly AccountMinutes[] = [10, 20, 30];

/**
 * Grava a meta diária na conta e já a aplica neste aparelho. A sessão e a tela Hoje leem os
 * minutos da jornada; só a conta não basta, porque a jornada só adota o plano da conta depois
 * que existe um objetivo (lib/journey.ts, adoptAccountPlan).
 */
export async function saveDailyMinutes(minutes: AccountMinutes): Promise<AccountMinutes> {
  const saved = await saveAccountPrefs({ daily_minutes: minutes });
  const value = saved.daily_minutes ?? minutes;
  rememberProfile({ daily_minutes: value });
  patchJourney({ minutes: value });
  return value;
}
