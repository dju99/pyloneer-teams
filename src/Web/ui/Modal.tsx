import {X} from 'lucide-react'
import {Fragment, type ReactNode} from 'react'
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
  return <dialog id="modal">
    {id > 0 && <Fragment key={id}>
      <h3 className="row">{title}<Button icon={X} className="end" title="닫기" onClick={closeModal}/></h3>
      {body}
    </Fragment>}
  </dialog>
}
