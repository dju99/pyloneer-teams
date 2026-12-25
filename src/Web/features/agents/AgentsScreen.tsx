import {Bot, CalendarCheck, ChevronRight, Clock, Hash, Inbox, type LucideIcon, MessagesSquare, Pause, Play, Plus, Send, ShieldCheck, SquarePen} from 'lucide-react'
import {openAgent, openRoom} from '../../layout/navigate'
import {demoChannel} from '../../mocks/chat'
import {Avatar} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {notify} from '../../ui/Toast'
import {ApprovalCard} from '../approvals/ApprovalCard'
import {isPending, useMeeting} from '../approvals/store'
import {openCollaborationLog} from './CollaborationLog'
import {openCreateAgent} from './CreateAgentPopup'
import {openProfileEditor} from './ProfilePopup'
import {Robot} from './Robot'
import {actions, type Permission, permissionNames, setPaused, setPermission, useAgents} from './store'

export function AgentsScreen() {
  const {agents, active} = useAgents()
  const agent = agents[active]
  return <section id="manager">
    <div className="heading row"><Icon of={Bot}/><strong>에이전트 관리</strong><Button icon={Plus} className="primary end" onClick={openCreateAgent}>에이전트 만들기</Button></div>
    <div className="control">
      <div className="row agentStrip">
        {agents.map(({name}, index) => <Button key={name} className={index === active ? 'current' : ''} onClick={() => openAgent(index)}><Avatar name={name}/>{name}</Button>)}
      </div>
      <div className="row identity">
        {active ? <Avatar name={agent.name} size={74}/> : <Robot/>}
        <div>
          <div className="row"><strong>{agent.name}</strong><span className="status"><i className="dot" style={{background: agent.paused ? '#d3dce0' : '#8ff6cf'}}/>{agent.paused ? '일시정지' : '활동 중'}</span></div>
          <small>{agent.role}</small>
        </div>
        <Button icon={agent.paused ? Play : Pause} className="btn ghost end" onClick={() => setPaused(active, !agent.paused)}>{agent.paused ? '재개' : '일시정지'}</Button>
        <Button icon={MessagesSquare} className="btn" onClick={() => openRoom(agent.name)}>대화하기</Button>
      </div>
      <div className="columns">
        <div className="stack">{active ? <EmptyActivity/> : <LumiActivity/>}</div>
        <div className="stack"><Permissions/><Profile/></div>
      </div>
    </div>
  </section>
}

function LumiActivity() {
  const meeting = useMeeting()
  return <>
    <section className="unit">
      <h3 className="row"><Icon of={Inbox}/>승인 요청<span className="tag">{isPending(meeting) ? 1 : 0}</span><Button icon={Hash} className="end" onClick={() => openRoom(demoChannel, 'bottom')}>제품 디자인</Button></h3>
      <ApprovalCard/>
    </section>
    <section className="unit">
      <h3 className="row"><Icon of={Clock}/>실행 이력<Button className="end" onClick={openCollaborationLog}>협업 대화 보기 <Icon of={ChevronRight}/></Button></h3>
      {meeting.status === '승인 완료' && <HistoryRow icon={Send} title="초대장 발송 완료" detail="온보딩 디자인 리뷰 · 4명" time="방금"/>}
      <HistoryRow icon={CalendarCheck} title="팀원 일정 조회 완료" detail="12월 29일 · 공통 시간 2개 확인" time="10:17"/>
      <HistoryRow icon={MessagesSquare} title="팀원 에이전트와 협업 완료" detail="팀원 3명의 가능 시간 수신" time="10:17"/>
    </section>
  </>
}

const EmptyActivity = () => <>
  <section className="unit"><h3 className="row"><Icon of={Inbox}/>승인 요청<span className="tag">0</span></h3><div className="emptyAgent">대기 중인 승인 요청이 없습니다.</div></section>
  <section className="unit"><h3 className="row"><Icon of={Clock}/>실행 이력</h3><div className="emptyAgent">아직 실행한 작업이 없습니다.</div></section>
</>

const HistoryRow = ({icon, title, detail, time}: {icon: LucideIcon; title: string; detail: string; time: string}) =>
  <div className="row history"><span className="cal"><Icon of={icon}/></span><div><b>{title}</b><small>{detail}</small></div><time className="end">{time}</time></div>

function Permissions() {
  const {agents, active} = useAgents()
  const change = (index: number, permission: Permission) => {
    setPermission(active, index, permission)
    notify(actions[index].label + ' · ' + permissionNames[permission] + ' 설정을 저장했어요.')
  }
  return <section className="unit">
    <h3 className="row"><Icon of={ShieldCheck}/>실행 권한</h3>
    <small className="sub">새 요청을 처리할 때 적용할 권한을 선택하세요.</small>
    {actions.map((action, index) => <div key={action.id} className="row rule">
      <Icon of={action.icon}/>{action.label}
      <select aria-label={action.label} value={agents[active].permissions[index]} onChange={event => change(index, Number(event.target.value) as Permission)}>
        {permissionNames.map((name, value) => <option key={value} value={value}>{name}</option>)}
      </select>
    </div>)}
  </section>
}

function Profile() {
  const {role, instructions} = useAgents(state => state.agents[state.active])
  return <section className="unit">
    <h3 className="row"><Icon of={SquarePen}/>역할 및 행동 지침<Button className="end" onClick={openProfileEditor}>수정</Button></h3>
    <b style={{fontSize: 14, color: 'var(--primary)', overflowWrap: 'anywhere'}}>{role}</b>
    <p>{instructions || '등록된 지침이 없습니다.'}</p>
  </section>
}
