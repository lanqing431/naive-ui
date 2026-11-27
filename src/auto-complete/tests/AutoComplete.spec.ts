import type { AutoCompleteProps } from '../index'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { NInternalSelectMenu } from '../../_internal'
import { NAutoComplete } from '../index'

describe('n-auto-complete', () => {
  it.each([
    ['ArrowDown', 'second'],
    ['ArrowUp', 'third']
  ])('should reserve %s for an open option menu', async (key, pendingLabel) => {
    const wrapper = mount(NAutoComplete, {
      props: {
        defaultValue: 'query',
        options: ['first', 'second', 'third']
      }
    })
    try {
      const input = wrapper.find('input')
      await input.trigger('focus')
      const menu = wrapper.getComponent(NInternalSelectMenu)
      expect(menu.vm.getPendingTmNode()?.rawNode.label).toBe('first')
      const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true
      })
      input.element.dispatchEvent(event)
      await nextTick()
      expect(menu.vm.getPendingTmNode()?.rawNode.label).toBe(pendingLabel)
      expect(event.defaultPrevented).toBe(true)
      expect(input.element.value).toBe('query')
    }
    finally {
      wrapper.unmount()
    }
  })

  it.each(['ArrowDown', 'ArrowUp'])(
    'should keep the default %s behavior without an active menu',
    async (key) => {
      const wrapper = mount(NAutoComplete, {
        props: {
          defaultValue: 'query',
          options: ['first', 'second'],
          getShow: () => false
        }
      })
      try {
        const input = wrapper.find('input')
        await input.trigger('focus')
        const event = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true
        })
        input.element.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
      }
      finally {
        wrapper.unmount()
      }
    }
  )

  it.each(['ArrowDown', 'ArrowUp'])(
    'should not cancel %s during composition',
    async (key) => {
      const wrapper = mount(NAutoComplete, {
        props: {
          defaultValue: 'query',
          options: ['first', 'second']
        }
      })
      try {
        const input = wrapper.find('input')
        await input.trigger('focus')
        await input.trigger('compositionstart')
        const event = new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          cancelable: true
        })
        input.element.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
      }
      finally {
        wrapper.unmount()
      }
    }
  )

  it('should work with import on demand', () => {
    mount(NAutoComplete)
  })

  it('should work with `clearable` prop', async () => {
    const wrapper = mount(NAutoComplete)
    expect(wrapper.find('.n-base-clear').exists()).not.toBe(true)
    await wrapper.setProps({
      clearable: true
    })
    expect(wrapper.find('.n-base-clear').exists()).toBe(true)
    wrapper.unmount()
  })

  it('should work with `disabled` prop', async () => {
    const wrapper = mount(NAutoComplete)
    expect(wrapper.find('.n-input').classes()).not.toContain(
      'n-input--disabled'
    )
    await wrapper.setProps({
      disabled: true
    })
    expect(wrapper.find('.n-input').classes()).toContain('n-input--disabled')
    wrapper.unmount()
  })

  it('should work with `loading` prop', async () => {
    const options: AutoCompleteProps['options'] = [
      '@gmail.com',
      '@163.com',
      '@qq.com'
    ].map((suffix) => {
      const prefix = 'test'
      return {
        label: prefix + suffix,
        value: prefix + suffix
      }
    })
    const wrapper = mount(NAutoComplete, {
      props: {
        options
      }
    })
    expect(wrapper.find('.n-base-loading__container').exists()).toBe(false)
    await wrapper.setProps({ loading: true })
    expect(wrapper.find('.n-base-loading__container').exists()).toBe(true)
    wrapper.unmount()
  })

  it('should work with `placeholder` prop', async () => {
    const wrapper = mount(NAutoComplete)
    expect(wrapper.find('input').attributes('placeholder')).toBe('Please Input')
    await wrapper.setProps({
      placeholder: 'test-placeholder'
    })
    expect(wrapper.find('input').attributes('placeholder')).toBe(
      'test-placeholder'
    )
    wrapper.unmount()
  })

  it('should work with `size` prop', async () => {
    ;(['small', 'medium', 'large'] as const).forEach((size) => {
      const wrapper = mount(NAutoComplete, { props: { size } })
      expect(wrapper.find('.n-input').attributes('style')).toMatchSnapshot()
      wrapper.unmount()
    })
  })

  it('should work with `getShow` prop', async () => {
    const options: AutoCompleteProps['options'] = [
      '@gmail.com',
      '@163.com',
      '@qq.com'
    ].map((suffix) => {
      const prefix = 'test'
      return {
        label: prefix + suffix,
        value: prefix + suffix
      }
    })
    const wrapper = mount(NAutoComplete)
    await wrapper.setProps({
      getShow: (value: string | null) => {
        if (value === 'a') {
          return true
        }
        return false
      },
      options
    })
    expect(document.querySelector('.n-auto-complete-menu')).toEqual(null)
    wrapper.find('input').setValue('a')
    await wrapper.find('input').trigger('focus')
    expect(document.querySelector('.n-auto-complete-menu')).not.toEqual(null)
    wrapper.unmount()
  })

  it('should work with `append` prop and `getShow` prop', async () => {
    const options: AutoCompleteProps['options'] = [
      'gmail.com',
      '163.com',
      'qq.com'
    ].map((suffix) => {
      return {
        label: suffix,
        value: suffix
      }
    })
    const wrapper = mount(NAutoComplete)
    await wrapper.setProps({
      getShow: (value: string | null) => {
        return !!value?.endsWith('@')
      },
      options
    })
    expect(document.querySelector('.n-auto-complete-menu')).toEqual(null)
    wrapper.find('input').setValue('@')
    await wrapper.find('input').trigger('focus')
    expect(document.querySelector('.n-auto-complete-menu')).not.toEqual(null)
    wrapper.unmount()
  })

  it('should work with `input-props` prop', async () => {
    const wrapper = mount(NAutoComplete, {
      props: {
        inputProps: {
          id: 'input',
          max: '10'
        }
      }
    })
    expect(wrapper.find('input').attributes('max')).toEqual('10')
    wrapper.unmount()
  })

  it('should work with `on-blur` prop', async () => {
    const onBlur = vi.fn()
    const wrapper = mount(NAutoComplete, {
      props: { onBlur }
    })
    await wrapper.find('input').trigger('focus')
    await wrapper.find('input').trigger('blur')
    expect(onBlur).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('should work with `on-focus` prop', async () => {
    const onFocus = vi.fn()
    const wrapper = mount(NAutoComplete, {
      props: { onFocus }
    })
    await wrapper.find('input').trigger('focus')
    await wrapper.find('input').trigger('blur')
    expect(onFocus).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('should work with `status` prop', async () => {
    ;(['success', 'warning', 'error'] as const).forEach((status) => {
      const wrapper = mount(NAutoComplete, { props: { status } })
      expect(wrapper.find('.n-input').classes()).toContain(
        `n-input--${status}-status`
      )
      wrapper.unmount()
    })
  })

  it('should work with `placement` prop', async () => {
    ;(
      [
        'top-start',
        'top',
        'top-end',
        'right-start',
        'right',
        'right-end',
        'bottom-start',
        'bottom',
        'bottom-end',
        'left-start',
        'left',
        'left-end'
      ] as const
    ).forEach(async (placement) => {
      const wrapper = mount(NAutoComplete, { props: { placement } })
      await vi.waitFor(() => {
        expect(
          document
            .querySelector('.v-binder-follower-content')
            ?.getAttribute('v-placement')
        ).toBe(placement)
      })
      wrapper.unmount()
    })
  })
})
