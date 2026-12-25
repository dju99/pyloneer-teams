// 화면 개발 서버를 켜고 PC 앱 창을 연다. 앱 창을 닫으면 함께 종료된다.
import {spawn} from 'node:child_process'
import {createServer} from 'vite'

const server = await createServer({root: import.meta.dirname})
await server.listen()
const url = server.resolvedUrls.local[0]
console.log('화면 주소: ' + url + '\nPC 앱을 여는 중입니다...')

const app = spawn('dotnet', ['run', '--project', '../App/PyloneerTeams.csproj', '--', '--dev', url], {cwd: import.meta.dirname, stdio: 'inherit'})
app.on('error', error => {
  console.error('.NET 10 SDK를 확인해 주세요. ' + error.message)
  process.exit(1)
})
app.on('exit', async code => {
  await server.close()
  process.exit(code ?? 0)
})
