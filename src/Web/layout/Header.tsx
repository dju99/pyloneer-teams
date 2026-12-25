import {Bell, ChevronDown, PanelsTopLeft, Search} from 'lucide-react'
import {openSearch} from '../features/chat/SearchPopup'
import {openMembers} from '../features/chat/popups'
import {openInbox} from '../features/inbox/InboxPopup'
import {Button} from '../ui/Button'
import {Icon} from '../ui/Icon'

/** PC 앱에서는 이 헤더가 창의 제목줄 역할도 한다 (App/ui/WindowFrame.js). */
export const Header = () => <header id="top">
  <Button icon={Search} className="search" onClick={openSearch}>메시지, 파일 검색 <kbd className="end">Ctrl K</kbd></Button>
  <Button icon={Bell} className="end" title="알림" onClick={openInbox}/>
  <span style={{borderLeft: '1px solid var(--line)', height: 20}}/>
  <Button icon={PanelsTopLeft} onClick={openMembers}>PYLONEER <Icon of={ChevronDown}/></Button>
</header>
