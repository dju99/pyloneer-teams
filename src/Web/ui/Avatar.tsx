import {agentColors, agentIcons} from '../features/agents/look'
import {useAgents} from '../features/agents/store'
import {people} from '../mocks/people'
import lumi from '../assets/avatar-lumi.svg'

type Props = {name: string; size?: number; status?: boolean}

/** 사람과 에이전트의 프로필 사진. status를 켜면 접속 상태 점을 함께 보여준다. */
export function Avatar({name, size = 26, status = false}: Props) {
  const person = people.find(item => item.name === name)
  const agent = useAgents(state => state.agents.find(item => item.name === name))
  const Glyph = agent?.icon === undefined ? undefined : agentIcons[agent.icon]
  return <span className="pic" style={{width: size, height: size}}>
    {Glyph
      ? <svg className="agentAvatar" viewBox="0 0 40 40" role="img" aria-label={name}>
          <rect width="40" height="40" fill={agentColors[agent!.icon!]}/>
          <Glyph x="8" y="8" color="white"/>
        </svg>
      : <img src={person?.photo ?? lumi} alt={name}/>}
    {status && person && <i className="dot" style={{background: person.statusColor}}/>}
  </span>
}

/** 팀원 전체의 겹친 프로필 사진 */
export const TeamFaces = () => <span className="faces">{people.map(person => <Avatar key={person.name} name={person.name}/>)}</span>
