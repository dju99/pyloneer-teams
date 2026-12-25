import {create} from 'zustand'
import {channels, demoChannel, replies} from '../../mocks/chat'
import {me} from '../../mocks/people'
import {notify} from '../../ui/Toast'
import {useAgents} from '../agents/store'
import {askAgent} from './bridge'

export type ChatMessage = {author: string; time: string; text: string; showSchedule?: boolean}
type Chat = {
  /** 열려 있는 대화 이름. 채널, 팀원, 에이전트 이름은 서로 겹치지 않는다. */
  room: string
  channels: string[]
  messages: Record<string, ChatMessage[]>
  files: {name: string; room: string}[]
  replies: string[]
  draft: string
  favorite: boolean
  scroll: {to: 'top' | 'bottom'}
}

export const useChat = create<Chat>(() => ({
  room: demoChannel, channels, messages: {}, files: [], replies, draft: '', favorite: false, scroll: {to: 'top'}
}))

const inactiveDrafts = new Map<string, string>()

export function switchChatRoom(room: string) {
  const {room: currentRoom, draft} = useChat.getState()
  if (room === currentRoom) return

  if (draft) inactiveDrafts.set(currentRoom, draft)
  const nextDraft = inactiveDrafts.get(room) ?? ''
  inactiveDrafts.delete(room)
  useChat.setState({room, draft: nextDraft})
}

export const scrollFeed = (to: 'top' | 'bottom') => useChat.setState({scroll: {to}})

const addMessage = (room: string, message: ChatMessage) => useChat.setState(({messages}) =>
  ({messages: {...messages, [room]: [...messages[room] ?? [], message]}}))

export async function sendMessage() {
  const {room, draft} = useChat.getState()
  const text = draft.trim()
  if (!text) return
  addMessage(room, {author: me.name, time: '방금', text})
  useChat.setState({draft: ''})
  scrollFeed('bottom')

  // 에이전트와의 대화이거나 @이름으로 부른 경우에만 답한다.
  const {agents} = useAgents.getState()
  const words = text.split(/\s+/)
  const agent = agents.find(item => item.name === room) ?? agents.find(item => words.includes('@' + item.name))
  if (!agent) return
  if (agent.paused) return notify('에이전트가 일시정지 상태입니다.')
  const personal = agent !== agents[0]
  try {
    const reply = await askAgent(text, personal)
    addMessage(room, {author: agent.name, time: '방금', text: (personal ? agent.role + ' ' : '') + reply.text, showSchedule: reply.showSchedule})
    if (useChat.getState().room === room) scrollFeed('bottom')
  } catch {
    notify('에이전트 응답을 받지 못했어요.')
  }
}

export function shareFile(name: string) {
  useChat.setState(state => ({files: [...state.files, {name, room: state.room}], draft: state.draft + ' 📎 ' + name}))
  void sendMessage()
}

export const addReply = (text: string) => useChat.setState(state => ({replies: [...state.replies, me.name + ' · ' + text]}))
