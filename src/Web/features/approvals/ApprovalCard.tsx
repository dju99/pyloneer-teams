import {CalendarCheck, CalendarDays, Check, RotateCcw} from 'lucide-react'
import {openCalendar} from '../../layout/navigate'
import {TeamFaces} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {approve, openEditRequest, reject, reopen} from './actions'
import {isPending, meetingTime, useMeeting} from './store'

export function StatusBadge() {
  const status = useMeeting(state => state.status)
  const style = status === '승인 대기' ? undefined
    : status === '승인 완료' ? {background: '#EAF6EE', color: 'var(--ok)'} : {background: '#FFF0EF', color: 'var(--danger)'}
  return <span className="badge end" style={style}>{status}</span>
}

/** 에이전트가 사용자에게 승인을 요청하는 카드 */
export function ApprovalCard() {
  const meeting = useMeeting()
  return <div className="card">
    <div className="row"><span className="cal"><Icon of={CalendarDays}/></span><strong>온보딩 디자인 리뷰</strong><StatusBadge/></div>
    <div className="field row"><small>일시</small>12월 29일 (화)　{meetingTime(meeting.hour)}</div>
    <div className="field row"><small>참석자</small><TeamFaces/><span>김지우 외 3명</span></div>
    <div className="row actions">
      {isPending(meeting) ? <>
        <Button icon={Check} className="primary" onClick={approve}>승인하기</Button>
        <Button className="btn" onClick={openEditRequest}>수정 요청</Button>
        <Button className="end" onClick={reject}>거절</Button>
      </> : meeting.status === '승인 완료'
        ? <Button icon={CalendarCheck} className="primary" onClick={() => openCalendar(new Date(2026, 11, 29))}>캘린더에서 확인</Button>
        : <Button icon={RotateCcw} className="btn" onClick={reopen}>다시 검토</Button>}
    </div>
  </div>
}
