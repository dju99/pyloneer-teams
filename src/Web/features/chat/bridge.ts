export type AgentReply = {text: string; showSchedule: boolean}

type Host = {
  postMessage(message: unknown): void
  addEventListener(type: 'message', listener: (event: {data: {id?: number; text?: unknown; showSchedule?: boolean} | null}) => void): void
}
const host = (globalThis as {chrome?: {webview?: Host}}).chrome?.webview

const waiting = new Map<number, (reply: AgentReply) => void>()
let nextId = 0

host?.addEventListener('message', ({data}) => {
  if (typeof data?.id !== 'number' || typeof data.text !== 'string') return
  waiting.get(data.id)?.({text: data.text, showSchedule: !!data.showSchedule})
  waiting.delete(data.id)
})

/** 에이전트에게 메시지를 보낸다. PC 앱에서는 AgentRuntime.cs가, 브라우저에서는 예시 답변이 응답한다. */
export function askAgent(message: string, personal: boolean): Promise<AgentReply> {
  if (!host) return Promise.resolve(personal
    ? {text: '요청을 받았어요. 이 시안에서는 실제 작업을 실행하지 않습니다.', showSchedule: false}
    : {text: '현재 시안에서는 디자인 리뷰 일정 조율을 체험할 수 있어요.', showSchedule: true})

  const id = ++nextId
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      waiting.delete(id)
      reject(new Error('timeout'))
    }, 10_000)
    waiting.set(id, reply => {
      clearTimeout(timeout)
      resolve(reply)
    })
    host.postMessage({command: 'conversation.reply', id, message, personal})
  })
}
