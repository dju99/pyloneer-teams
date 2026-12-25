// 앱 헤더를 Windows 제목줄로 쓴다. PC 앱에서만 주입되며 브라우저 미리보기에는 적용되지 않는다.
addEventListener('DOMContentLoaded', () => {
  const style = document.createElement('style')
  style.textContent = `
    #top, .brand { app-region: drag; user-select: none }
    #top button { app-region: no-drag }
    /* 팝업이 열려 있으면 헤더를 눌러도 팝업이 닫히도록 창 끌기를 끈다. */
    :root:has(#modal[open]) :is(#top, .brand) { app-region: no-drag }
    #top { padding-right: 150px }
    #windowButtons { position: fixed; top: 0; right: 0; z-index: 10; height: 63px; display: flex; background: #fff; app-region: no-drag }
    dialog #windowButtons { background: none }
    #windowButtons button { width: 46px; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: #676D73 }
    #windowButtons button:hover { background: #F1F3F5 }
    #windowButtons button:last-child:hover { background: #C42B1C; color: #fff }
    #windowButtons svg { width: 10px; height: 10px; fill: none; stroke: currentColor }
    @media (max-height: 840px) { #windowButtons { height: 53px } }`
  document.head.append(style)

  const icons = {
    minimize: '<path d="M0 5.5h10"/>',
    maximize: '<path d="M.5.5h9v9h-9z"/>',
    restore: '<path d="M.5 2.5h7v7h-7zM2.5 2.5v-2h7v7h-2"/>',
    close: '<path d="m.5.5 9 9m0-9-9 9"/>'
  }
  const bar = document.createElement('div')
  bar.id = 'windowButtons'
  const button = (command, label) => {
    const element = document.createElement('button')
    element.type = 'button'
    element.tabIndex = -1
    element.onclick = () => chrome.webview.postMessage({command: 'window.' + command})
    element.draw = (icon, text) => {
      element.innerHTML = `<svg viewBox="0 0 10 10">${icons[icon]}</svg>`
      element.title = text
      element.setAttribute('aria-label', text)
    }
    element.draw(command, label)
    bar.append(element)
    return element
  }
  button('minimize', '최소화')
  const maximize = button('maximize', '최대화')
  button('close', '닫기')

  chrome.webview.addEventListener('message', ({data}) => {
    if (typeof data?.maximized === 'boolean')
      maximize.draw(data.maximized ? 'restore' : 'maximize', data.maximized ? '이전 크기로 복원' : '최대화')
  })
  chrome.webview.postMessage({command: 'window.ready'})

  // 팝업이 열리면 바깥 요소는 클릭할 수 없으므로 창 버튼을 팝업 안으로 옮겨 둔다.
  const modal = document.getElementById('modal')
  const place = () => {
    const host = modal.open ? modal : document.body
    if (bar.parentNode === host) return
    host.append(bar)
    chrome.webview.postMessage({command: modal.open ? 'window.dim' : 'window.undim'})
  }
  new MutationObserver(place).observe(modal, {childList: true, attributes: true, attributeFilter: ['open']})
  place()
})
