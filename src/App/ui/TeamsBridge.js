addEventListener('DOMContentLoaded', () => {
  let nextId = 0
  const pending = new Map()

  chrome.webview.addEventListener('message', ({data}) => {
    const request = pending.get(data?.id)
    if (!request || typeof data.text !== 'string') return
    clearTimeout(request.timeout)
    pending.delete(data.id)
    const card = data.showSchedule ? B('calendar', '일정 카드 보기', 'go(channels[1]);bottom()', 'btn') : ''
    const prefix = request.target > 0 ? profiles[request.target].role + ' ' : ''
    request.history.push(msg(request.target + 4, '방금', '<p>' + esc(prefix + data.text) + '</p>' + card))
    if (room === request.room) {
      chat()
      bottom()
    }
  })

  send = () => {
    const entry = $('entry')
    const message = entry.value.trim()
    if (!message) return

    const history = historyMap[room] ??= []
    history.push(msg(0, '방금', '<p>' + esc(message).replaceAll('\n', '<br>') + '</p>'))
    const target = names.indexOf(room) >= 4
      ? names.indexOf(room) - 4
      : profiles.findIndex(profile => message.split(/\s+/).includes('@' + profile.name))

    if (target >= 0 && profiles[target].paused) {
      notice('에이전트가 일시정지 상태입니다.')
    } else if (target >= 0) {
      const id = ++nextId
      const timeout = setTimeout(() => {
        pending.delete(id)
        notice('에이전트 응답을 받지 못했어요.')
      }, 10000)
      pending.set(id, {room, history, target, timeout})
      chrome.webview.postMessage({command: 'conversation.reply', id, message, personal: target > 0})
    }

    entry.value = ''
    chat()
    bottom()
  }
})

