import {readFileSync} from 'node:fs'
import react from '@vitejs/plugin-react'
import {defineConfig, type Plugin} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'

// 그림과 글꼴의 라이선스 고지를 완성된 HTML 끝에 넣는다.
const notices: Plugin = {
  name: 'third-party-notices',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: html => html + '\n<!-- ' + readFileSync(new URL('THIRD_PARTY_NOTICES.txt', import.meta.url), 'utf8') + ' -->\n'
  }
}

// PC 앱이 실행 파일에 넣을 수 있도록 HTML 파일 하나로 만든다.
export default defineConfig({
  plugins: [react(), viteSingleFile(), notices],
  build: {assetsInlineLimit: Number.MAX_SAFE_INTEGER, chunkSizeWarningLimit: 5000},
  // 5190은 SDEV Studio, 5173은 IdeaBoard가 쓴다.
  server: {host: '127.0.0.1', port: 5200, strictPort: true}
})
