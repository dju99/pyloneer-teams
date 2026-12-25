import {CalendarDays, FileText, type LucideIcon, MessagesSquare, Send} from 'lucide-react'
import {create} from 'zustand'
import {people} from '../../mocks/people'
import {useChat} from '../chat/store'
import {agentIcons} from './look'

/** 0 자동 실행, 1 승인 후 실행, 2 실행 금지 */
export type Permission = 0 | 1 | 2
export const permissionNames = ['자동 실행', '승인 후 실행', '실행 금지']
export const actions: {id: string; label: string; icon: LucideIcon}[] = [
  {id: 'calendar-days', label: '캘린더 조회', icon: CalendarDays},
  {id: 'send', label: '초대장 발송', icon: Send},
  {id: 'file-text', label: '외부 파일 공유', icon: FileText},
  {id: 'messages-square', label: '팀원 에이전트 협업', icon: MessagesSquare}
]

export type Agent = {
  name: string; role: string; instructions: string; paused: boolean
  /** agentIcons의 순서. 기본 에이전트(루미)는 전용 그림을 쓰므로 없다. */
  icon?: number
  /** actions와 같은 순서의 실행 권한 */
  permissions: Permission[]
}

const lumi: Agent = {
  name: '루미', role: '개인 업무 및 일정 관리', paused: false, permissions: [0, 1, 2, 0],
  instructions: '회의 시간을 조율할 때는 참석자 모두의 일정을 먼저 확인해 주세요.\n공통 시간이 없으면 가능한 대안을 제안해 주세요.'
}

// ---- 이름 검사
const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
const reserved = Object.getOwnPropertyNames(Object.prototype)
function isValidFormat(name: unknown): name is string {
  return typeof name === 'string' && /^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9_-]{1,12}$/.test(name) && !reserved.some(word => sameName(word, name))
}

const storageKey = 'pyloneer.personal.v1'

/** agents[0]은 항상 기본 에이전트다. active는 관리 화면에서 보고 있는 에이전트의 순서다. */
export const useAgents = create<{agents: Agent[]; active: number}>(() => ({agents: [lumi, ...load()], active: 0}))

// ---- 저장. 이미 설치된 앱의 데이터를 그대로 읽을 수 있도록 기존 형식을 유지한다.
function load(): Agent[] {
  const agents: Agent[] = []
  try {
    for (const item of JSON.parse(localStorage.getItem(storageKey) ?? '[]')) {
      if (!isValidFormat(item.name) || [lumi, ...people, ...agents].some(other => sameName(other.name, item.name)) ||
        !agentIcons[item.icon] || typeof item.role !== 'string' || typeof item.instructions !== 'string') continue
      agents.push({
        name: item.name, role: item.role, instructions: item.instructions, icon: item.icon, paused: !!item.paused,
        permissions: actions.map((_, index) => [0, 1, 2].includes(item.rules[index][2]) ? item.rules[index][2] : 2)
      })
    }
  } catch { /* 저장된 데이터가 없거나 손상되면 읽은 데까지만 쓴다. */ }
  return agents
}

function save() {
  const items = useAgents.getState().agents.slice(1).map(({permissions, ...agent}) =>
    ({...agent, rules: actions.map((action, index) => [action.id, action.label, permissions[index]])}))
  try {
    localStorage.setItem(storageKey, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}

/** 채널, 팀원, 에이전트는 이름으로 구분하므로 서로 겹칠 수 없다. */
export const isNameTaken = (name: string) =>
  [...useChat.getState().channels, ...people.map(person => person.name), ...useAgents.getState().agents.map(agent => agent.name), ...reserved]
    .some(taken => sameName(taken, name))
export const isValidAgentName = (name: string) => isValidFormat(name) && !isNameTaken(name)

// ---- 변경
export function updateAgent(index: number, change: Partial<Agent>) {
  useAgents.setState(state => ({agents: state.agents.map((agent, i) => i === index ? {...agent, ...change} : agent)}))
  return save()
}

export const setPaused = (index: number, paused: boolean) => updateAgent(index, {paused})

export function setPermission(index: number, action: number, permission: Permission) {
  const permissions = useAgents.getState().agents[index].permissions.with(action, permission)
  updateAgent(index, {permissions})
}

/** 새 에이전트는 모든 권한이 '실행 금지'인 상태로 시작한다. 저장에 실패하면 false를 돌려준다. */
export function addAgent(agent: Pick<Agent, 'name' | 'role' | 'instructions' | 'icon'>) {
  useAgents.setState(state => ({agents: [...state.agents, {...agent, paused: false, permissions: actions.map(() => 2)}]}))
  return save()
}
