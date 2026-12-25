import {Calendar, Eye, FileText} from 'lucide-react'
import type {ReactNode} from 'react'
import {openRoom} from '../../layout/navigate'
import {demoChannel, demoFile} from '../../mocks/chat'
import {Avatar} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {useAgents} from '../agents/store'
import {openFilePreview} from './popups'
import type {ChatMessage} from './store'

/** 메시지 한 개의 틀: 프로필 사진, 이름, 시간과 내용 */
export function Message({author, time, children}: {author: string; time: string; children: ReactNode}) {
  const isAgent = useAgents(state => state.agents.some(agent => agent.name === author))
  return <section className="msg">
    <Avatar name={author} size={40}/>
    <div><b>{author}</b>{isAgent && <span className="tag">AI 에이전트</span>}<time>{time}</time>{children}</div>
  </section>
}

export const TextMessage = ({message}: {message: ChatMessage}) => <Message author={message.author} time={message.time}>
  <p>{message.text.split('\n').flatMap((line, index) => index ? [<br key={index}/>, line] : [line])}</p>
  {message.showSchedule && <Button icon={Calendar} className="btn" onClick={() => openRoom(demoChannel, 'bottom')}>일정 카드 보기</Button>}
</Message>

export const FileCard = () => <Button className="file" onClick={openFilePreview}>
  <span className="pdf"><Icon of={FileText}/></span>
  <span>{demoFile}<small>PDF · 2.4 MB</small></span>
  <span className="end"><Icon of={Eye}/></span>
</Button>
