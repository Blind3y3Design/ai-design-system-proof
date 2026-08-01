import type { MouseEventHandler, ReactNode } from 'react';

import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

export interface ButtonProps {
  /** Visual prominence of the action. */
  variant?: ButtonVariant;
  /** Control density. */
  size?: ButtonSize;
  /** Prevents interaction and communicates unavailability. */
  disabled?: boolean;
  /** Renders the button as a link when set. */
  href?: string;
  /** Native button type, ignored when rendering a link. */
  type?: ButtonType;
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  /** Label of the button. */
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  href,
  type = 'button',
  className,
  onClick,
  children,
}: ButtonProps) {
  const classes = [
    styles.button,
    styles[`button--${variant}`],
    styles[`button--${size}`],
    ...(disabled ? [styles['button--disabled']] : []),
    ...(className ? [className] : []),
  ].join(' ');

  if (href !== undefined) {
    return (
      <a
        href={href}
        className={classes}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (event) => event.preventDefault() : onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} onClick={onClick}>
      {children}
    </button>
  );
}
