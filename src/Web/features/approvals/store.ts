import {create} from 'zustand'

type Meeting = {status: '승인 대기' | '승인 완료' | '거절됨'; hour: string}

/** 시연용 일정 승인 요청. 대화, 알림, 캘린더, 에이전트 화면이 함께 쓴다. */
export const useMeeting = create<Meeting>(() => ({status: '승인 대기', hour: '14:00'}))

export const isPending = (meeting: Meeting) => meeting.status === '승인 대기'
export const endHour = (hour: string) => parseInt(hour) + 1 + ':00'
export const meetingTime = (hour: string) => hour + ' – ' + endHour(hour)
