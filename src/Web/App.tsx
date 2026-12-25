import {useEffect} from 'react'
import {AgentsScreen} from './features/agents/AgentsScreen'
import {CalendarScreen} from './features/calendar/CalendarScreen'
import {ChatScreen} from './features/chat/ChatScreen'
import {openSearch} from './features/chat/SearchPopup'
import {Header} from './layout/Header'
import {Sidebar} from './layout/Sidebar'
import {useShell} from './layout/shell'
import {Modal} from './ui/Modal'
import {Toast} from './ui/Toast'

export function App() {
  const view = useShell(state => state.view)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === 'k') {
        event.preventDefault()
        openSearch()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return <>
    <Sidebar/>
    <main>
      <Header/>
      {view === 'chat' && <ChatScreen/>}
      {view === 'calendar' && <CalendarScreen/>}
      {view === 'agents' && <AgentsScreen/>}
    </main>
    <Modal/>
    <Toast/>
  </>
}
