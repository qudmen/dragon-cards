import { create } from 'zustand'
import { outcomesByRisk, riskLevels, type OutcomeValue, type RiskLevel } from './outcomes'
import dragonCards from './dragonCardData'
import { playBetSound, playCardFlipSound, playRoundStartSound } from './soundEffects'
import formatMoney from '../functions/formatMoney'

export type RoundPhase = 'idle' | 'arrange' | 'reveal' | 'result'

export const LOCKED_PHASES: readonly RoundPhase[] = ['arrange', 'reveal']

export interface RoundResult {
  matches: RoundMatch[]
  hasLost: boolean
  payout: number
}

export interface RoundMatch {
  position: number
  outcome: OutcomeValue
}

export type StartRoundStatus = 'started' | 'invalid-bet' | 'insufficient-balance' | 'round-in-progress'

const initialBalance = 100000
const minBet = 1
const maxBet = 1000
const cardFlipDuration = 650
const cardFlipStagger = 100
const roundRevealDuration = cardFlipDuration + (dragonCards.length - 1) * cardFlipStagger

function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

export function isRoundLocked(phase: RoundPhase) {
  return LOCKED_PHASES.includes(phase)
}

function swapCards(cards: typeof dragonCards, firstCardId: string, secondCardId: string) {
  const firstIndex = cards.findIndex((card) => card.id === firstCardId)
  const secondIndex = cards.findIndex((card) => card.id === secondCardId)
  if (firstIndex < 0 || secondIndex < 0) {
    return null
  }

  const nextCards = [...cards]
  ;[nextCards[firstIndex], nextCards[secondIndex]] = [nextCards[secondIndex], nextCards[firstIndex]]
  return nextCards
}

function shuffle<T>(values: T[]) {
  const shuffled = [...values]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const targetIndex = Math.floor(Math.random() * (index + 1))
    const currentValue = shuffled[index]
    const targetValue = shuffled[targetIndex]

    if (currentValue !== undefined && targetValue !== undefined) {
      shuffled[index] = targetValue
      shuffled[targetIndex] = currentValue
    }
  }

  return shuffled
}

interface GameStore {
  bottomCards: typeof dragonCards
  topCards: typeof dragonCards
  selectedBottomCardId: string | null
  risk: RiskLevel
  betAmount: string
  balance: number
  soundEnabled: boolean
  phase: RoundPhase
  roundBet: number | null
  bottomOutcomes: OutcomeValue[]
  revealProgress: number
  result: RoundResult | null
  setRisk: (risk: RiskLevel) => void
  setBetAmount: (betAmount: string) => void
  setSoundEnabled: (enabled: boolean) => void
  startRound: () => StartRoundStatus
  handleBottomCardClick: (cardId: string) => void
  reorderBottomCards: (sourceCardId: string, targetCardId: string) => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  bottomCards: dragonCards,
  topCards: dragonCards,
  selectedBottomCardId: null,
  risk: riskLevels[0],
  betAmount: '1.00',
  balance: initialBalance,
  soundEnabled: true,
  phase: 'idle',
  roundBet: null,
  bottomOutcomes: [...outcomesByRisk[riskLevels[0]]],
  revealProgress: 0,
  result: null,
  setRisk: (risk) =>
    set((state) => {
      if (isRoundLocked(state.phase)) {
        return state
      }

      return {
        risk,
        bottomOutcomes: [...outcomesByRisk[risk]],
        result: state.phase === 'result' ? null : state.result,
      }
    }),
  setBetAmount: (betAmount) =>
    set((state) =>
      isRoundLocked(state.phase) ? state : { betAmount },
    ),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  startRound: () => {
    const state = get()

    if (state.phase !== 'idle' && state.phase !== 'result') {
      return 'round-in-progress'
    }

    const bet = Number(state.betAmount)
    if (
      state.betAmount.trim() === '' ||
      !Number.isFinite(bet) ||
      bet < minBet ||
      bet > maxBet ||
      Number(formatMoney(bet)) !== bet
    ) {
      return 'invalid-bet'
    }

    if (bet > state.balance) {
      return 'insufficient-balance'
    }

    playBetSound(state.soundEnabled)

    const roundOutcomes = [...outcomesByRisk[state.risk]]
    const topCards = shuffle(dragonCards)
    const roundBet = roundMoney(bet)
    const balanceAfterBet = roundMoney(state.balance - roundBet)
    const matches: RoundMatch[] = []

    state.bottomCards.forEach((bottomCard, position) => {
      const topCard = topCards[position]
      const outcome = roundOutcomes[position]

      if (topCard?.id === bottomCard.id && outcome !== undefined) {
        matches.push({
          position,
          outcome,
        })
      }
    })

    const hasLost = matches.some((match) => match.outcome === null)
    const payout = hasLost
      ? 0
      : roundMoney(matches.reduce((total, match) => total + roundBet * (match.outcome ?? 0), 0))
    const roundResult: RoundResult = {
      matches,
      hasLost,
      payout,
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const resetDuration = prefersReducedMotion
      ? 0
      : state.phase === 'result'
        ? cardFlipDuration + 50
        : 50
    const revealDuration = prefersReducedMotion ? 20 : roundRevealDuration + 50

    set({
      selectedBottomCardId: null,
      phase: 'arrange',
      roundBet,
      balance: balanceAfterBet,
      revealProgress: 0,
      result: null,
    })

    window.setTimeout(() => {
      if (get().phase !== 'arrange') {
        return
      }

      set({
        phase: 'reveal',
        topCards,
        bottomOutcomes: roundOutcomes,
        revealProgress: 0,
        result: roundResult,
      })
      playRoundStartSound(get().soundEnabled)

      for (let index = 0; index < dragonCards.length; index += 1) {
        window.setTimeout(() => {
          const currentState = get()
          if (currentState.phase !== 'reveal' || currentState.result !== roundResult) {
            return
          }

          playCardFlipSound(currentState.soundEnabled)
          set({ revealProgress: index + 1 })
        }, index * cardFlipStagger)
      }

      window.setTimeout(() => {
        const currentState = get()
        if (currentState.phase !== 'reveal' || currentState.result !== roundResult) {
          return
        }

        set({
          phase: 'result',
          revealProgress: dragonCards.length,
          balance: roundMoney(currentState.balance + roundResult.payout),
        })
      }, revealDuration)
    }, resetDuration)

    return 'started'
  },
  handleBottomCardClick: (cardId) =>
    set((state) => {
      if (isRoundLocked(state.phase)) {
        return state
      }

      if (state.selectedBottomCardId === null) {
        return { selectedBottomCardId: cardId }
      }

      if (state.selectedBottomCardId === cardId) {
        return { selectedBottomCardId: null }
      }

      const nextCards = swapCards(state.bottomCards, state.selectedBottomCardId, cardId)
      if (!nextCards) {
        return { selectedBottomCardId: null }
      }

      return {
        bottomCards: nextCards,
        selectedBottomCardId: null,
        result: state.phase === 'result' ? null : state.result,
      }
    }),
  reorderBottomCards: (sourceCardId, targetCardId) =>
    set((state) => {
      if (isRoundLocked(state.phase) || sourceCardId === targetCardId) {
        return state
      }

      const nextCards = swapCards(state.bottomCards, sourceCardId, targetCardId)
      if (!nextCards) {
        return state
      }

      return {
        bottomCards: nextCards,
        selectedBottomCardId: null,
        result: state.phase === 'result' ? null : state.result,
      }
    }),
}))
