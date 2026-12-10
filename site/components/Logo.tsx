import { CoconutMark } from '@coconutos/ui';

/** Coconut OS app icon: the ink mark on a chartreuse field, from the brand book. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: Math.round(size * 0.24), background: '#C8F04A', color: '#0B0B0A', flex: 'none' }}>
      <CoconutMark size={Math.max(20, Math.round(size * 0.72))} label="" />
    </span>
  );
}
