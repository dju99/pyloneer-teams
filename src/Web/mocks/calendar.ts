import type {CalendarEvent} from '../features/calendar/store'

const personal = true
const month: [day: number, hour: number, title: string, personal?: boolean][] = [
  [1, 10, '제품팀 주간 회의'], [3, 14, '사용자 인터뷰'], [7, 11, '자료 정리', personal], [8, 10, '제품팀 주간 회의'],
  [10, 15, '디자인 워크숍'], [14, 14, '집중 업무', personal], [15, 10, '제품팀 주간 회의'], [17, 11, '프로토타입 리뷰'],
  [21, 14, '시안 작업', personal], [22, 10, '제품팀 주간 회의'], [24, 15, '팀 회고'], [28, 11, '리뷰 준비', personal],
  [29, 10, '제품팀 주간 회의'], [30, 15, '개발팀 미팅'], [31, 11, '연말 정리', personal]
]

export const sampleEvents: CalendarEvent[] = month.map(([day, hour, title, mine]) => ({
  date: '2026-12-' + String(day).padStart(2, '0'), start: hour + ':00', end: hour + 1 + ':00', title, type: mine ? 'personal' : 'team'
}))
