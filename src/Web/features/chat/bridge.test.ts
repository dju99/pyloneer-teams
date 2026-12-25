import {beforeEach, expect, test, vi} from 'vitest'

type Reply = {id: number; text: string; showSchedule: boolean}
const sent: {command: string; id: number; message: string; personal: boolean}[] = []
let receive: (event: {data: Reply}) => void
vi.stubGlobal('chrome', {webview: {
  postMessage: (message: never) => sent.push(message),
  addEventListener: (_: string, listener: typeof receive) => { receive = listener }
}})

const {sendMessage, useChat} = await import('./store')
const {addAgent, setPaused} = await import('../agents/store')

const say = (room: string, draft: string) => {
  useChat.setState({room, draft})
  return sendMessage()
}
const texts = (room: string) => (useChat.getState().messages[room] ?? []).map(message => message.text)

beforeEach(() => {
  sent.length = 0
  useChat.setState({messages: {}})
  setPaused(0, false)
})

test('답변은 화면을 옮겨도 물어본 대화에 들어간다', async () => {
  const done = say('마케팅', '안녕하세요 @루미')
  expect(sent).toMatchObject([{command: 'conversation.reply', message: '안녕하세요 @루미', personal: false}])
  useChat.setState({room: '공지사항'})
  receive({data: {id: sent[0].id, text: '답변', showSchedule: true}})
  await done
  expect(texts('마케팅')).toEqual(['안녕하세요 @루미', '답변'])
  expect(texts('공지사항')).toEqual([])
})

test('에이전트를 부르지 않은 메시지는 보내지 않는다', async () => {
  await say('마케팅', '일반 메시지')
  expect(sent).toEqual([])
  expect(texts('마케팅')).toEqual(['일반 메시지'])
})

test('일시정지한 에이전트는 부르지 않는다', async () => {
  setPaused(0, true)
  await say('마케팅', '@루미')
  expect(sent).toEqual([])
})

test('에이전트와의 1:1 대화는 멘션 없이도 전달되고, 개인 에이전트는 구분된다', async () => {
  addAgent({name: '모아', role: '회의록', instructions: '', icon: 0})
  const done = say('모아', '정리해줘')
  expect(sent).toMatchObject([{message: '정리해줘', personal: true}])
  receive({data: {id: sent[0].id, text: '요청을 받았어요.', showSchedule: false}})
  await done
  expect(texts('모아')).toEqual(['정리해줘', '회의록 요청을 받았어요.'])
})
