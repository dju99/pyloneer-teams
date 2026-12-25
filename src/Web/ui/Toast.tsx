import {create} from 'zustand'

const useToast = create(() => ({text: '', visible: false}))
let timer: ReturnType<typeof setTimeout> | undefined

/** 화면 아래에 잠깐 나타나는 안내 문구 */
export function notify(text: string) {
  clearTimeout(timer)
  useToast.setState({text, visible: true})
  timer = setTimeout(() => useToast.setState({visible: false}), 2300)
}

export function Toast() {
  const {text, visible} = useToast()
  return <div id="toast" hidden={!visible}>{text}</div>
}
