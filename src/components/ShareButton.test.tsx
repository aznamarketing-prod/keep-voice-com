import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ShareButton } from './ShareButton';

afterEach(() => {
  cleanup();
});

describe('ShareButton post-export card', () => {
  it('renders Share Keep Voice dropdown trigger and direct Ko-fi CTA, hiding social links until opened', () => {
    render(<ShareButton locale="en" route="studio" variant="card" />);

    expect(screen.getByTestId('post-export-share-card')).toBeInTheDocument();

    const trigger = screen.getByTestId('post-export-share-trigger');
    expect(trigger).toHaveTextContent('Share Keep Voice');
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Social links and copy-website-link must be inside the dropdown, not exposed inline
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.queryByText('WhatsApp')).not.toBeInTheDocument();
    expect(screen.queryByText('Copy keep-voice.com link')).not.toBeInTheDocument();

    // Direct Ko-fi contribution link opens in a new tab
    const kofiLink = screen.getByTestId('post-export-kofi-link');
    expect(kofiLink).toHaveAttribute('href', 'https://ko-fi.com/aznamarketing');
    expect(kofiLink).toHaveAttribute('target', '_blank');
    expect(kofiLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Open dropdown
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('menu');
    expect(menu).toBeInTheDocument();
    expect(screen.getByText('Copy keep-voice.com link')).toBeInTheDocument();
    expect(screen.getByText('WhatsApp')).toBeInTheDocument();
    expect(screen.getByText('Telegram')).toBeInTheDocument();
    expect(screen.getByText('X / Twitter')).toBeInTheDocument();
    expect(screen.getByText('Facebook')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();

    // Close via Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('renders localized RTL Arabic post-export card with isolated LTR tokens and explicit website link label', () => {
    render(<ShareButton locale="ar" route="studio" variant="card" />);

    const card = screen.getByTestId('post-export-share-card');
    expect(card).toHaveAttribute('dir', 'rtl');
    expect(card).toHaveAttribute('lang', 'ar');

    const trigger = screen.getByTestId('post-export-share-trigger');
    expect(trigger.textContent).toContain('مشاركة');
    expect(trigger.textContent).toContain('Keep Voice');
    expect(trigger.querySelector('bdi[dir="ltr"]')?.textContent).toBe('Keep Voice');

    fireEvent.click(trigger);
    const menu = screen.getByRole('menu');
    expect(menu.textContent).toContain('نسخ رابط');
    expect(menu.textContent).toContain('keep-voice.com');
  });
});
