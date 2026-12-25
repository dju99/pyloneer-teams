import {useAgents} from '../features/agents/store'
import {useCalendar} from '../features/calendar/store'
import {scrollFeed, switchChatRoom, useChat} from '../features/chat/store'
import {closeModal} from '../ui/Modal'
import {useShell} from './shell'

/** 채널, 팀원, 에이전트와의 대화를 연다. */
export function openRoom(room: string, scrollTo: 'top' | 'bottom' = 'top') {
  const agent = useAgents.getState().agents.findIndex(item => item.name === room)
  if (agent >= 0) useAgents.setState({active: agent})
  closeModal()
  switchChatRoom(room)
  useShell.setState({view: 'chat'})
  scrollFeed(scrollTo)
}

export function openCalendar(date?: Date) {
  closeModal()
  if (date) useCalendar.setState({selected: date})
  useShell.setState({view: 'calendar'})
}

export function openAgent(active: number) {
  closeModal()
  useAgents.setState({active})
  useShell.setState({view: 'agents'})
  requestAnimationFrame(() => document.getElementById('manager')?.scrollTo({top: 0}))
}

/** 대화 중인 에이전트의 실행 권한 설정을 연다. */
export function openPermissions() {
  const room = useChat.getState().room
  openAgent(Math.max(0, useAgents.getState().agents.findIndex(item => item.name === room)))
  requestAnimationFrame(() => document.querySelector<HTMLElement>('#manager select')?.focus())
}
