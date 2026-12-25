import type {FormEvent} from 'react'
import {Button} from '../../ui/Button'
import {closeModal, openModal} from '../../ui/Modal'
import {notify} from '../../ui/Toast'
import {type Agent, updateAgent, useAgents} from './store'

/** 관리 화면에서 보고 있는 에이전트의 역할과 행동 지침을 수정한다. */
export function openProfileEditor() {
  const {agents, active} = useAgents.getState()
  openModal(agents[active].name + ' 프로필 및 행동 지침', <ProfileEditor agent={agents[active]} index={active}/>)
}

function ProfileEditor({agent, index}: {agent: Agent; index: number}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const role = String(data.get('role')).trim()
    if (!role) return document.getElementById('agentRole')!.focus()
    updateAgent(index, {role, instructions: String(data.get('instructions')).trim()})
    closeModal()
    notify('설정을 저장했어요.')
  }
  return <form onSubmit={submit}>
    <label>역할<input id="agentRole" name="role" required maxLength={28} defaultValue={agent.role}/></label>
    <label>행동 지침<textarea id="instructions" name="instructions" maxLength={350} rows={6} defaultValue={agent.instructions}/></label>
    <div className="row"><Button type="button" className="btn" onClick={closeModal}>취소</Button><Button className="primary end">저장</Button></div>
  </form>
}
