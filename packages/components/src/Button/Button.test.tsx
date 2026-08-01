import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';
import styles from './Button.module.css';

describe('Button', () => {
  it('renders a <button> element by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('applies the primary variant and medium size by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass(styles['button--primary']!);
    expect(button).toHaveClass(styles['button--md']!);
  });

  it('renders its label content', () => {
    render(<Button>Save changes</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Save changes');
  });

  it('applies the declared variant and size modifiers', () => {
    render(
      <Button variant="secondary" size="lg">
        Export
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveClass(styles['button--secondary']!);
    expect(button).toHaveClass(styles['button--lg']!);
    expect(button).not.toHaveClass(styles['button--primary']!);
  });

  it('applies a custom className alongside the BEM classes', () => {
    render(<Button className="custom-class">Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  it('defaults the native type to "button" and honors an explicit type', () => {
    const { rerender } = render(<Button>Save</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');

    rerender(
      <Button type="submit">
        Save
      </Button>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('disables a native button and blocks its click handler', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass(styles['button--disabled']!);

    button.click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders an <a> element when href is set', () => {
    render(
      <Button href="/save">
        Save
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/save');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('applies link semantics when disabled: aria-disabled, no clicks, no navigation', () => {
    const onClick = vi.fn();
    render(
      <Button href="/save" disabled onClick={onClick}>
        Save
      </Button>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveClass(styles['button--disabled']!);

    link.click();
    expect(onClick).not.toHaveBeenCalled();
  });
});
