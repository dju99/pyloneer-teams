import {Hash, Plus} from 'lucide-react'
import {openRoom} from '../../layout/navigate'
import {demoChannel} from '../../mocks/chat'
import {TeamFaces} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {openAddEvent} from './AddEventPopup'
import {type CalendarEvent, removeEvent, useCalendar, useEventsOn, weekdays} from './store'

const typeLabel = {team: '팀 일정', personal: '개인 일정', waiting: '승인 대기'}

/** 선택한 날의 일정 목록 */
export function Agenda() {
  const selected = useCalendar(state => state.selected)
  const events = useEventsOn()(selected)
  return <section id="agenda">
    <div className="row">
      <h2>{selected.getMonth() + 1}월 {selected.getDate()}일 {weekdays[selected.getDay()]}요일</h2>
      <Button icon={Plus} className="end" title="선택한 날짜에 추가" onClick={openAddEvent}/>
    </div>
    <p><small>일정 {events.length}건</small></p>
    {events.map((event, index) => <EventBox key={index} event={event}/>)}
    {!events.length && <div className="box"><p>등록된 일정이 없습니다.</p><Button icon={Plus} className="btn wide" onClick={openAddEvent}>개인 일정 추가</Button></div>}
  </section>
}

function EventBox({event}: {event: CalendarEvent}) {
  const removable = useCalendar(state => state.custom.includes(event))
  return <div className="box">
    <div className="row"><small>{event.start} – {event.end}</small><div className="end"><span className={'tag event ' + event.type}>{typeLabel[event.type]}</span></div></div>
    <strong>{event.title}</strong>
    {event.type === 'personal' ? <small>김지우</small> : <div className="row"><TeamFaces/><small>김지우 외 3명</small></div>}
    {event.review && <Button icon={Hash} className="btn wide" onClick={() => openRoom(demoChannel, 'bottom')}>{event.type === 'waiting' ? '대화에서 검토하기' : '관련 대화 보기'}</Button>}
    {removable && <Button className="btn" onClick={() => removeEvent(event)}>삭제</Button>}
  </div>
}
