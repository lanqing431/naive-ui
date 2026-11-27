import { page, userEvent } from 'vitest/browser'
import { createApp, h, nextTick } from 'vue'
import { NAutoComplete } from '../index'

describe('n-auto-complete keyboard navigation (browser)', () => {
  it.each([
    { name: 'empty down', options: [], key: 'ArrowDown', expectedCaret: 5 },
    { name: 'empty up', options: [], key: 'ArrowUp', expectedCaret: 0 },
    {
      name: 'disabled down',
      options: [{ label: 'first', value: 'first', disabled: true }],
      key: 'ArrowDown',
      expectedCaret: 5
    },
    {
      name: 'disabled up',
      options: [{ label: 'first', value: 'first', disabled: true }],
      key: 'ArrowUp',
      expectedCaret: 0
    }
  ])(
    'should preserve native navigation with $name options',
    async ({ options, key, expectedCaret }) => {
      const host = document.createElement('div')
      document.body.append(host)
      const app = createApp({
        render: () =>
          h(NAutoComplete, {
            defaultValue: 'query',
            showEmpty: true,
            options
          })
      })
      app.mount(host)
      try {
        await page.getByRole('textbox').click()
        expect(document.querySelector('.n-auto-complete-menu')).not.toBe(null)
        expect(document.querySelector('.n-base-select-option--pending')).toBe(
          null
        )
        const input = host.querySelector('input')!
        input.setSelectionRange(2, 2)
        await userEvent.keyboard(`{${key}}`)
        expect(input.selectionStart).toBe(expectedCaret)
        expect(input.selectionEnd).toBe(expectedCaret)
      }
      finally {
        app.unmount()
        host.remove()
      }
    }
  )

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
