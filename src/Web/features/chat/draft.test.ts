import {beforeEach, expect, test, vi} from 'vitest'
import {openCalendar, openRoom} from '../../layout/navigate'
import {useShell} from '../../layout/shell'
import {channels, demoChannel} from '../../mocks/chat'
import {sendMessage, useChat} from './store'

vi.mock('../../ui/Modal', () => ({closeModal: vi.fn()}))

const otherRoom = channels[0]
const draft = () => useChat.getState().draft
const editDraft = (text: string) => useChat.setState({draft: text})

beforeEach(() => {
  openRoom(otherRoom)
  editDraft('')
  openRoom(demoChannel)
  useChat.setState({draft: '', messages: {}})
})

test('대화를 오가면 각 대화의 초안이 복원된다', () => {
  editDraft('  초안\n두 번째 줄  ')
  openRoom(otherRoom)
  expect(draft()).toBe('')
  editDraft('다른 대화의 초안')

  openRoom(demoChannel)
  expect(draft()).toBe('  초안\n두 번째 줄  ')
  openRoom(otherRoom)
  expect(draft()).toBe('다른 대화의 초안')
})

test('같은 대화를 다시 열거나 일정에서 돌아와도 초안이 남는다', () => {
  editDraft('작성 중')
  openRoom(demoChannel)
  expect(draft()).toBe('작성 중')

  openCalendar()
  openRoom(demoChannel, 'bottom')
  expect(useShell.getState().view).toBe('chat')
  expect(useChat.getState().scroll.to).toBe('bottom')
  expect(draft()).toBe('작성 중')
})

test('전송한 초안은 사라지고 다른 대화의 초안은 남는다', async () => {
  editDraft('보낼 메시지')
  openRoom(otherRoom)
  editDraft('작성 중')
  openRoom(demoChannel)

  await sendMessage()
  expect(useChat.getState().messages[demoChannel]).toMatchObject([{text: '보낼 메시지'}])
  expect(draft()).toBe('')

  openRoom(otherRoom)
  expect(draft()).toBe('작성 중')
  openRoom(demoChannel)
  expect(draft()).toBe('')
})

test('복원된 초안을 직접 지우면 다시 열어도 비어 있다', () => {
  editDraft('지울 초안')
  openRoom(otherRoom)
  openRoom(demoChannel)
  expect(draft()).toBe('지울 초안')

  editDraft('')
  openRoom(otherRoom)
  openRoom(demoChannel)
  expect(draft()).toBe('')
})
