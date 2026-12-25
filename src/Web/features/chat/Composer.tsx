import {AtSign, Paperclip, SendHorizontal, Smile, Sparkles} from 'lucide-react'
import {type ChangeEvent, type KeyboardEvent, useRef} from 'react'
import {Button} from '../../ui/Button'
import {useAgents} from '../agents/store'
import {insertMention, openAgentMention, openEmoji, openMention} from './popups'
import {sendMessage, shareFile, useChat} from './store'

export function Composer() {
  const {room, channels, draft} = useChat()
  const agents = useAgents(state => state.agents)
  const upload = useRef<HTMLInputElement>(null)

  function onKeyDown(event: KeyboardEvent) {
    // 한글 조합 중의 Enter는 글자 확정이므로 보내지 않는다.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    void sendMessage()
  }

  function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) shareFile(file.name)
    event.target.value = ''
  }

  return <div className="compose">
    <textarea id="entry" value={draft} placeholder={(channels.includes(room) ? '# ' : '') + room + '에 메시지 보내기'}
      onChange={event => useChat.setState({draft: event.target.value})} onKeyDown={onKeyDown}/>
    <div className="row" id="bar">
      <Button icon={Paperclip} title="파일 첨부" onClick={() => upload.current!.click()}/>
      <Button icon={AtSign} title="멘션" onClick={openMention}/>
      <Button icon={Smile} title="이모지" onClick={openEmoji}/>
      <span style={{height: 16, borderLeft: '1px solid var(--line)', margin: '0 7px'}}/>
      {agents.length > 1
        ? <Button icon={Sparkles} title="에이전트 호출" onClick={openAgentMention}>에이전트 호출</Button>
        : <Button icon={Sparkles} title="에이전트 호출" onClick={() => insertMention(agents[0].name)}>루미 호출</Button>}
      <Button icon={SendHorizontal} className="primary end" title="보내기" onClick={() => void sendMessage()}/>
    </div>
    <input ref={upload} hidden type="file" onChange={onUpload}/>
  </div>
}
