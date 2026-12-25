import {CalendarDays, ChevronDown, Plus} from 'lucide-react'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {openAddEvent} from './AddEventPopup'
import {Agenda} from './Agenda'
import {dateKey, useCalendar, useEventsOn, weekdays} from './store'

const pick = (selected: Date) => useCalendar.setState({selected})

export const CalendarScreen = () => <section id="planner">
  <div className="heading row"><Icon of={CalendarDays}/><strong>캘린더</strong><Button icon={Plus} className="primary end" onClick={openAddEvent}>일정 추가</Button></div>
  <Month/>
  <Agenda/>
</section>

function Month() {
  const selected = useCalendar(state => state.selected)
  const year = selected.getFullYear(), month = selected.getMonth()
  const firstWeekday = new Date(year, month, 1).getDay()
  const rows = Math.ceil((firstWeekday + new Date(year, month + 1, 0).getDate()) / 7)

  return <section id="month">
    <div className="row monthbar">
      <strong>{year}년 {month + 1}월</strong>
      <Button icon={ChevronDown} className="prev" title="이전 달" onClick={() => pick(new Date(year, month - 1, 1))}/>
      <Button icon={ChevronDown} className="next" title="다음 달" onClick={() => pick(new Date(year, month + 1, 1))}/>
      <Button className="btn" onClick={() => pick(new Date())}>오늘</Button>
      <div className="end row legend">
        <i className="dot" style={{background: 'var(--accent)'}}/>팀 일정
        <i className="dot" style={{background: '#87949e'}}/>개인 일정
        <i className="dot" style={{background: 'var(--warn)'}}/>승인 대기
      </div>
    </div>
    <div className="grid" style={{gridTemplateRows: `36px repeat(${rows},1fr)`, minHeight: 36 + rows * 90}}>
      {weekdays.map((name, index) => <div key={name} className={'week ' + (index ? '' : 'sun')}>{name}</div>)}
      {Array.from({length: rows * 7}, (_, index) => <Day key={index} date={new Date(year, month, index - firstWeekday + 1)} month={month}/>)}
    </div>
  </section>
}

function Day({date, month}: {date: Date; month: number}) {
  const chosen = useCalendar(state => dateKey(state.selected)) === dateKey(date)
  const events = useEventsOn()(date)
  const kind = date.getMonth() !== month ? 'out' : date.getDay() ? '' : 'sun'
  return <button aria-label={dateKey(date)} aria-pressed={chosen} className={`cell ${kind}${chosen ? ' chosen' : ''}`} onClick={() => pick(date)}>
    <span className={'num ' + (dateKey(date) === dateKey(new Date()) ? 'today' : '')}>{date.getDate()}</span>
    {events.slice(0, 2).map((event, index) => <span key={index} className={'event ' + event.type} title={event.start + ' ' + event.title}>{event.title}</span>)}
    {events.length > 2 && <small>+{events.length - 2}건</small>}
  </button>
}
