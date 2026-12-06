import * as React from 'react';
import type { Preview } from '@storybook/react-vite';
// Built CSS: `pnpm dev` runs the build first. Re-run `pnpm build` after editing CSS or tokens.
import '../dist/styles.css';
import { CoconutProvider } from '../src';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: { options: { page: { name: 'Page', value: '#F6F7F5' }, white: { name: 'White', value: '#FFFFFF' } } },
    viewport: {
      options: {
        phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet 768', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' } },
      },
    },
    controls: { expanded: true },
  },
  initialGlobals: { backgrounds: { value: 'page' } },
  globalTypes: {
    dir: {
      description: 'Text direction',
      toolbar: { title: 'Direction', items: ['ltr', 'rtl'], dynamicTitle: true },
    },
  },
  decorators: [
    (Story, ctx) => (
      <CoconutProvider dir={(ctx.globals.dir as 'ltr' | 'rtl') ?? 'ltr'}>
        <Story />
      </CoconutProvider>
    ),
  ],
};

export default preview;
