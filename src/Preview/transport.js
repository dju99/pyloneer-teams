// Scoped adapter for TeamsBridge.js. Keep the browser's global chrome object intact.
const events = new EventTarget()
const chrome = { webview: {
  addEventListener: events.addEventListener.bind(events),
  async postMessage(message) {
    try {
      const response = await fetch('/reply', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(message), signal: AbortSignal.timeout(9000)
      })
      if (!response.ok) throw new Error(response.status)
      events.dispatchEvent(new MessageEvent('message', {data: await response.json()}))
    } catch (error) {
      console.error(error) // TeamsBridge displays its timeout notice.
    }
  }
}}
