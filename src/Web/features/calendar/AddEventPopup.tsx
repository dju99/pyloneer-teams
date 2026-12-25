import {CalendarDays} from 'lucide-react'
import {type FormEvent, useState} from 'react'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {closeModal, openModal} from '../../ui/Modal'
import {notify} from '../../ui/Toast'
import {addEvent, dateKey, useCalendar} from './store'

export const openAddEvent = () =>
  openModal(<><span className="cal"><Icon of={CalendarDays}/></span>개인 일정 추가</>, <AddEvent/>, '#evTitle')

function AddEvent() {
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (name: string) => String(data.get(name)).trim()
    const title = value('title'), start = value('start'), end = value('end')
    if (!title) return setError('일정 이름을 입력하세요.')
    if (start >= end) return setError('종료 시간을 시작 시간 이후로 설정하세요.')
    const overlaps = addEvent({title, date: value('date'), start, end, type: 'personal'})
    closeModal()
    notify(overlaps ? '기존 일정과 시간이 겹칩니다. 개인 일정을 추가했어요.' : '개인 일정을 추가했어요.')
  }

  return <form id="eventForm" onSubmit={save}>
    <label>일정 이름<input id="evTitle" name="title" required maxLength={60} placeholder="일정 이름 입력"/></label>
    <label>날짜<input name="date" type="date" required defaultValue={dateKey(useCalendar.getState().selected)}/></label>
    <div className="row">
      <label>시작<input name="start" type="time" required defaultValue="09:00"/></label>
      <label>종료<input name="end" type="time" required defaultValue="10:00"/></label>
    </div>
    <div id="evError" role="alert" style={{color: 'var(--danger)', fontSize: 13, marginBottom: 12}}>{error}</div>
    <div className="row"><Button type="button" className="btn" onClick={closeModal}>취소</Button><Button className="primary end">저장</Button></div>
  </form>
}
