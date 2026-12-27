export const FAILED_REQUEST_EVENT = 'agent/request-finish'

export function failedRequestPayload(id: string, turn: number, step: number, provider: string, failure: object) {
  return { agent: { id }, turn, step, config: { provider }, reason: { kind: 'error', failure } }
}
