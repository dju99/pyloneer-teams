import {useId} from 'react'

/** 기본 에이전트 '루미'의 그림 */
export function Robot() {
  const id = useId(), r = id + 'r', g = id + 'g'
  return <svg viewBox="0 0 150 135">
    <defs>
      <radialGradient id={r} cx=".35" cy=".15" r=".86">
        <stop stopColor="#fff"/>
        <stop offset=".55" stopColor="#E2F3F3"/>
        <stop offset=".86" stopColor="#99E1DD"/>
        <stop offset="1" stopColor="#1EBFC2"/>
      </radialGradient>
      <linearGradient id={g} x2=".25" y2="1">
        <stop stopColor="#99E1DD"/>
        <stop offset="1" stopColor="#087D81"/>
      </linearGradient>
    </defs>
    <ellipse cx="79" cy="119" rx="32" ry="5" fill="#10464A" opacity=".22"/>
    <g transform="rotate(10 77 71)">
      <rect x="56" y="78" width="45" height="35" rx="20" fill={`url(#${r})`}/>
      <ellipse cx="45" cy="94" rx="8" ry="14" fill={`url(#${r})`} transform="rotate(25 45 94)"/>
      <ellipse cx="111" cy="88" rx="8" ry="15" transform="rotate(38 111 88)" fill={`url(#${r})`}/>
      <path d="M80 34V17" stroke="#087D81" strokeWidth="4"/>
      <circle cx="80" cy="17" r="7" fill={`url(#${g})`}/>
      <rect x="24" y="49" width="108" height="27" rx="13" fill={`url(#${g})`}/>
      <rect x="32" y="28" width="91" height="63" rx="30" fill={`url(#${r})`}/>
      <rect x="40" y="42" width="68" height="37" rx="18" fill="#10464A"/>
      <rect x="54" y="53" width="8" height="14" rx="4" fill="#99E1DD"/>
      <rect x="85" y="53" width="8" height="14" rx="4" fill="#99E1DD"/>
      <path d="M68 64q5 6 10 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
    </g>
    <path fill="#1EBFC2" d="M20 17q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10"/>
    <path fill="white" d="M129 75q0 13 13 13-13 0-13 13 0-13-13-13 13 0 13-13M119 11q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7"/>
  </svg>
}
