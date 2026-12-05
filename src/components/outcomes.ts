export const riskLevels = ['Low', 'Medium', 'High', 'Classic'] as const

export type RiskLevel = (typeof riskLevels)[number]
export type OutcomeValue = number | null

export const outcomesByRisk: Record<RiskLevel, OutcomeValue[]> = {
  Low: [null, 1.2, 1.4, 1.6, 2, 3],
  Medium: [null, null, 1.5, 2, 3, 5],
  High: [null, null, null, 2, 5, 10],
  Classic: [null, null, null, null, 3, 20],
}
