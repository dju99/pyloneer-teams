import {openModal} from '../../ui/Modal'
import {useMeeting} from '../approvals/store'
import {Message} from '../chat/Message'

export const openCollaborationLog = () => openModal('협업 대화 기록', <CollaborationLog/>)

const answers = [['이도윤', '14시, 16시'], ['박서연', '14시부터 17시까지'], ['최민준', '14시, 16시']]

function CollaborationLog() {
  const hour = useMeeting(state => state.hour)
  return <>
    <Message author="루미" time="10:16"><p>내일 오후 1시간씩 가능한 시간을 알려주세요.</p></Message>
    {answers.map(([name, time]) => <Message key={name} author={name} time="10:17"><p>대리 에이전트 · {time} 가능해요.</p></Message>)}
    <Message author="루미" time="10:17"><p>지우님 일정과 비교해 {hour}로 제안했어요.</p></Message>
  </>
}
