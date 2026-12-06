import * as React from 'react';
import { Check, PenLine } from 'lucide-react';
import { cn } from '../lib/cn';
import { Pill, type PortalTone } from './Work';

// ---------------------------------------------------------------------------
// Callouts and notes (portal flavour of Alert)

export interface CalloutProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: 'success' | 'danger' | 'info' | 'warning' | 'neutral';
  title?: React.ReactNode;
  /** 40 px green check circle (signed / approved confirmations). */
  icon?: boolean;
}

/**
 * Success and danger callouts have a 1 px coloured border and live-region roles (status / alert).
 * Info, warning and neutral are borderless notes (role="note").
 */
export function Callout({ tone = 'info', title, icon, className, children, ...rest }: CalloutProps) {
  const role = tone === 'danger' ? 'alert' : tone === 'success' ? 'status' : 'note';
  return (
    <div role={role} className={cn('cos-p-callout', `cos-p-callout--${tone}`, className)} {...rest}>
      {icon && (
        <span className="cos-p-callout__icon" aria-hidden="true">
          <Check />
        </span>
      )}
      {title && <strong className="cos-p-callout__title">{title}</strong>}
      {children && <div className="cos-p-callout__body">{children}</div>}
    </div>
  );
}

export interface StatusStripProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'warning' | 'info';
  /** Bold coloured lead: "On hold while we sort out your question." */
  lead: React.ReactNode;
  action?: React.ReactNode;
}

