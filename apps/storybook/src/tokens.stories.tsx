import type { Meta, StoryObj } from '@storybook/react';

function Swatch({ varName }: { varName: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        gap: 8,
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 'var(--ds-p-radius-200)',
          background: `var(${varName})`,
          border: '1px solid var(--ds-s-color-border-default)',
        }}
      />
      <code style={{ fontSize: 11 }}>{varName}</code>
    </div>
  );
}

const swatches = [
  '--ds-s-color-surface-background-default',
  '--ds-s-color-surface-background-subtle',
  '--ds-s-color-surface-foreground-default',
  '--ds-s-color-surface-foreground-muted',
  '--ds-s-color-text-default',
  '--ds-s-color-text-muted',
  '--ds-s-color-border-default',
  '--ds-s-color-border-subtle',
  '--ds-s-color-border-strong',
  '--ds-p-color-blue-500',
  '--ds-p-color-blue-700',
  '--ds-p-color-green-500',
  '--ds-p-color-red-500',
  '--ds-p-color-amber-500',
];

function TokenShowcase() {
  return (
    <div
      style={{
        padding: 'var(--ds-s-space-lg)',
        fontFamily: 'var(--ds-s-font-family-sans)',
        color: 'var(--ds-s-color-text-default)',
      }}
    >
      <h1 style={{ fontSize: 'var(--ds-s-font-size-heading)' }}>@ds/tokens</h1>
      <p style={{ fontSize: 'var(--ds-s-font-size-body)' }}>
        Semantic aliases are emitted as <code>var()</code> references to primitives, ready for a
        dark theme to override the cascade.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ds-s-space-sm)' }}>
        {swatches.map((varName) => (
          <Swatch key={varName} varName={varName} />
        ))}
      </div>
    </div>
  );
}

const meta = {
  title: 'Tokens/Overview',
  component: TokenShowcase,
} satisfies Meta<typeof TokenShowcase>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Overview: Story = {};
