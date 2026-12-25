import {ChevronRight} from 'lucide-react'
import {Avatar} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {ApprovalCard} from '../approvals/ApprovalCard'
import {useMeeting} from '../approvals/store'
import {FileCard, Message} from './Message'
import {openThread} from './popups'
import {useChat} from './store'

const summary = {'승인 대기': '아래 일정으로 초대장을 보낼까요?', '승인 완료': '리뷰 일정을 등록했어요.', '거절됨': '일정 초대는 보류했어요.'}

/** 일정 조율을 보여주는 예시 대화. 서버가 연결되면 실제 메시지로 바뀐다. */
export function DemoConversation() {
  const replyCount = useChat(state => state.replies.length)
  const status = useMeeting(state => state.status)
  return <>
    <Message author="김지우" time="오전 10:12">
      <p>온보딩 리뉴얼 시안 공유합니다. 내일 다 같이 리뷰하면 좋겠어요!</p>
      <FileCard/><br/>
      <Button className="reply" onClick={openThread}><Avatar name="이도윤" size={20}/><Avatar name="김지우" size={20}/> 답글 {replyCount}개 <Icon of={ChevronRight}/></Button>
    </Message>
    <Message author="이도윤" time="오전 10:15"><p>좋아요! 저는 오후에 가능해요. 다들 언제 시간 괜찮으세요?</p></Message>
    <Message author="김지우" time="오전 10:16"><p><mark>@루미</mark> 내일 팀원 모두 가능한 시간에 디자인 리뷰 1시간 잡아줘.</p></Message>
    <Message author="루미" time="오전 10:17"><p>팀원 4명의 일정을 확인했어요. {summary[status]}</p><ApprovalCard/></Message>
  </>
}
