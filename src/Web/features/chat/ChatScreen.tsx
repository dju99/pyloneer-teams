import {useLayoutEffect, useRef} from 'react'
import {useShell} from '../../layout/shell'
import {demoChannel} from '../../mocks/chat'
import {people} from '../../mocks/people'
import {ActivityPanel} from '../agents/ActivityPanel'
import {useAgents} from '../agents/store'
import {Composer} from './Composer'
import {DemoConversation} from './DemoConversation'
import {Message, TextMessage} from './Message'
import {RoomHeader} from './RoomHeader'
import {useChat} from './store'

export function ChatScreen() {
  const sidePanel = useShell(state => state.sidePanel)
  return <div id="space" className={sidePanel ? 'space' : 'space single'}>
    <article><RoomHeader/><Feed/><Composer/></article>
    {sidePanel && <ActivityPanel/>}
  </div>
}

function Feed() {
  const {room, messages, scroll} = useChat()
  const feed = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    feed.current!.scrollTop = scroll.to === 'top' ? 0 : feed.current!.scrollHeight
  }, [scroll])
  return <div className="feed" id="feed" ref={feed}>
    <div className="day">오늘, 12월 28일 월요일</div>
    {room === demoChannel ? <DemoConversation/> : <Opening room={room}/>}
    {messages[room]?.map((message, index) => <TextMessage key={index} message={message}/>)}
  </div>
}

/** 대화를 처음 열었을 때 보이는 내용 */
function Opening({room}: {room: string}) {
  const agent = useAgents(state => state.agents.find(item => item.name === room))
  const person = people.find(item => item.name === room)
  if (person) return <Message author={room} time="오전 10:15"><p>{person.greeting}</p></Message>
  if (!agent) return <p style={{textAlign: 'center'}}># {room} 채널의 첫 대화를 시작해 보세요.</p>
  return agent.icon === undefined
    ? <Message author={room} time="오전 10:15"><p>지우님, 오늘은 어떤 일을 도와드릴까요?</p></Message>
    : <Message author={room} time=""><p>안녕하세요, {room}입니다.</p><p>담당 역할 · {agent.role}</p></Message>
}
