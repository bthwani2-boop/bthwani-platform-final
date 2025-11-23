import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useState } from 'react';

const meta: Meta<typeof Modal> = {
  title: 'UI/Modal',
  component: Modal,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg', 'xl'],
    },
    showCloseButton: {
      control: 'boolean',
    },
    closeOnBackdropPress: {
      control: 'boolean',
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const ModalWithState = (args: any) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Modal</Button>
      <Modal
        {...args}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};

export const Default: Story = {
  render: (args) => <ModalWithState {...args} />,
  args: {
    title: 'Modal Title',
    size: 'md',
    children: (
      <div>
        <p className="text-text-secondary mb-4">
          This is the content of the modal. You can put any content here.
        </p>
        <p className="text-text-secondary">
          The modal will close when you click the close button or press Escape.
        </p>
      </div>
    ),
  },
};

export const Small: Story = {
  render: (args) => <ModalWithState {...args} />,
  args: {
    title: 'Small Modal',
    size: 'sm',
    children: (
      <p className="text-text-secondary">
        This is a small modal with limited width.
      </p>
    ),
  },
};

export const Large: Story = {
  render: (args) => <ModalWithState {...args} />,
  args: {
    title: 'Large Modal',
    size: 'lg',
    children: (
      <div>
        <p className="text-text-secondary mb-4">
          This is a large modal that can accommodate more content.
        </p>
        <p className="text-text-secondary mb-4">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </p>
        <p className="text-text-secondary">
          Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </p>
      </div>
    ),
  },
};

export const WithFooter: Story = {
  render: (args) => <ModalWithState {...args} />,
  args: {
    title: 'Modal with Footer',
    size: 'md',
    children: (
      <p className="text-text-secondary">
        This modal has a footer with action buttons.
      </p>
    ),
    footer: (
      <div className="flex justify-end gap-3">
        <Button variant="ghost">Cancel</Button>
        <Button variant="primary">Confirm</Button>
      </div>
    ),
  },
};

export const WithoutTitle: Story = {
  render: (args) => <ModalWithState {...args} />,
  args: {
    title: undefined,
    children: (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-text-primary mb-4">Welcome!</h2>
        <p className="text-text-secondary mb-6">
          This modal doesn't have a title in the header, but has custom content.
        </p>
        <Button variant="primary" className="mx-auto">Get Started</Button>
      </div>
    ),
  },
};
