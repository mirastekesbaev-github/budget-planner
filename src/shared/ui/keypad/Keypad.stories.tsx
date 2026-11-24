import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Keypad } from './Keypad'

const meta = {
  title: 'shared/Keypad',
  component: Keypad,
  args: { onKey: fn() },
} satisfies Meta<typeof Keypad>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
