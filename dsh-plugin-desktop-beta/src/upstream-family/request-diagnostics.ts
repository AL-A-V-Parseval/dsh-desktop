import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-agent'
import type { LlmFailure } from '@deepseek-ai/dsh-llm'

/** Observe failed model requests through agent/request-finish without changing the retry decision. */
export function observeRequestFailures(ctx: Context, observe: <Action extends { kind: 'retry' } | undefined>(
  sessionId: string, turn: number, step: number, provider: string, failure: LlmFailure, next: () => Promise<Action>,
) => Promise<Action>): void {
  ctx.on('agent/request-finish', ({ agent, turn, step, config, reason }, next) =>
    reason.kind === 'error' ? observe(String(agent.id), turn, step, config.provider, reason.failure, next) : next())
}
