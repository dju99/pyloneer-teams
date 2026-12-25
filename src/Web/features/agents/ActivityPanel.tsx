import {Check, Clock, MessagesSquare, Pause, Play, Settings, SlidersHorizontal, Sparkles} from 'lucide-react'
import {create} from 'zustand'
import {openAgent, openPermissions} from '../../layout/navigate'
import {Avatar} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {StatusBadge} from '../approvals/ApprovalCard'
import {isPending, meetingTime, useMeeting} from '../approvals/store'
import {useChat} from '../chat/store'
import {openCollaborationLog} from './CollaborationLog'
import {Robot} from './Robot'
import {setPaused, useAgents} from './store'

const useTab = create<{tab: 'progress' | 'history'}>(() => ({tab: 'progress'}))

/** 대화 화면 오른쪽의 에이전트 활동 패널 */
export function ActivityPanel() {
  const room = useChat(state => state.room)
  const agent = useAgents(state => state.agents.findIndex(item => item.name === room))
  return <aside id="side">{agent > 0 ? <PersonalAgent index={agent}/> : <Lumi/>}</aside>
}

function PersonalAgent({index}: {index: number}) {
  const agent = useAgents(state => state.agents[index])
  const manage = () => openAgent(index)
  return <>
    <h3 className="row"><Icon of={Sparkles}/>에이전트 활동<Button icon={SlidersHorizontal} className="end" title="에이전트 관리" onClick={manage}/></h3>
    <div className="box">
      <Avatar name={agent.name} size={50}/>
      <h3>{agent.name} · {agent.paused ? '일시정지' : '활동 중'}</h3>
      <p>{agent.role}</p>
      <Button icon={Settings} className="btn wide" onClick={manage}>에이전트 관리</Button>
    </div>
    <div className="box"><b>실행 이력</b><p><small>아직 실행한 작업이 없습니다.</small></p></div>
  </>
}

function Lumi() {
  const paused = useAgents(state => state.agents[0].paused)
  const tab = useTab(state => state.tab)
  return <>
    <h3 className="row"><Icon of={Sparkles}/>에이전트 활동<Button icon={SlidersHorizontal} className="end" title="실행 권한 설정" onClick={openPermissions}/></h3>
    <div className="hero">
      <Robot/><small>내 에이전트</small><strong>루미</strong>
      <div className="row"><i className="dot" style={{background: paused ? 'var(--mute)' : 'var(--accent)'}}/>{paused ? '일시정지' : '활동 중'}</div>
    </div>
    <div className="tabs">
      <Button className={tab === 'progress' ? 'active' : ''} onClick={() => useTab.setState({tab: 'progress'})}>작업 현황</Button>
      <Button className={tab === 'history' ? 'active' : ''} onClick={() => useTab.setState({tab: 'history'})}>실행 이력</Button>
    </div>
    {tab === 'progress' ? <Progress/> : <History/>}
  </>
}

function Progress() {
  const meeting = useMeeting()
  const pending = isPending(meeting)
  const paused = useAgents(state => state.agents[0].paused)
  const steps = [
    ['10:16', '요청 분석 완료', '온보딩 디자인 리뷰 · 1시간'],
    ['10:17', '팀원 에이전트와 협업', '팀원 4명의 일정 조회 완료'],
    ['10:17', '공통 시간 확인', '12월 29일 (화) ' + meetingTime(meeting.hour)],
    ['10:17', pending ? '사용자 승인 대기' : meeting.status, pending ? '승인 후 초대장을 발송합니다.' : meeting.status === '승인 완료' ? '초대장 발송 완료' : '초대장 발송 보류']
  ]
  return <>
    <div className="box">
      <div className="row"><b>디자인 리뷰 일정 조율</b><StatusBadge/></div>
      <p><small># 제품 디자인</small></p>
      <div style={{margin: '23px 0 17px'}}>
        {steps.map(([time, title, detail], index) => {
          const waiting = pending && index === 3
          return <div key={index} className="step">
            <i style={waiting ? {background: '#fff1d6', color: 'var(--warn)'} : undefined}><Icon of={waiting ? Clock : Check}/></i>
            <time>{time}</time>{title}<small>{detail}</small>
          </div>
        })}
      </div>
      <Button icon={MessagesSquare} className="btn wide" onClick={openCollaborationLog}>협업 대화 보기</Button>
    </div>
    <Button icon={paused ? Play : Pause} className="wide" onClick={() => setPaused(0, !paused)}>{paused ? '에이전트 재개' : '에이전트 일시정지'}</Button>
  </>
}

function History() {
  const status = useMeeting(state => state.status)
  return <>
    <div className="box"><b>팀원 일정 조회</b><p>4명 조회 완료</p><small>오늘 오전 10:17</small></div>
    {status === '승인 완료' && <div className="box">초대장 발송 완료 · 4명</div>}
  </>
}
