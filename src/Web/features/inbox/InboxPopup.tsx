import {Calendar} from 'lucide-react'
import {openRoom} from '../../layout/navigate'
import {demoChannel} from '../../mocks/chat'
import {Button} from '../../ui/Button'
import {openModal} from '../../ui/Modal'
import {useMeeting} from '../approvals/store'

export const openInbox = () => openModal('받은 알림', <Inbox/>)

function Inbox() {
  const status = useMeeting(state => state.status)
  return <Button icon={Calendar} className="item" onClick={() => openRoom(demoChannel)}>디자인 리뷰 일정 · {status}</Button>
}
