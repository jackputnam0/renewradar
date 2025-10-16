import type { Meta, StoryObj } from '@storybook/react';
import { Card } from '@renewradar/ui';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  args: {
    title: 'Demo Card',
    children: 'Card body',
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {};
