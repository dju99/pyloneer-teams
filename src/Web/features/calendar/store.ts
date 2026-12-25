import {create} from 'zustand'
import {sampleEvents} from '../../mocks/calendar'
import {endHour, isPending, useMeeting} from '../approvals/store'

export type CalendarEvent = {
  date: string; start: string; end: string; title: string
  type: 'team' | 'personal' | 'waiting'
  /** 승인 요청에서 만들어진 일정 */
  review?: boolean
}

export const useCalendar = create<{selected: Date; custom: CalendarEvent[]}>(() => ({selected: new Date(2026, 11, 29), custom: []}))

const pad = (value: number) => String(value).padStart(2, '0')
export const dateKey = (date: Date) => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
export const weekdays = [...'일월화수목금토']

/** 날짜를 주면 그날의 일정을 시작 시간순으로 돌려주는 함수를 만든다. */
export function useEventsOn() {
  const custom = useCalendar(state => state.custom)
  const meeting = useMeeting()
  return (date: Date) => eventsOn(date, custom, meeting)
}

export function eventsOn(date: Date, custom = useCalendar.getState().custom, meeting = useMeeting.getState()) {
  const list = [...sampleEvents, ...custom]
  if (meeting.status !== '거절됨') list.push({
    date: '2026-12-29', start: meeting.hour, end: endHour(meeting.hour), title: '온보딩 디자인 리뷰',
    type: isPending(meeting) ? 'waiting' : 'team', review: true
  })
  return list.filter(event => event.date === dateKey(date)).sort((a, b) => a.start.localeCompare(b.start))
}

export const removeEvent = (event: CalendarEvent) =>
  useCalendar.setState(state => ({custom: state.custom.filter(item => item !== event)}))

/** 개인 일정을 추가하고, 기존 일정과 겹치는지 알려준다. */
export function addEvent(event: CalendarEvent) {
  const selected = new Date(event.date + 'T00:00:00')
  const overlaps = eventsOn(selected).some(other => other.start < event.end && event.start < other.end)
  useCalendar.setState(state => ({custom: [...state.custom, event], selected}))
  return overlaps
}
