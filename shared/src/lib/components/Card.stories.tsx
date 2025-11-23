import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'UI/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['default', 'elevated', 'outlined', 'filled'],
    },
    padding: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    variant: 'default',
    padding: 'md',
    children: (
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Card Title</h3>
        <p className="text-text-secondary">
          This is a default card with some content. It has a subtle shadow and clean styling.
        </p>
      </div>
    ),
  },
};

export const Elevated: Story = {
  args: {
    variant: 'elevated',
    padding: 'md',
    children: (
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Elevated Card</h3>
        <p className="text-text-secondary">
          This card has a more prominent shadow, giving it a lifted appearance.
        </p>
      </div>
    ),
  },
};

export const Outlined: Story = {
  args: {
    variant: 'outlined',
    padding: 'md',
    children: (
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Outlined Card</h3>
        <p className="text-text-secondary">
          This card has a border instead of a shadow, creating a clean outlined look.
        </p>
      </div>
    ),
  },
};

export const Filled: Story = {
  args: {
    variant: 'filled',
    padding: 'md',
    children: (
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Filled Card</h3>
        <p className="text-text-secondary">
          This card has a subtle background color, making it stand out from the page.
        </p>
      </div>
    ),
  },
};

export const Clickable: Story = {
  args: {
    variant: 'default',
    padding: 'md',
    onClick: () => alert('Card clicked!'),
    children: (
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Clickable Card</h3>
        <p className="text-text-secondary">
          This card is clickable. Hover over it to see the interaction effects.
        </p>
      </div>
    ),
  },
};
