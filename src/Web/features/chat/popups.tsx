import {Plus, Send} from 'lucide-react'
import {type ReactNode, useRef} from 'react'
import {openRoom} from '../../layout/navigate'
import {demoChannel, demoFile} from '../../mocks/chat'
import {me, people} from '../../mocks/people'
import {Avatar} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {closeModal, openModal} from '../../ui/Modal'
import {Robot} from '../agents/Robot'
import {isNameTaken, useAgents} from '../agents/store'
import {FileCard} from './Message'
import {addReply, useChat} from './store'

function addToDraft(text: string) {
  closeModal()
  useChat.setState(state => ({draft: state.draft + text}))
  document.getElementById('entry')?.focus()
}

// ---- 멘션과 이모지
export const insertMention = (name: string) => addToDraft('@' + name + ' ')

const MentionList = ({names}: {names: string[]}) => names.map(name =>
  <Button key={name} className="item" onClick={() => insertMention(name)}><Avatar name={name}/>{name}</Button>)

const agentNames = () => useAgents.getState().agents.map(agent => agent.name)
export const openMention = () => openModal('멘션', <MentionList names={[...people.map(person => person.name), ...agentNames()]}/>)
export const openAgentMention = () => openModal('에이전트 호출', <MentionList names={agentNames()}/>)

export const openEmoji = () => openModal('이모지', ['😊', '👍', '🎉', '🙌', '💜', '🔥'].map(emoji =>
  <Button key={emoji} onClick={() => addToDraft(emoji)}>{emoji}</Button>))

// ---- 팀원과 채널
export const openMembers = () => openModal('팀원 4명', people.map(person =>
  <Button key={person.name} className="item" onClick={() => person === me ? closeModal() : openRoom(person.name)}>
    <Avatar name={person.name} size={34}/>{person.name}　{person.job}
  </Button>))

export const openNewChannel = () => openModal('채널 만들기', <NewChannel/>)

function NewChannel() {
  const input = useRef<HTMLInputElement>(null)
  const create = () => {
    const name = input.current!.value.trim()
    if (!name || isNameTaken(name)) {
      input.current!.value = ''
      return
    }
    useChat.setState(state => ({channels: [...state.channels, name]}))
    openRoom(name)
  }
  return <>
    <input ref={input} id="newName" placeholder="채널 이름" maxLength={20}/>
    <Button icon={Plus} className="primary wide" onClick={create}>만들기</Button>
  </>
}

// ---- 파일
export const openFiles = () => openModal('공유 파일', <Files/>)

function Files() {
  const {room, files} = useChat()
  const list: ReactNode[] = files.filter(file => file.room === room).map((file, index) => <p key={index}>{file.name}</p>)
  if (room === demoChannel) list.unshift(<FileCard key="demo"/>)
  return list.length ? list : '공유된 파일이 없습니다.'
}

export const openFilePreview = () => openModal(demoFile, <>
  <div style={{background: 'var(--tint)', padding: 32, borderRadius: 12, textAlign: 'center', color: 'var(--primary)'}}>
    <div style={{width: 145, margin: 'auto'}}><Robot/></div>
    <h2>팀과 함께 시작하기</h2>새로운 온보딩 경험을 소개합니다.
  </div>
  <p><small>미리보기 · 예시 문서</small></p>
</>)

// ---- 스레드
export const openThread = () => openModal('스레드 · 온보딩 리뉴얼', <Thread/>)

function Thread() {
  const replies = useChat(state => state.replies)
  const input = useRef<HTMLInputElement>(null)
  const send = () => {
    if (!input.current!.value.trim()) return
    addReply(input.current!.value)
    input.current!.value = ''
  }
  return <>
    <FileCard/>
    {replies.map((reply, index) => <p key={index} className="item">{reply}</p>)}
    <input ref={input} id="reply" placeholder="답글 작성"/>
    <Button icon={Send} className="primary wide" onClick={send}>답글 보내기</Button>
  </>
}
