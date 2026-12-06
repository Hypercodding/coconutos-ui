import * as React from 'react';
import { Download, Upload } from 'lucide-react';
import { cn } from '../lib/cn';
import { formatFileSize } from '../lib/format';

export interface FileDropzoneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  onFiles: (files: File[]) => void;
  /** e.g. ".pdf,.jpg,.png,.docx,.xlsx" */
  accept?: string;
  multiple?: boolean;
  /** "PDF, JPG, PNG, DOCX, XLSX · up to 25 MB each · 10 at a time" */
  hint?: React.ReactNode;
  /** Text while dragging: "Drop 4 files to add them to Crescent Clinics website". */
  dropText?: (count: number) => React.ReactNode;
  dropHint?: React.ReactNode;
  disabled?: boolean;
  /** Height in px. Default 200; 150 on phones. */
  height?: number;
}

/** Drag files here or browse. Every file is virus-checked by the server before anyone can open it. */
export function FileDropzone({ onFiles, accept, multiple = true, hint, dropText, dropHint, disabled, height = 200, className, ...rest }: FileDropzoneProps) {
  const [over, setOver] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  return (
    <div
      className={cn('cos-dropzone', over > 0 && 'cos-dropzone--over', disabled && 'cos-dropzone--disabled', className)}
      style={{ minHeight: height }}
      onDragEnter={(e) => {
        e.preventDefault();
        if (!disabled) setOver(e.dataTransfer.items?.length || 1);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(0);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(0);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files));
      }}
      {...rest}
    >
      <Upload aria-hidden="true" className="cos-dropzone__icon" />
      <p className="cos-dropzone__title">
        {over > 0 && dropText ? (
          dropText(over)
        ) : (
          <>
            Drag files here or{' '}
            <label htmlFor={id} className="cos-dropzone__browse">
              browse
            </label>
          </>
        )}
      </p>
      {(over > 0 ? dropHint ?? hint : hint) && <p className="cos-dropzone__hint">{over > 0 ? dropHint ?? hint : hint}</p>}
      <input
        ref={inputRef}
        id={id}
        type="file"
        className="cos-sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files) onFiles(Array.from(e.target.files));
          e.target.value = '';
        }}
      />
    </div>
  );
}

export type FileRowState = 'uploading' | 'checking' | 'done' | 'error';

export interface FileRowProps extends React.LiHTMLAttributes<HTMLLIElement> {
  name: string;
  /** Bytes, or a ready string ("2.1 MB"). */
  size?: number | string;
  /** Short type shown in the tile: PDF, FIG, ZIP. Default: from the extension. */
  kind?: string;
  /** Grey line: "Shared by Hamza Ali · 18 Nov". Overrides state messages. */
  meta?: React.ReactNode;
  state?: FileRowState;
  /** 0–100 while uploading. */
  progress?: number;
  /** "Uploading 64% · 4 s left" */
  progressText?: string;
  error?: React.ReactNode;
  /** Right side: Cancel / Remove / Retry / Review button. */
  action?: React.ReactNode;
  /** Shows a download icon button when there is no `action`. */
  href?: string;
}

/** One file in a list. Use inside <FileList>. */
export function FileRow({ name, size, kind, meta, state = 'done', progress = 0, progressText, error, action, href, className, ...rest }: FileRowProps) {
  const ext = kind ?? name.split('.').pop()?.slice(0, 4).toUpperCase() ?? 'FILE';
  const sizeText = typeof size === 'number' ? formatFileSize(size) : size;
  const message =
    meta ??
    (state === 'uploading'
      ? progressText ?? `Uploading ${Math.round(progress)}%`
      : state === 'checking'
        ? 'Uploaded · checking for viruses'
        : state === 'error'
          ? error
          : null);
  return (
    <li className={cn('cos-file', state === 'error' && 'cos-file--error', className)} {...rest}>
      <span className="cos-file__kind" aria-hidden="true">
        {ext}
      </span>
      <span className="cos-file__main">
        <span className="cos-file__top">
          <span className="cos-file__name">{name}</span>
          {sizeText && <span className="cos-file__size cos-num">{sizeText}</span>}
        </span>
        {state === 'uploading' && (
          <span className="cos-file__bar" role="progressbar" aria-label={`Uploading ${name}`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} />
          </span>
        )}
        {message && <span className={cn('cos-file__msg', `cos-file__msg--${meta ? 'meta' : state}`)}>{message}</span>}
      </span>
      {action ??
        (href && (
          <a className="cos-file__download" href={href} download aria-label={`Download ${name}`}>
            <Download aria-hidden="true" />
          </a>
        ))}
    </li>
  );
}

/** Bordered list of FileRows. `bare` drops the border (inside a card). */
export function FileList({ bare, className, ...rest }: React.HTMLAttributes<HTMLUListElement> & { bare?: boolean }) {
  return <ul className={cn('cos-file-list', bare && 'cos-file-list--bare', className)} {...rest} />;
}
