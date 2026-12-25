import {create} from 'zustand'

export type View = 'chat' | 'calendar' | 'agents'

/** 화면 틀의 상태: 지금 보는 화면과 오른쪽 패널. 화면을 옮길 때는 layout/navigate의 함수를 쓴다. */
export const useShell = create<{view: View; sidePanel: boolean}>(() => ({view: 'chat', sidePanel: true}))

export const toggleSidePanel = () => useShell.setState(state => ({sidePanel: !state.sidePanel}))
