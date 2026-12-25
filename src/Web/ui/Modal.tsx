import {X} from 'lucide-react'
import {Fragment, type PointerEvent, type ReactNode, useRef} from 'react'
import {flushSync} from 'react-dom'
import {create} from 'zustand'
import {Button} from './Button'

const useModal = create<{id: number; title: ReactNode; body: ReactNode}>(() => ({id: 0, title: null, body: null}))
const dialog = () => document.getElementById('modal') as HTMLDialogElement

/** 팝업을 연다. focus에 선택자를 주면 열린 뒤 그 입력칸으로 커서를 옮긴다. */
export function openModal(title: ReactNode, body: ReactNode, focus?: string) {
  flushSync(() => useModal.setState(state => ({id: state.id + 1, title, body})))
  if (!dialog().open) dialog().showModal()
  if (focus) dialog().querySelector<HTMLElement>(focus)?.focus()
}

export const closeModal = () => dialog().close()

/** 앱 전체에 하나만 둔다. */
export function Modal() {
  const {id, title, body} = useModal()
  const pressedOutside = useRef(false)
  // 바깥의 어두운 곳을 누르면 닫는다. 안에서 끌기 시작해 밖에서 놓은 경우는 닫지 않는다.
  const isOutside = (event: PointerEvent<HTMLDialogElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    return event.target === event.currentTarget &&
      (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
  }
  return <dialog id="modal"
    onPointerDown={event => { pressedOutside.current = isOutside(event) }}
    onPointerUp={event => { if (pressedOutside.current && isOutside(event)) closeModal() }}>
    {id > 0 && <Fragment key={id}>
      <h3 className="row">{title}<Button icon={X} className="end" title="닫기" onClick={closeModal}/></h3>
      {body}
    </Fragment>}
  </dialog>
}
