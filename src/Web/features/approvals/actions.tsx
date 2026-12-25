import {Play} from 'lucide-react'
import {Button} from '../../ui/Button'
import {closeModal, openModal} from '../../ui/Modal'
import {notify} from '../../ui/Toast'
import {setPaused, useAgents} from '../agents/store'
import {useMeeting} from './store'

export function approve() {
  if (useAgents.getState().agents[0].paused)
    return openModal('루미가 일시정지 상태예요', <Button icon={Play} className="primary" onClick={() => { setPaused(0, false); closeModal() }}>재개하기</Button>)
  useMeeting.setState({status: '승인 완료'})
  notify('시안에서 일정 등록과 초대장 발송을 완료했어요.')
}

export function reject() {
  useMeeting.setState({status: '거절됨'})
  notify('일정 요청을 거절했어요.')
}

export const reopen = () => useMeeting.setState({status: '승인 대기'})

export const openEditRequest = () => openModal('일정 수정 요청', <EditRequest/>)

function EditRequest() {
  const save = () => {
    useMeeting.setState({hour: (document.getElementById('pick') as HTMLSelectElement).value})
    closeModal()
    notify('루미가 새 일정으로 승인 카드를 갱신했어요.')
  }
  return <>
    <p>팀원 모두 가능한 시간</p>
    <select id="pick" defaultValue={useMeeting.getState().hour === '14:00' ? '16:00' : '14:00'}><option>14:00</option><option>16:00</option></select>
    <Button className="primary wide" onClick={save}>수정 요청 보내기</Button>
  </>
}
