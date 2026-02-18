/**
 * Agent loop: propose → verify → repair → commit
 *
 * 1. Ada proposes Bézier control points
 * 2. Newton verifies: ∀t, x(t) ∈ Ω?
 * 3. If fin → commit to ledger → done
 * 4. If finfr → emit witness → Ada repairs
 * 5. Repeat until fin or maxIterations
 */

import { makeCurve } from '../core/bezier'
import type { Constraint } from '../omega/types'
import { verify, type Verdict } from '../newton/verifier'
import { emit } from '../ledger/log'
import { adaPropose, type ProposalRequest, type ProposalResponse } from '../ada/proposer'

export interface AgentConfig {
  maxIterations: number
  numSamples: number
  refinementDepth: number
}

export const DEFAULT_CONFIG: AgentConfig = {
  maxIterations: 5,
  numSamples: 120,
  refinementDepth: 3,
}

export interface AgentIteration {
  iteration: number
  proposal: ProposalResponse
  verdict: Verdict
  timestamp: string
}

export interface AgentResult {
  success: boolean
  iterations: AgentIteration[]
  totalIterations: number
  finalControlPoints?: number[][]
  finalVerdict?: Verdict
}

export type OnProgress = (iteration: AgentIteration) => void

export async function runAgentLoop(
  proposalRequest: Omit<ProposalRequest, 'witnesses' | 'iteration' | 'currentControlPoints'>,
  constraints: Constraint[],
  config: AgentConfig = DEFAULT_CONFIG,
  onProgress?: OnProgress,
  signal?: AbortSignal
): Promise<AgentResult> {
  const iterations: AgentIteration[] = []

  emit('AGENT_START', {
    constraintCount: constraints.length,
    maxIterations: config.maxIterations,
    scenario: proposalRequest.goalPrompt.slice(0, 80),
  })

  let lastWitnesses: import('../newton/verifier').Witness[] | undefined

  for (let i = 0; i < config.maxIterations; i++) {
    if (signal?.aborted) break

    const request: ProposalRequest = {
      ...proposalRequest,
      iteration: i,
      witnesses: lastWitnesses,
      currentControlPoints: iterations[i - 1]?.proposal.controlPoints,
    }

    let proposal: ProposalResponse
    try {
      proposal = await adaPropose(request)
    } catch (err) {
      emit('ERROR', { iteration: i, error: String(err) })
      continue
    }

    if (signal?.aborted) break

    emit('PROPOSED_PATH', {
      iteration: i,
      controlPoints: proposal.controlPoints,
      reasoning: proposal.reasoning,
      source: proposal.source,
    })

    let verdict: Verdict
    try {
      const curve = makeCurve(proposal.controlPoints)
      verdict = verify(curve, constraints, config.numSamples, config.refinementDepth)
    } catch (err) {
      emit('ERROR', { iteration: i, error: `Verification failed: ${err}` })
      continue
    }

    const iter: AgentIteration = {
      iteration: i,
      proposal,
      verdict,
      timestamp: new Date().toISOString(),
    }
    iterations.push(iter)
    onProgress?.(iter)

    if (verdict.result === 'fin') {
      emit('VERIFIED_FIN', {
        iteration: i,
        samplesChecked: verdict.samplesChecked,
        softViolations: verdict.softViolations,
      })
      emit('ARTIFACT_EMITTED', {
        type: 'verified_bezier_path',
        controlPoints: proposal.controlPoints,
        iteration: i,
      })

      return {
        success: true,
        iterations,
        totalIterations: i + 1,
        finalControlPoints: proposal.controlPoints,
        finalVerdict: verdict,
      }
    } else {
      emit('VERIFIED_FINFR', {
        iteration: i,
        hardViolations: verdict.hardViolations,
        softViolations: verdict.softViolations,
        witnessCount: verdict.witnesses.length,
      })

      for (const w of verdict.witnesses) {
        emit('WITNESS_EMITTED', {
          iteration: i,
          t_star: w.t_star,
          constraintId: w.constraintId,
          explanation: w.explanation,
        })
      }

      emit('REPAIR_APPLIED', {
        iteration: i,
        witnessCount: verdict.witnesses.length,
        hardViolations: verdict.hardViolations,
      })

      lastWitnesses = verdict.witnesses
    }
  }

  emit('AGENT_END', {
    success: false,
    totalIterations: iterations.length,
    bestDistance:
      iterations.length > 0
        ? Math.min(...iterations.map((it) => it.verdict.distance))
        : Infinity,
  })

  return {
    success: false,
    iterations,
    totalIterations: iterations.length,
    finalControlPoints: iterations.at(-1)?.proposal.controlPoints,
    finalVerdict: iterations.at(-1)?.verdict,
  }
}
