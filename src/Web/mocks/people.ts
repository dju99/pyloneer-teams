import doyun from '../assets/avatar-doyun.svg'
import jiwoo from '../assets/avatar-jiwoo.svg'
import minjun from '../assets/avatar-minjun.svg'
import seoyeon from '../assets/avatar-seoyeon.svg'

const online = '#1F8A4C', away = '#C98500', offline = '#676D73'

export const people = [
  {name: '김지우', photo: jiwoo, job: '나', statusColor: online, greeting: ''},
  {name: '이도윤', photo: doyun, job: '프로덕트 매니저', statusColor: online, greeting: '내일 리뷰 자료 확인했어요!'},
  {name: '박서연', photo: seoyeon, job: '디자이너', statusColor: away, greeting: '디자인 시스템 문서 업데이트했어요.'},
  {name: '최민준', photo: minjun, job: '개발자', statusColor: offline, greeting: '내일 오후에 뵐게요!'}
]
export const me = people[0]
