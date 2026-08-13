// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { removeLocalOwner } from './workbench/db';
import { WELCOME_LOAD_ID, WELCOME_SESSION_KEY } from './workbench/WelcomePage';

beforeEach(async () => {
  await removeLocalOwner();
  window.sessionStorage.clear();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  });
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: vi.fn(() => null),
  });
});
afterEach(() => cleanup());

async function enrollOwner(user: ReturnType<typeof userEvent.setup>) {
  const temporaryTestPassphrase = `test-only-${crypto.randomUUID()}`;
  await user.type(await screen.findByLabelText('Full name'), 'Priya Shah');
  await user.type(screen.getByLabelText('Company'), 'Northstar Parts');
  await user.type(screen.getByLabelText('Job title'), 'Catalog manager');
  await user.type(screen.getByLabelText('Work email'), 'priya@northstar.test');
  await user.type(screen.getByLabelText('Passphrase'), temporaryTestPassphrase);
  await user.type(screen.getByLabelText('Confirm passphrase'), temporaryTestPassphrase);
  await user.click(screen.getByRole('button', { name: /Create owner and enter/i }));
}

describe('TraceForge member workspace', () => {
  it('enrolls the one local owner, opens the workflow, and signs out safely', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, WELCOME_LOAD_ID);
    render(<MemoryRouter><App /></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Create the workspace owner.' })).toBeInTheDocument();
    await enrollOwner(user);
    expect(await screen.findByRole('heading', { name: /Import supplier data\. Fix exceptions/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open profile for Priya Shah/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back, Priya.' })).toBeInTheDocument();
    expect(screen.getByLabelText('Work email')).toHaveValue('priya@northstar.test');
  });

  it('persists and applies System, Light, and Dark appearance choices', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, WELCOME_LOAD_ID);
    render(<MemoryRouter initialEntries={['/settings']}><App /></MemoryRouter>);
    await enrollOwner(user);
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /System: Follow this device automatically/i })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.click(screen.getByRole('button', { name: /Light: Paper-white/i }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
    await user.click(screen.getByRole('button', { name: /Dark: Cinematic/i }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'));
  });

  it('edits the detailed owner profile', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, WELCOME_LOAD_ID);
    render(<MemoryRouter initialEntries={['/profile']}><App /></MemoryRouter>);
    await enrollOwner(user);
    expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Department'), 'Product data');
    await user.type(screen.getByLabelText('Location'), 'Pune');
    await user.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Profile saved.')).toBeInTheDocument();
    expect(screen.getByText('Pune')).toBeInTheDocument();
  });
});

describe('TraceForge welcome experience', () => {
  it('shows the welcome again when a previous page-load marker is present', () => {
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, 'previous-page-load');
    render(<MemoryRouter initialEntries={['/relationships']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Turn supplier files into trusted catalog data.' })).toBeInTheDocument();
  });

  it('intercepts the first deep link, then preserves it through owner setup', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/review?severity=blocking']}><App /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'Turn supplier files into trusted catalog data.' })).toBeInTheDocument();
    const video = document.querySelector('video');
    expect(video).toHaveAttribute('src', '/media/traceforge-welcome.mp4');
    expect(video).not.toHaveAttribute('autoplay');
    await user.click(screen.getByRole('button', { name: /Enter workspace/i }));
    expect(await screen.findByRole('heading', { name: 'Create the workspace owner.' })).toBeInTheDocument();
    await enrollOwner(user);
    expect(await screen.findByRole('heading', { name: 'Review queue' })).toBeInTheDocument();
    expect(window.sessionStorage.getItem(WELCOME_SESSION_KEY)).toBe(WELCOME_LOAD_ID);
  });
});

describe('Advanced demonstrations', () => {
  it('keeps every route functional after one member unlock and uses the shared theme', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, WELCOME_LOAD_ID);
    render(<MemoryRouter initialEntries={['/advanced/pipeline']}><App /></MemoryRouter>);
    await enrollOwner(user);
    expect(await screen.findByRole('heading', { name: 'Automated Product Enrichment Pipeline' })).toBeInTheDocument();
    expect(screen.getByText('Demo data')).toBeInTheDocument();
    const routes = [
      ['OCR viewer', 'Document AI & OCR Inspection Studio'], ['Legacy catalog', 'Enriched Product Catalog & Search UI'],
      ['Legacy graph', 'Product Knowledge Graph Explorer'], ['HITL studio', 'Human-in-the-Loop (HITL) Review Studio'],
      ['API sandbox', 'Product Profile Publishing REST APIs'], ['Supplier monitor', 'Continuous Supplier Monitoring & Smart Updating'],
      ['Architecture', 'Two-Column Left-to-Right System Architecture'], ['Use cases', 'Actor & Use-Case Radial Diagram'],
      ['Roadmap', '8–12-Week MVP Delivery Roadmap & Gantt Chart'],
    ] as const;
    for (const [link, heading] of routes) {
      if (!screen.queryByRole('link', { name: link })) await user.click(screen.getByRole('button', { name: 'Advanced / Demo' }));
      await user.click(await screen.findByRole('link', { name: link }));
      expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
    }
    expect(document.querySelector('.advanced-demo')).toBeInTheDocument();
  });
});
