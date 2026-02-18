/**
 * Ada — probabilistic proposer using puter.js LLM.
 * Client-side only. Ada proposes; Newton decides.
 */

import type { Witness } from '../newton/verifier'

export interface ProposalRequest {
  goalPrompt: string
  stateLabels: string[]
  constraintDescriptions: string[]
  currentControlPoints?: number[][]
  witnesses?: Witness[]
  iteration: number
}

export interface ProposalResponse {
  controlPoints: number[][]
  reasoning: string
  raw: string
  source: 'ada' | 'mock'
}

// Type declaration for puter.js global
// puter.ai.chat accepts a string or messages array, plus optional options
declare global {
  interface Window {
    puter?: {
      ai: {
        chat: (
          message: string | Array<{ role: string; content: string }>,
          options?: { model?: string }
        ) => Promise<string | { message: { content: string } }>
      }
    }
  }
}

function serializeError(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err !== null) {
    try { return JSON.stringify(err) } catch { return Object.prototype.toString.call(err) }
  }
  return String(err)
}

const ADA_SYSTEM_PROMPT = `You are Ada, a mathematical proposer in the Bézier-Ω-Newton verification system.

Your role: propose Bézier control points for paths through state space.
The Newton verifier will check if your path stays within the admissible envelope Ω.
If it fails, you receive a witness (the exact failure point) and must repair the path.

CRITICAL: Respond ONLY with valid JSON in this exact format:
{
  "controlPoints": [[v0, v1, ...], [v0, v1, ...], ...],
  "reasoning": "brief explanation of your strategy"
}

Rules:
- Each control point is a state vector (match the dimension specified)
- First control point = start state, last = goal state
- Middle points are handles you adjust to satisfy constraints
- When given witnesses, adjust handles AWAY from the violation
- Prefer minimal, smooth paths`

function extractJson(text: string): { controlPoints: number[][]; reasoning: string } {
  // Try code block first
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = codeBlock ? codeBlock[1] : text

  // Extract JSON object
  const jsonMatch = candidate.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No JSON object found in response')

  const parsed = JSON.parse(jsonMatch[0])

  if (!Array.isArray(parsed.controlPoints)) {
    throw new Error('controlPoints must be an array')
  }

  for (const cp of parsed.controlPoints) {
    if (!Array.isArray(cp) || !cp.every((v) => typeof v === 'number')) {
      throw new Error('Each control point must be a number array')
    }
  }

  return {
    controlPoints: parsed.controlPoints,
    reasoning: parsed.reasoning || 'No reasoning provided',
  }
}

/** Mock Ada for when puter.js is unavailable */
function mockPropose(request: ProposalRequest): ProposalResponse {
  const dim = request.stateLabels.length
  // Generate random control points within reasonable bounds
  const numPoints = 5
  const controlPoints: number[][] = Array.from({ length: numPoints }, (_, i) => {
    const t = i / (numPoints - 1)
    return Array.from({ length: dim }, () => {
      const base = 10 + Math.random() * 20
      return Math.round(base * 10) / 10
    })
  })

  // If witnesses provided, perturb to avoid violation dimensions
  if (request.witnesses && request.witnesses.length > 0) {
    const w = request.witnesses[0]
    for (const cp of controlPoints.slice(1, -1)) {
      for (let d = 0; d < dim; d++) {
        if (Math.abs(cp[d] - w.x_star[d]) < 5) {
          cp[d] += (Math.random() - 0.5) * 10
        }
      }
    }
  }

  return {
    controlPoints,
    reasoning: '[Mock Ada] puter.js unavailable — using structured random proposal. Deploy to a live URL or open in a browser with puter.js access for real Ada.',
    raw: JSON.stringify({ controlPoints }),
    source: 'mock',
  }
}

/** Wait up to `timeout` ms for window.puter.ai to become available */
async function waitForPuter(timeout = 12000): Promise<boolean> {
  if (typeof window === 'undefined') return false
  if (window.puter?.ai) return true
  return new Promise((resolve) => {
    const deadline = Date.now() + timeout
    const poll = () => {
      if (window.puter?.ai) { resolve(true); return }
      if (Date.now() > deadline) { resolve(false); return }
      setTimeout(poll, 150)
    }
    poll()
  })
}

export async function adaPropose(request: ProposalRequest): Promise<ProposalResponse> {
  const available = await waitForPuter(12000)
  if (!available) {
    console.warn('Ada: puter.js not available after 12s, using mock proposer')
    return mockPropose(request)
  }

  const witnessText =
    request.witnesses && request.witnesses.length > 0
      ? `\n\nVIOLATION WITNESSES from previous attempt:\n${request.witnesses
          .map(
            (w) =>
              `- At t=${w.t_star.toFixed(3)}: ${w.explanation} (constraint: ${w.constraintName})`
          )
          .join('\n')}\n\nRepair: adjust middle control points to avoid these violations.`
      : ''

  const userMessage = `${request.goalPrompt}

State dimensions: ${request.stateLabels.join(', ')}

Active constraints:
${request.constraintDescriptions.map((c, i) => `${i + 1}. ${c}`).join('\n')}
${witnessText}

Iteration: ${request.iteration + 1}

Respond with JSON {controlPoints, reasoning}.`

  // Build messages array — puter.js v2 supports OpenAI-style messages
  const messages = [
    { role: 'system', content: ADA_SYSTEM_PROMPT },
    { role: 'user', content: userMessage },
  ]

  try {
    const response = await window.puter!.ai.chat(messages, {
      model: 'claude-3-5-sonnet',
    })

    const text = typeof response === 'string' ? response : response.message.content
    const parsed = extractJson(text)

    return {
      controlPoints: parsed.controlPoints,
      reasoning: parsed.reasoning,
      raw: text,
      source: 'ada',
    }
  } catch (firstErr) {
    // Retry with plain string + default model (puter.js fallback)
    console.warn('Ada: messages array failed, retrying with plain string:', serializeError(firstErr))
    try {
      const response = await window.puter!.ai.chat(
        `${ADA_SYSTEM_PROMPT}\n\n${userMessage}`
      )
      const text = typeof response === 'string' ? response : response.message.content
      const parsed = extractJson(text)
      return { controlPoints: parsed.controlPoints, reasoning: parsed.reasoning, raw: text, source: 'ada' }
    } catch (secondErr) {
      console.error('Ada puter.js call failed entirely:', serializeError(secondErr))
      const mock = mockPropose(request)
      mock.reasoning = `[Fallback mock — Ada error: ${serializeError(secondErr)}]`
      return mock
    }
  }
}
