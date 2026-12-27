export const FAILED_REQUEST_EVENT = 'agent/request-error'

export function failedRequestPayload(id: string, turn: number, step: number, provider: string, failure: object) {
  return { agent: { id }, turn, step, provider, failure }
}
