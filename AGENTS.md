# PYLONEER Teams 작업 규칙

사내용 Windows 메신저. 각 팀원이 개인 AI 에이전트를 가진다. 자세한 구조와 실행 방법은 `docs/개발안내.md`, 기능 후보는 `docs/`의 요구사항 정의서를 본다. 정의서의 항목은 모두 검토 전 아이디어이므로, 확정된 요구사항처럼 구현하지 않는다.

## 어디에 만드나

- 화면은 `src/Web/features/<기능>`에 둔다. 한 기능의 화면, 상태(`store.ts`), 스타일은 같은 폴더에 있다.
- 버튼, 팝업, 아이콘, 프로필 사진은 `src/Web/ui`의 것을 쓴다. 두 기능 이상이 함께 쓰는 기본 부품만 `ui`에 추가한다.
- 화면 이동은 `layout/navigate.ts`의 함수로 한다.
- 색은 `styles/tokens.css`의 변수를 쓴다. 같은 색을 화면에 직접 적지 않는다.
- 예시 데이터는 `mocks`에만 둔다. 서버가 연결되면 이 폴더를 걷어낸다.
- `src/App`은 Windows 창, 설치, 앱과 화면의 연결만 맡는다.

## 지킬 것

- 권한 확인, AI 호출, API 키는 화면에 두지 않는다. 서버가 맡는다.
- `localStorage`의 `pyloneer.personal.v1` 형식을 바꾸면 이미 설치된 앱의 에이전트가 사라진다. 바꿀 때는 옛 형식도 읽게 한다.
- `WindowFrame.js`가 `#top`, `.brand`, `#modal`을 찾는다. 이름을 바꾸면 함께 고친다.
- 화면을 새로 만들 때는 정상, 비어 있음, 불러오는 중, 오류, 권한 없음 상태를 모두 다룬다.
- 저장소가 공개되어 있다. 키, 고객 자료, 실제 대화는 커밋하지 않는다.

## 끝내기 전에

```powershell
npm run build --prefix src/Web
npm test --prefix src/Web
dotnet run --project tests/AgentRuntime.Tests.csproj
```

작업 하나에 기능 하나만 다루고, 요청받지 않은 화면은 바꾸지 않는다.
