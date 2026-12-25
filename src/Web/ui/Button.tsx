import type {LucideIcon} from 'lucide-react'
import type {ButtonHTMLAttributes} from 'react'
import {Icon} from './Icon'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {icon?: LucideIcon}

/** 앱의 모든 버튼. className: 'primary'(강조), 'btn'(테두리), 'item'(팝업 목록), 'end'(오른쪽 정렬), 'wide'(전체 폭) */
export function Button({icon, children, ...rest}: Props) {
  return <button {...rest}>{icon && <Icon of={icon}/>}{children}</button>
}
