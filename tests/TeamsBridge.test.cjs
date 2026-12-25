const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

const entry = {value: '안녕하세요 @루미'}
const profiles = [{name: '루미', paused: false}]
const historyMap = {}
const messages = []
const timers = new Set()
const notices = []
const context = vm.createContext({
  addEventListener: (_, callback) => callback(),
  chrome: {webview: {
    postMessage: message => messages.push(message),
    addEventListener: (_, callback) => { context.receive = callback }
  }},
  setTimeout: callback => { timers.add(callback); return callback },
  clearTimeout: callback => timers.delete(callback),
  $: () => entry,
  msg: (sender, time, text) => ({sender, text}),
  esc: text => text.replaceAll('<', '&lt;'),
  B: () => '[schedule]',
  notice: text => notices.push(text),
  chat: () => {},
  bottom: () => {},
  send: () => {},
  names: ['sender', 'member1', 'member2', 'member3', '루미'],
  channels: ['general', 'review'],
  room: 'general',
  profiles,
  historyMap
})

vm.runInContext(fs.readFileSync(require.resolve('../src/App/ui/TeamsBridge.js'), 'utf8'), context)
context.send()
assert.equal(messages.length, 1)
assert.equal(messages[0].command, 'conversation.reply')
assert.equal(messages[0].personal, false)
context.room = 'review'
context.receive({data: {id: messages[0].id, text: '<reply>', showSchedule: true}})
assert.equal(historyMap.general[1].text, '<p>&lt;reply></p>[schedule]')
assert.equal(historyMap.review, undefined)
assert.equal(timers.size, 0)
profiles[0].paused = true
entry.value = '@루미'
context.send()
assert.equal(messages.length, 1)
assert.equal(notices.length, 1)
assert.equal(historyMap.review.length, 1)

entry.value = '일반 메시지'
context.send()
assert.equal(messages.length, 1)
assert.equal(historyMap.review.length, 2)
assert.equal(historyMap.review[1].text, '<p>일반 메시지</p>')
profiles[0].paused = false
context.room = '루미'
entry.value = '멘션 없는 직접 메시지'
context.send()
assert.equal(messages.length, 2)
assert.equal(messages[1].message, '멘션 없는 직접 메시지')
console.log('Teams bridge checks passed.')

