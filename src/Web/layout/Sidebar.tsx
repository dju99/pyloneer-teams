import {Bot, CalendarDays, ChevronDown, CircleCheckBig, Hash, Inbox, Megaphone, Plus, Settings, SquarePen} from 'lucide-react'
import logo from '../assets/logo.png'
import {openCreateAgent} from '../features/agents/CreateAgentPopup'
import {useAgents} from '../features/agents/store'
import {isPending, useMeeting} from '../features/approvals/store'
import {openMembers, openNewChannel} from '../features/chat/popups'
import {useChat} from '../features/chat/store'
import {openInbox} from '../features/inbox/InboxPopup'
import {openTasks} from '../features/tasks/TasksPopup'
import {me, people} from '../mocks/people'
import {Avatar} from '../ui/Avatar'
import {Button} from '../ui/Button'
import {Icon} from '../ui/Icon'
import {openAgent, openCalendar, openPermissions, openRoom} from './navigate'
import {useShell} from './shell'

export function Sidebar() {
  const view = useShell(state => state.view)
  const {room, channels} = useChat()
  const {agents, active} = useAgents()
  const pending = useMeeting(isPending)
  const selected = (on: boolean) => on ? 'sel' : ''
  const inRoom = (name: string) => selected(view === 'chat' && room === name)

  return <nav id="nav">
    <div className="brand row"><img width="31" height="34" style={{objectFit: 'contain'}} alt="" src={logo}/>PYLONEER <span>Teams</span></div>
    <Button icon={Inbox} onClick={openInbox}>받은 알림{pending && <span className="count end">1</span>}</Button>
    <Button icon={CircleCheckBig} onClick={openTasks}>내 업무</Button>
    <Button icon={CalendarDays} className={selected(view === 'calendar')} onClick={() => openCalendar()}>캘린더</Button>
    <Button icon={Bot} className={selected(view === 'agents')} onClick={() => openAgent(active)}>에이전트 관리</Button>
    <hr/>

    <div className="group row"><Icon of={ChevronDown}/>채널<Button icon={Plus} className="end" title="채널 생성" onClick={openNewChannel}/></div>
    {channels.map((name, index) =>
      <Button key={name} icon={index ? Hash : Megaphone} className={inRoom(name)} onClick={() => openRoom(name)}>{name}</Button>)}

    <div className="group row"><Icon of={ChevronDown}/>다이렉트 메시지<Button icon={SquarePen} className="end" title="대화 시작" onClick={openMembers}/></div>
    {people.filter(person => person !== me).map(({name}) =>
      <Button key={name} className={inRoom(name)} onClick={() => openRoom(name)}><Avatar name={name} size={24} status/>{name}</Button>)}

    <div className="group row"><Icon of={ChevronDown}/>내 에이전트<Button icon={Plus} className="end" title="개인 에이전트 만들기" onClick={openCreateAgent}/></div>
    {agents.map(({name}) =>
      <Button key={name} className={'agentNav ' + inRoom(name)} onClick={() => openRoom(name)}><Avatar name={name} size={25}/><span>{name}</span><span className="tag">AI</span></Button>)}

    <div style={{minHeight: 20}}/>
    <footer>
      <Avatar name={me.name} size={36} status/>
      <b style={{color: 'var(--ink)'}}>{me.name}<small>프로덕트 디자이너</small></b>
      <Button icon={Settings} className="end" title="설정" onClick={openPermissions}/>
    </footer>
  </nav>
}
