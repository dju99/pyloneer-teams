import {flushSync} from 'react-dom'
import {createRoot} from 'react-dom/client'
import './styles/index.css'
import {App} from './App'

// PC 앱의 창 버튼(WindowFrame.js)이 헤더와 팝업을 찾을 수 있도록 첫 화면을 바로 그린다.
flushSync(() => createRoot(document.getElementById('root')!).render(<App/>))
