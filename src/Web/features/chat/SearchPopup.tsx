import {Search} from 'lucide-react'
import {useState} from 'react'
import {openRoom} from '../../layout/navigate'
import {demoChannel, demoSearchText} from '../../mocks/chat'
import {me, people} from '../../mocks/people'
import {Button} from '../../ui/Button'
import {openModal} from '../../ui/Modal'
import {useAgents} from '../agents/store'
import {useChat} from './store'

export const openSearch = () => openModal('메시지 및 파일 검색', <SearchPopup/>, '#q')

function SearchPopup() {
  const [query, setQuery] = useState('')
  const {channels, messages} = useChat()
  const agents = useAgents(state => state.agents)
  const rooms = [...channels, ...people.filter(person => person !== me).map(person => person.name), ...agents.map(agent => agent.name)]
  const found = rooms.filter(room => {
    const history = (messages[room] ?? []).map(message => [message.author, message.time, message.text].join(' '))
    return [room === demoChannel ? demoSearchText : room, ...history].join(' ').toLowerCase().includes(query.toLowerCase())
  })
  return <>
    <input id="q" placeholder="검색어 입력" value={query} onChange={event => setQuery(event.target.value)}/>
    <div id="res">
      {found.map(room => <Button key={room} icon={Search} className="item" onClick={() => openRoom(room)}>{room} · 대화 보기</Button>)}
      {!found.length && '검색 결과가 없습니다.'}
    </div>
  </>
}
