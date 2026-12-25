import {Bot, ShieldCheck} from 'lucide-react'
import {type FormEvent, useState} from 'react'
import {openAgent} from '../../layout/navigate'
import {Button} from '../../ui/Button'
import {Icon} from '../../ui/Icon'
import {closeModal, openModal} from '../../ui/Modal'
import {notify} from '../../ui/Toast'
import {agentColors, agentIconNames, agentIcons} from './look'
import {addAgent, isValidAgentName, useAgents} from './store'

export const openCreateAgent = () =>
  openModal(<><span className="cal"><Icon of={Bot}/></span>개인 에이전트 만들기</>, <CreateAgent/>, '#nickname')

function CreateAgent() {
  const [icon, setIcon] = useState(0)
  const [error, setError] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (name: string) => String(data.get(name)).trim()
    const name = value('name'), role = value('role')
    if (!role) return setError('역할을 입력하세요.')
    if (!isValidAgentName(name)) return setError('사용 중이거나 형식에 맞지 않는 이름입니다.')
    const saved = addAgent({name, role, instructions: value('instructions'), icon})
    openAgent(useAgents.getState().agents.length - 1)
    notify(saved ? '개인 에이전트를 만들었어요.' : '현재 탭에서만 사용할 수 있어요.')
  }

  return <form id="creator" onSubmit={submit}>
    <label>프로필 아이콘</label>
    <div className="row" id="picker">
      {agentIcons.map((glyph, index) => <Button key={index} type="button" icon={glyph} className={index === icon ? 'chosen' : ''}
        title={agentIconNames[index]} style={{background: agentColors[index]}} onClick={() => setIcon(index)}/>)}
    </div>
    <label>이름 <small>한글, 영문, 숫자, - 또는 _ · 최대 12자</small><input id="nickname" name="name" maxLength={12} required placeholder="예) 모아" autoComplete="off"/></label>
    <label>역할<input name="role" maxLength={28} required placeholder="예) 회의록 요약과 할 일 정리"/></label>
    <label>행동 지침 <small>선택</small><textarea id="instructions" name="instructions" maxLength={350} rows={3} placeholder="회의 내용을 결정 사항과 담당자별 할 일로 나눠 정리해 주세요."/></label>
    <div className="hint"><Icon of={ShieldCheck}/><span>모든 실행 권한은 ‘실행 금지’로 시작합니다.<br/>만든 후 필요한 권한을 설정하세요.</span></div>
    <p id="agentError" role="alert">{error}</p>
    <div className="row"><Button type="button" className="btn end" onClick={closeModal}>취소</Button><Button className="primary">만들기</Button></div>
  </form>
}
