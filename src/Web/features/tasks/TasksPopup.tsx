import {Circle, CircleCheck} from 'lucide-react'
import {create} from 'zustand'
import {Button} from '../../ui/Button'
import {openModal} from '../../ui/Modal'

const useTasks = create(() => ({done: false}))

export const openTasks = () => openModal('내 업무', <Tasks/>)

function Tasks() {
  const done = useTasks(state => state.done)
  return <>
    <Button icon={done ? CircleCheck : Circle} className="item" onClick={() => useTasks.setState({done: !done})}>온보딩 시안 정리　·　12월 29일</Button>
    <p>{done ? '완료' : '진행 중'} · 김지우</p>
  </>
}
