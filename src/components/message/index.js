import { createVNode, render } from 'vue'
import MessageStack from './MessageStack.vue'

let stack = null

function getStack() {
  if (!stack && typeof document !== 'undefined') {
    const container = document.createElement('div')
    container.className = 'nd-message-container'
    document.body.appendChild(container)
    const vnode = createVNode(MessageStack)
    render(vnode, container)
    stack = vnode.component.exposed
  }
  return stack
}

function message(options) {
  const api = getStack()
  if (!api) return
  return api.add(options)
}

for (const type of ['info', 'success', 'warning', 'error']) {
  message[type] = (text, options) => {
    if (typeof options === 'number') {
      return message({ type, message: text, duration: options })
    }
    return message({ ...(options || {}), type, message: text })
  }
}

message.closeAll = () => {
  getStack()?.closeAll()
}

export { message }
export default message
