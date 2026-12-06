'use client';
import { CoconutProvider } from '@coconutos/ui';

export function Providers({ children }: { children: React.ReactNode }) {
  return <CoconutProvider timeZone="Asia/Karachi">{children}</CoconutProvider>;
}
