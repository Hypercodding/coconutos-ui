import * as React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { CoconutProvider } from '../src/components/Provider';

export function renderUI(ui: React.ReactElement, options?: RenderOptions) {
  return render(ui, { wrapper: ({ children }) => <CoconutProvider>{children}</CoconutProvider>, ...options });
}
