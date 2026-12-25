import {FolderClosed, Hash, PanelRight, Settings, Star} from 'lucide-react'
import {openAgent} from '../../layout/navigate'
import {toggleSidePanel, useShell} from '../../layout/shell'
import {Avatar, TeamFaces} from '../../ui/Avatar'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {useAgents} from '../agents/store'
import {openFiles, openMembers} from './popups'
import {useChat} from './store'

export function RoomHeader() {
  const {room, channels, favorite} = useChat()
  const sidePanel = useShell(state => state.sidePanel)
  const agent = useAgents(state => state.agents.findIndex(item => item.name === room))
  return <div className="heading row" id="head">
    {channels.includes(room) ? <Icon of={Hash}/> : <Avatar name={room} size={32}/>}
    <strong>{room}</strong>
    <Button icon={Star} className={favorite ? 'on' : ''} title="즐겨찾기" onClick={() => useChat.setState({favorite: !favorite})}/>
    {agent >= 0
      ? <Button icon={Settings} className="end" onClick={() => openAgent(agent)}>관리</Button>
      : <Button className="end" title="팀원" onClick={openMembers}><TeamFaces/> 4</Button>}
    <Button icon={FolderClosed} onClick={openFiles}>파일</Button>
    <Button icon={PanelRight} className={sidePanel ? 'on' : ''} title="에이전트 패널" onClick={toggleSidePanel}/>
  </div>
}
