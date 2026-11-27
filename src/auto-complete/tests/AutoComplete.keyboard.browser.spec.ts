import { page, userEvent } from 'vitest/browser'
import { createApp, h, nextTick } from 'vue'
import { NAutoComplete } from '../index'

describe('n-auto-complete keyboard navigation (browser)', () => {
  it.each([
    ['ArrowDown', 'second'],
    ['ArrowUp', 'third']
  ])(
    'should keep the caret while %s changes the pending option',
    async (key, pendingLabel) => {
      const host = document.createElement('div')
      document.body.append(host)
      const app = createApp({
        render: () =>
          h(NAutoComplete, {
            defaultValue: 'query',
            options: ['first', 'second', 'third']
          })
      })
      app.mount(host)
      try {
        await page.getByRole('textbox').click()
        const input = host.querySelector('input')!
        input.setSelectionRange(2, 2)
        await userEvent.keyboard(`{${key}}`)
        await nextTick()
        expect(
          document.querySelector('.n-base-select-option--pending')?.textContent
        ).toBe(pendingLabel)
        expect(input.selectionStart).toBe(2)
        expect(input.selectionEnd).toBe(2)
      }
      finally {
        app.unmount()
        host.remove()
      }
    }
  )
})