/** Full-width strip under the header: "This proposal was updated on 1 Dec. You're seeing version 2…" */
export function StatusStrip({ tone = 'info', lead, action, className, children, ...rest }: StatusStripProps) {
  return (
    <div role="status" className={cn('cos-p-strip', `cos-p-strip--${tone}`, className)} {...rest}>
      <p>
        <strong>{lead}</strong> {children}
      </p>
      {action}
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface Signer {
  name: string;
  /** "you" adds "(you)". */
  you?: boolean;
  state: 'current' | 'pending' | 'signed';
}

/** "Who signs, in order": numbered 22 px circles. */
export function SignerOrder({ signers, className }: { signers: Signer[]; className?: string }) {
  return (
    <ol className={cn('cos-p-signers', className)}>
      {signers.map((s, i) => (
        <li key={i} className={`cos-p-signers__item cos-p-signers__item--${s.state}`}>
          <span className="cos-p-signers__num" aria-hidden="true">
            {s.state === 'signed' ? <Check /> : i + 1}
          </span>
          <span>
            {s.name}
            {s.you && ' (you)'}
            <span className="cos-sr-only">{s.state === 'signed' ? ', signed' : s.state === 'current' ? ', signing now' : ', signs later'}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface TimelineStep {
  label: React.ReactNode;
  state: 'done' | 'waiting' | 'todo';
}

/** "What happens next": Done / Waiting pills with a line of text. */
export function StatusTimeline({ steps, className }: { steps: TimelineStep[]; className?: string }) {
  const tone: Record<TimelineStep['state'], PortalTone> = { done: 'success', waiting: 'warning', todo: 'neutral' };
  const word = { done: 'Done', waiting: 'Waiting', todo: 'Next' };
  return (
    <ol className={cn('cos-p-timeline', className)}>
      {steps.map((s, i) => (
        <li key={i}>
          <Pill tone={tone[s.state]} strong compact>
            {word[s.state]}
          </Pill>
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

export interface Approver {
  name: string;
  state: 'approved' | 'waiting' | 'changes';
  date?: string;
  you?: boolean;
}

/** Review approval chips: "Ali Raza approved · 30 Nov", "You: waiting", and a rounds chip. */
export function ApprovalChips({ approvers, rounds, className }: { approvers: Approver[]; rounds?: React.ReactNode; className?: string }) {
  return (
    <ul className={cn('cos-p-chips', className)} aria-label="Approvals">
      {approvers.map((a, i) => {
        const who = a.you ? 'You' : a.name;
        const text = a.state === 'approved' ? `${who} approved${a.date ? ` · ${a.date}` : ''}` : a.state === 'changes' ? `${who} asked for changes${a.date ? ` · ${a.date}` : ''}` : `${who}: waiting`;
        return (
          <li key={i}>
            <Pill tone={a.state === 'approved' ? 'success' : 'warning'}>{text}</Pill>
          </li>
        );
      })}
      {rounds && (
        <li>
          <Pill tone="neutral">{rounds}</Pill>
        </li>
      )}
    </ul>
  );
}

// ---------------------------------------------------------------------------

export interface TapToSignProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Shows the captured signature instead of the prompt. */
  signature?: React.ReactNode;
}

/** 64 px dashed palm field in the contract that opens the SignaturePad. */
export const TapToSign = React.forwardRef<HTMLButtonElement, TapToSignProps>(function TapToSign({ signature, className, children = 'Tap to sign', ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={cn('cos-p-taptosign', signature != null && 'cos-p-taptosign--signed', className)} {...rest}>
      {signature ?? (
        <>
          <PenLine aria-hidden="true" />
          {children}
        </>
      )}
    </button>
  );
});

export type SignatureMode = 'type' | 'draw' | 'upload';

export type SignatureValue = { mode: 'type'; text: string } | { mode: 'draw'; dataUrl: string } | { mode: 'upload'; file: File; dataUrl: string };

export interface SignaturePadProps {
  defaultName?: string;
  modes?: SignatureMode[];
  onChange?: (value: SignatureValue | null) => void;
  className?: string;
}

/**
 * Type / Draw / Upload signature. Typed signatures preview in a script font at 32 px.
 * Drawing uses pointer events (finger, pen, mouse), stroke #14201B 2.5 px.
 */
export function SignaturePad({ defaultName = '', modes = ['type', 'draw', 'upload'], onChange, className }: SignaturePadProps) {
  const [mode, setMode] = React.useState<SignatureMode>(modes[0] ?? 'type');
  const [text, setText] = React.useState(defaultName);
  const [upload, setUpload] = React.useState<{ file: File; url: string } | null>(null);
  const [hasInk, setHasInk] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const drawing = React.useRef(false);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const id = React.useId();

  React.useEffect(() => {
    if (mode === 'type') onChangeRef.current?.(text.trim() ? { mode: 'type', text: text.trim() } : null);
    if (mode === 'upload') onChangeRef.current?.(upload ? { mode: 'upload', file: upload.file, dataUrl: upload.url } : null);
    if (mode === 'draw') onChangeRef.current?.(hasInk && canvasRef.current ? { mode: 'draw', dataUrl: canvasRef.current.toDataURL('image/png') } : null);
  }, [mode, text, upload, hasInk]);

  React.useEffect(() => {
    if (mode !== 'draw') return;
    const c = canvasRef.current;
    if (!c) return;
    const ratio = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * ratio;
    c.height = rect.height * ratio;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.scale(ratio, ratio);
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#14201B';
    }
    setHasInk(false);
  }, [mode]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  const clear = () => {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const labels: Record<SignatureMode, string> = { type: 'Type', draw: 'Draw', upload: 'Upload' };

  return (
    <div className={cn('cos-p-sigpad', className)}>
      <div role="tablist" aria-label="How to sign" className="cos-p-segtabs" style={{ gridTemplateColumns: `repeat(${modes.length}, 1fr)` }}>
        {modes.map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} aria-controls={`${id}-panel`} className="cos-p-segtabs__tab" onClick={() => setMode(m)}>
            {labels[m]}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" className="cos-p-sigpad__panel">
        {mode === 'type' && (
          <>
            <label className="cos-p-label" htmlFor={`${id}-name`}>
              Your name as signature
            </label>
            <input id={`${id}-name`} className="cos-p-input" value={text} onChange={(e) => setText(e.target.value)} autoComplete="name" />
            <div className="cos-p-sigpad__preview" aria-label="Signature preview" role="img">
              <span className="cos-p-sigpad__script">{text || ' '}</span>
            </div>
          </>
        )}
        {mode === 'draw' && (
          <>
            <canvas
              ref={canvasRef}
              className="cos-p-sigpad__canvas"
              role="img"
              aria-label="Draw your signature here"
              onPointerDown={(e) => {
                drawing.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                const ctx = e.currentTarget.getContext('2d');
                const [x, y] = point(e);
                ctx?.beginPath();
                ctx?.moveTo(x, y);
              }}
              onPointerMove={(e) => {
                if (!drawing.current) return;
                const ctx = e.currentTarget.getContext('2d');
                const [x, y] = point(e);
                ctx?.lineTo(x, y);
                ctx?.stroke();
              }}
              onPointerUp={() => {
                if (drawing.current) setHasInk(true);
                drawing.current = false;
              }}
            />
            <div className="cos-p-sigpad__row">
              <span className="cos-p-meta">Sign with your finger</span>
              <button type="button" className="cos-p-textbtn" onClick={clear}>
                Clear
              </button>
            </div>
          </>
        )}
        {mode === 'upload' && (
          <>
            <div className="cos-p-sigpad__upload">{upload ? <img src={upload.url} alt="Your uploaded signature" /> : <span className="cos-p-meta">No file yet</span>}</div>
            <div className="cos-p-sigpad__row">
              <span className="cos-p-meta">{upload ? `${upload.file.name} · ${Math.round(upload.file.size / 1024)} KB` : 'PNG or JPG, up to 5 MB'}</span>
              <label className="cos-p-textbtn">
                {upload ? 'Replace' : 'Choose file'}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="cos-sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f || f.size > 5 * 1024 * 1024) return;
                    const reader = new FileReader();
                    reader.onload = () => setUpload({ file: f, url: String(reader.result) });
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            </div>
            <p className="cos-p-small">A photo or scan of your signature on white paper. PNG or JPG, up to 5 MB.</p>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface RadioCardOption<V extends string> {
  value: V;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioCardGroupProps<V extends string> {
  legend: React.ReactNode;
  /** Visually hide the legend (still read out). */
  hideLegend?: boolean;
  name?: string;
  options: Array<RadioCardOption<V>>;
  value: V | null;
  onChange: (v: V) => void;
  className?: string;
}

/** Phone radio cards (48 px min, selected = 2 px palm border). Decline reasons, payment method. */
export function RadioCardGroup<V extends string>({ legend, hideLegend, name, options, value, onChange, className }: RadioCardGroupProps<V>) {
  const auto = React.useId();
  return (
    <fieldset className={cn('cos-p-radios', className)}>
      <legend className={hideLegend ? 'cos-sr-only' : 'cos-p-label'}>{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={cn('cos-p-radiocard', value === o.value && 'cos-p-radiocard--on', o.disabled && 'cos-p-radiocard--disabled', o.description != null && 'cos-p-radiocard--desc')}>
          <input type="radio" name={name ?? auto} value={o.value} checked={value === o.value} disabled={o.disabled} onChange={() => onChange(o.value)} />
          <span className="cos-p-list__text">
            <span>{o.label}</span>
            {o.description && <span className="cos-p-meta">{o.description}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** Consent checkbox, 22 px, 14 px text. */
export const ConsentCheckbox = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { children: React.ReactNode }>(function ConsentCheckbox({ children, className, ...rest }, ref) {
  return (
    <label className={cn('cos-p-consent', className)}>
      <input ref={ref} type="checkbox" {...rest} />
      <span>{children}</span>
    </label>
  );
});
