'use client';
import * as React from 'react';
import { cn, domId, isInvalid, omit, useMergedRef } from '../../internal/cn';
import { Attachment } from '../Attachment/Attachment';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import { named } from '../../internal/component';
import { useLocale, useSettings } from '../../internal/provider';
import { formatFileSize } from '../../internal/formatFileSize';
import { attachmentKind } from '../../internal/fileKind';
import { KIND_ICONS } from '../../internal/fileKindIcon';
import * as icons from '../../material/builtin';
import { useFieldLabel } from '../../internal/fieldLabel';
import { useFieldControl } from '../../internal/field';
import { delegateFocus, useAutoFocus } from '../../internal/focus';
import { announce } from '../../internal/announce';
import { usePressOnce } from '../../internal/once';
import { useFormReset } from '../../internal/useFormReset';
import { en as fileWords } from './labels';
import { en as boundary } from '../ErrorBoundary/labels';
import { en as progress } from '../Progress/labels';
import { useClipboardHandOn } from '../../internal/clipboardHandOn';

// Its own words, Progress's "Complete" for a finished upload and ErrorBoundary's "Try again" for a failed one.
const words = /* @__PURE__ */ Object.assign({}, boundary, progress, fileWords);

export { formatFileSize };

/** Where a file's upload has got to, from fileStatus. */
export interface FileUploadStatus {
  /** 'uploading': a bar under the name. 'done': "Complete" after the size. 'error': a danger message under the name, and a retry button with onRetry. */
  state: 'uploading' | 'done' | 'error';
  /** While uploading, how far along, from 0 to 100. Leave it out when you can't tell: the bar then moves on its own. */
  progress?: number | undefined;
  /** With 'error', what went wrong. Default: "Couldn’t upload". */
  message?: React.ReactNode | undefined;
}
export type FileRejection = { file: File; reason: 'type' | 'size' | 'count' | 'folder' | 'duplicate'; message: string };
export interface FileUploadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'title'> {
  /** The chosen files (controlled). Use with onFilesChange. */
  files?: File[] | undefined;
  /** Called with the new list when files are added or removed. */
  onFilesChange?: ((files: File[]) => void) | undefined;
  /** Called with the files that weren't added and why. They're also listed under the drop area. */
  onReject?: ((rejections: FileRejection[]) => void) | undefined;
  /** File types to allow, as for <input accept>: "image/*,.pdf". */
  accept?: string | undefined;
  /** Allows several files. Default: false (a new file replaces the old one). */
  multiple?: boolean | undefined;
  /** The largest file allowed, in bytes. */
  maxSize?: number | undefined;
  /** The most files allowed, with multiple. */
  maxFiles?: number | undefined;
  /** Turns the drop area and its button off, as a disabled native control. */
  disabled?: boolean | undefined;
  /** A danger outline on the drop area, and aria-invalid on the native input; the choose button is described by the error (a button supports neither aria-invalid nor aria-errormessage). In a Field with an error, it's set for you. */
  invalid?: boolean | undefined;
  /** Required for the form's check (on the native input), and a hidden "Required" describing the choose button (a button can't carry aria-required). A required Field adds the hidden "Required" for you, but not the form's check: set required here too for that, as for any control in a Field. */
  required?: boolean | undefined;
  /** The chosen files are shown and submitted, but can't be changed: the choose button stays focusable (aria-disabled) and doesn't open the picker, dropped files are ignored and there are no remove buttons. */
  readOnly?: boolean | undefined;
  /** Submits the files with a form, through the native file input. */
  name?: string | undefined;
  /** The id of the form the files submit with, when the FileUpload sits outside it (like an input's form attribute). */
  form?: string | undefined;
  /** The drop area's title. Default: "Drag files here" ("Drag a file here" without multiple). */
  title?: React.ReactNode | undefined;
  /** The button's text. Default: "Choose files" ("Choose a file"). */
  buttonLabel?: string | undefined;
  /** A muted line, such as "PNG or JPG, up to 5 MB". */
  hint?: React.ReactNode | undefined;
  /** The remove buttons' names, given the file name. Default: (name) => `Remove ${name}`. */
  removeLabel?: ((name: string) => string) | undefined;
  /** Each chosen file's upload, when you upload as files are added: return { state, progress, message } for a file, or
      nothing when it isn't uploading. Screen readers hear when one finishes or fails. */
  fileStatus?: ((file: File) => FileUploadStatus | null | undefined) | undefined;
  /** Called by a failed file's retry button. Without it, a failed file has no retry button. */
  onRetry?: ((file: File) => void) | undefined;
  /** Shows a small picture of each image file in place of its type icon. Default: false. */
  thumbnails?: boolean | undefined;
}

const OWN = { files: 1, onFilesChange: 1, onReject: 1, accept: 1, multiple: 1, maxSize: 1, maxFiles: 1, disabled: 1, name: 1, form: 1, title: 1, buttonLabel: 1, hint: 1, removeLabel: 1, fileStatus: 1, onRetry: 1, thumbnails: 1, autoFocus: 1, className: 1, id: 1, 'aria-describedby': 1, 'aria-errormessage': 1, invalid: 1, required: 1, readOnly: 1, 'aria-invalid': 1, 'aria-required': 1, 'aria-readonly': 1 } as const;

// Extensions and types that name the same kind of file. The file picker offers all of them for any one (accept=".jpg"
// shows photo.jpeg too), so the check takes them as well (L8E12); image/jpg isn't a registered type but is often written.
const SAME_EXT = [['.jpg', '.jpeg', '.jpe', '.jfif'], ['.tif', '.tiff'], ['.htm', '.html'], ['.mpg', '.mpeg'], ['.yml', '.yaml'], ['.mid', '.midi']];
const SAME_TYPE: Record<string, string> = { 'image/jpg': 'image/jpeg', 'image/pjpeg': 'image/jpeg', 'audio/mp3': 'audio/mpeg', 'image/x-png': 'image/png' };
// When the OS or browser leaves File.type empty (common for HEIC, AVIF, WebP, or local drops), fall back to the
// filename extension for wildcard MIME groups like image/*, video/*, audio/*, and text/*.
const WILD_EXT: Record<string, readonly string[]> = {
  'image/': ['.png', '.jpg', '.jpeg', '.jpe', '.jfif', '.gif', '.webp', '.svg', '.avif', '.heic', '.heif', '.bmp', '.ico', '.tif', '.tiff'],
  'video/': ['.mp4', '.m4v', '.mov', '.webm', '.ogv', '.mkv', '.avi', '.mpg', '.mpeg'],
  'audio/': ['.mp3', '.wav', '.ogg', '.oga', '.m4a', '.aac', '.flac', '.opus', '.weba', '.mid', '.midi'],
  'text/': ['.txt', '.csv', '.tsv', '.md', '.json', '.xml', '.htm', '.html', '.css', '.js', '.yml', '.yaml'],
};
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase(), type = (file.type || '').toLowerCase(), real = SAME_TYPE[type] || type;
  const list = accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  // No type at all (" , "), or every type (*/*), takes every file, as the browser's own picker does.
  if (!list.length || list.includes('*/*') || list.includes('*')) return true;
  return list.some((a) =>
    a.startsWith('.') ? (SAME_EXT.find((g) => g.includes(a)) || [a]).some((e) => name.endsWith(e))
      : a.endsWith('/*') ? (type ? type.startsWith(a.slice(0, -1)) : (WILD_EXT[a.slice(0, -1)] ?? []).some((e) => name.endsWith(e)))
        : real === (SAME_TYPE[a] || a));
}
// accept in short names, for the message on a refused file: "image/*,.pdf" is ["image", "PDF"] ("an image or PDF"),
// ".png,.jpg,.jpeg" is ["PNG", "JPG"]. null when a type has no short name (application/vnd.ms-excel), so the message stays general.
const KINDS: Record<string, string> = { image: 'image', video: 'video', audio: 'audio file', text: 'text file' };
const SUBTYPES: Record<string, string> = { jpeg: 'JPG', 'svg+xml': 'SVG', plain: 'TXT', 'x-icon': 'ICO' };
function acceptedTypes(accept: string): string[] | null {
  const names: string[] = [];
  for (const a of accept.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)) {
    const [main = '', sub = ''] = a.split('/');
    const name = a.startsWith('.') ? (a === '.jpeg' ? 'JPG' : a.slice(1).toUpperCase())
      : sub === '*' ? KINDS[main] : SUBTYPES[sub] || (/^[a-z0-9]{2,5}$/.test(sub || '') ? sub.toUpperCase() : undefined);
    if (!name) return null;
    if (!names.includes(name)) names.push(name);
  }
  return names.length ? names : null;
}
// The same icon Attachment shows for the file's kind (its MIME type, then its extension).
const iconFor = (f: File) => KIND_ICONS[attachmentKind(f.name, f.type)];
const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.type === b.type;   // the same file picked again

// A file's name, cut in the middle when it doesn't fit (internal/middleCutName.tsx).

/* An image file's picture, decoded with createImageBitmap and drawn on a canvas (cropped to fill it, at the screen's
   pixel ratio), so no URL made from the file reaches the page; a file the browser can't decode (HEIC on most) keeps
   its type icon. The name next to it says what it is, so the picture is decorative. */
function Thumbnail({ file, children }: { file: File; children: React.ReactNode }) {
  const canvas = React.useRef<HTMLCanvasElement | null>(null);
  const [broken, setBroken] = React.useState<File | null>(null);
  React.useEffect(() => {
    const el = canvas.current, ctx = el && el.getContext('2d');
    let live = true;
    // Without a canvas or createImageBitmap (an older browser), the promise fails and the type icon stays.
    (el && ctx && typeof createImageBitmap === 'function' ? createImageBitmap(file) : Promise.reject(new Error('no canvas'))).then((bmp) => {
      if (live && el && ctx) {
        const side = el.clientWidth * (window.devicePixelRatio || 1) || 40, k = Math.max(side / bmp.width, side / bmp.height);
        el.width = el.height = side;
        ctx.drawImage(bmp, (side - bmp.width * k) / 2, (side - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
      }
      bmp.close();
    }, () => { if (live) setBroken(file); });
    return () => { live = false; };
  }, [file]);
  return broken === file ? <>{children}</> : <canvas ref={canvas} className="srp-file-upload__thumbnail" aria-hidden />;
}

function FileUploadRender({ ref, ...props }: FileUploadProps & React.RefAttributes<HTMLDivElement>) {
  const sds = useSettings(words), locale = useLocale();
  props = useFieldControl(props);   // invalid, aria-required and disabled from a surrounding Field, at any depth
  const rest = omit(props, OWN);
  const base = domId('srp-fu', React.useId());
  const inputId = props.id || base + '-input';
  const input = React.useRef<HTMLInputElement | null>(null);
  const chooser = React.useRef<HTMLButtonElement | null>(null);
  // ref.current.focus() and autoFocus land on the button that opens the file picker.
  const choose = () => chooser.current;
  useAutoFocus(props.autoFocus, choose);
  const controlled = props.files !== undefined;
  const [own, setOwn] = React.useState<File[]>([]);
  const files = controlled ? props.files! : own;
  const [rejected, setRejected] = React.useState<FileRejection[]>([]);
  // Each choice that refuses files puts a new alert in: the same refusal twice ("a.pdf isn't a PNG.", then a.pdf
  // again) leaves the words as they were, which a screen reader doesn't say again (GR119).
  const [tries, setTries] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const depth = React.useRef(0);
  const multiple = !!props.multiple, disabled = !!props.disabled;
  const invalid = isInvalid(props.invalid, props['aria-invalid']);
  const readOnly = !disabled && !!(props.readOnly || props['aria-readonly'] === true || props['aria-readonly'] === 'true');
  const still = disabled || readOnly;   // nothing can be added or removed
  // A disabled <fieldset> around it turns the hidden native input off, as it would any file input: nothing is taken then either.
  const off = () => still || !!input.current?.matches(':disabled');
  // A button can't carry aria-required, so a required upload's button is described by a hidden "Required" first.
  const required = props['aria-required'] != null ? props['aria-required'] === true || props['aria-required'] === 'true' : !!props.required;
  const removeLabel = props.removeLabel || ((n: string) => sds.labels.remove + ' ' + n);

  const L = sds.labels;
  // Submitted without a required file: the browser would focus the hidden input and point its bubble at nothing,
  // so FileUpload says it in its own message and focuses the choose button instead.
  const [missing, setMissing] = React.useState(false);
  const onInvalid = (e: React.FormEvent<HTMLInputElement>) => {
    if (!e.currentTarget.validity.valueMissing) return;
    e.preventDefault();
    setMissing(true);
    const form = e.currentTarget.form;
    const first = form ? Array.from(form.elements).find((x) => (x as HTMLInputElement).willValidate && !(x as HTMLInputElement).validity.valid) : null;
    if ((!first || first === e.currentTarget) && chooser.current) chooser.current.focus();
  };
  const set = (next: File[]) => { if (next.length) setMissing(false); if (!controlled) setOwn(next); if (props.onFilesChange) props.onFilesChange(next); };
  // folders: dropped entries that are folders (FQ1), which arrive as a File with no type and can't be read.
  const add = (list: FileList | File[] | null, folders?: Set<File>) => {
    if (!list || off()) return;
    const incoming = Array.from(list), ok: File[] = [], bad: FileRejection[] = [];
    const limit = props.maxSize != null ? formatFileSize(props.maxSize, locale) : '';
    for (const f of incoming) {
      if (folders && folders.has(f)) bad.push({ file: f, reason: 'folder', message: L.fileFolder(f.name) });
      else if (!accepts(f, props.accept)) bad.push({ file: f, reason: 'type', message: L.fileWrongType(f.name, acceptedTypes(props.accept || '')) });
      else if (props.maxSize != null && f.size > props.maxSize) bad.push({ file: f, reason: 'size', message: L.fileTooLarge(f.name, limit) });
      else ok.push(f);
    }
    let next: File[];
    if (!multiple) next = ok[0] ? [ok[0]] : files;
    else {
      next = files.slice();
      for (const f of ok) {
        if (next.some((g) => same(f, g))) { bad.push({ file: f, reason: 'duplicate', message: L.fileAlreadyAdded(f.name) }); continue; }
        if (props.maxFiles != null && next.length >= props.maxFiles) { bad.push({ file: f, reason: 'count', message: L.fileTooMany(f.name, props.maxFiles) }); continue; }
        next.push(f);
      }
    }
    if (!multiple && ok.length > 1) for (const f of ok.slice(1)) bad.push({ file: f, reason: 'count', message: L.fileOnlyOne(f.name) });
    setRejected(bad);
    if (bad.length) setTries((n) => n + 1);
    if (bad.length && props.onReject) props.onReject(bad);
    // Only refused files (a duplicate, one too large) leave the list as it was: no onFilesChange with a copy of it,
    // which an app that uploads on change took as new files (L8E110).
    if (next.length !== files.length || next.some((f, i) => f !== files[i])) {
      set(next);
      // Said politely (FQ1): the picker hands focus back to the button, so the list grows out of sight.
      const added = next.filter((f) => !files.includes(f));
      if (added.length) announce(L.filesAdded(added.map((f) => f.name)));
    } else setSyncs((n) => n + 1);   // the picker still put the refused files on the input: put the list back (GR75)
  };
  // Removed, focus moves to the next file's remove button (else the one before, else the choose button), so a
  // keyboard user clearing several files stays in the list (FQ1); the change is said politely.
  const list = React.useRef<HTMLUListElement | null>(null);
  const [refocus, setRefocus] = React.useState<number | null>(null);
  // A second press of the same Remove before the list has drawn without the file removes nothing more.
  const press = usePressOnce(files);
  const remove = (f: File) => {
    if (!press.take(String(files.indexOf(f)))) return;
    setRefocus(files.indexOf(f));
    set(files.filter((g) => g !== f)); setRejected([]);
    announce(L.fileRemoved(f.name));
  };
  React.useEffect(() => {
    if (refocus == null) return;
    setRefocus(null);
    const left = list.current ? list.current.querySelectorAll<HTMLButtonElement>('li > [data-component="attachment"] > button:last-of-type') : [];
    const to = left.length ? left[Math.min(refocus, left.length - 1)] : chooser.current;
    if (to) to.focus();
  }, [refocus, files]);

  // Each file's upload, as the app reports it. A file that was uploading and is now done or failed is said politely;
  // one that arrives done (files restored from a draft) isn't.
  const statuses = files.map((f) => (props.fileStatus && props.fileStatus(f)) || null);
  const seen = React.useRef<WeakMap<File, string> | null>(null);
  // every render: fileStatus is read afresh each time, so a change of status shows only as a render; the check is cheap.
  React.useEffect(() => {
    const was = seen.current || (seen.current = new WeakMap());
    files.forEach((f, i) => {
      const st = statuses[i], now = st ? st.state : '';
      if (was.get(f) === 'uploading' && now !== 'uploading') {
        if (now === 'done') announce(L.progressComplete(f.name));
        else if (now === 'error') announce(f.name + ': ' + L.fileError);
      }
      was.set(f, now);
    });
  });

  // A file dropped just outside the area would be opened by the browser in place of the page, losing what was
  // typed (FQ1): while one can be added here, a file drop nothing else took is stopped on the document.
  React.useEffect(() => {
    if (still) return;
    const stop = (e: DragEvent) => {
      if (e.defaultPrevented || !e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
      e.preventDefault();
      if (e.type === 'dragover') e.dataTransfer.dropEffect = 'none';
    };
    document.addEventListener('dragover', stop);
    document.addEventListener('drop', stop);
    return () => { document.removeEventListener('dragover', stop); document.removeEventListener('drop', stop); };
  }, [still]);

  // The form's reset empties the native input: an uncontrolled list empties with it (L8E6); a controlled one stays
  // the app's, so its files go back on the input below.
  const [resets, setResets] = React.useState(0);
  // A pick of only refused files changes no list, but the native input holds them now: the effect below runs again.
  const [syncs, setSyncs] = React.useState(0);
  useFormReset(input, () => { if (!controlled) setOwn([]); setRejected([]); setMissing(false); setResets((n) => n + 1); }, props.form);

  // Keep the native input's files in step with the list, so a form sends what's shown.
  React.useEffect(() => {
    const i = input.current;
    if (!i || typeof DataTransfer === 'undefined') return;
    try { const dt = new DataTransfer(); files.forEach((f) => dt.items.add(f)); i.files = dt.files; } catch { /* older browsers: the input keeps what was picked */ }
  }, [files, resets, syncs]);

  // Only a drag that carries files lights the area up and can be dropped (not text or a link dragged across it).
  const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types || []).includes('Files');
  const drag = {
    onDragEnter: (e: React.DragEvent) => { if (off() || !hasFiles(e)) return; e.preventDefault(); depth.current++; setOver(true); },
    onDragOver: (e: React.DragEvent) => { if (off() || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; },
    onDragLeave: (e: React.DragEvent) => { if (off() || !hasFiles(e)) return; depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false); },
    onDrop: (e: React.DragEvent) => {
      if (off() || !hasFiles(e)) return;
      e.preventDefault(); depth.current = 0; setOver(false);
      // The file items line up with dataTransfer.files; a folder's entry says so.
      const dropped = Array.from(e.dataTransfer.files), items = Array.from(e.dataTransfer.items || []).filter((it) => it.kind === 'file'), folders = new Set<File>();
      items.forEach((it, i) => { const entry = typeof it.webkitGetAsEntry === 'function' ? it.webkitGetAsEntry() : null; if (entry && entry.isDirectory && dropped[i]) folders.add(dropped[i]); });
      add(dropped, folders);
    },
  };
  // Pasting with focus inside (on the choose button, a remove button) adds the clipboard's files, such as a screenshot
  // (N9). Text pasted there is left alone.
  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (rest.onPaste) rest.onPaste(e);
    const pasted = e.clipboardData ? Array.from(e.clipboardData.files || []) : [];
    if (e.defaultPrevented || off() || !pasted.length) return;
    e.preventDefault();
    add(pasted);
  };
  const hasHint = props.hint != null && props.hint !== '';
  // In a Field (whose <label for> reaches only the hidden input), the button is named "Due date, Choose a file" and
  // described by the Field's hint and error, then its own hint.
  const fieldLabel = useFieldLabel(inputId);
  // A button supports neither aria-invalid nor aria-errormessage (TF1b), so the error is said through its
  // description: Field's error is already in aria-describedby, and an aria-errormessage of your own joins it.
  // aria-invalid goes on the native input, which forms and tests read.
  const errorId = invalid ? props['aria-errormessage'] : undefined;
  const given = props['aria-describedby'];
  const errorMessage = errorId && !(given || '').split(/\s+/).includes(errorId) ? errorId : undefined;
  const describedIds = cn(required && base + '-req', given, errorMessage, hasHint && base + '-hint', missing && base + '-missing');
  const described = describedIds || undefined;
  const root = React.useRef<HTMLDivElement | null>(null);
  // Pasted with focus inside in Chrome before 125, which sends the paste to the body: handed on here.
  useClipboardHandOn(root);
  const mergedRef = useMergedRef(ref, (n) => { root.current = n; delegateFocus(n, choose); });
  return (
    <div {...rest} onPaste={onPaste} ref={mergedRef} aria-disabled={disabled || undefined} className={cn('srp-file-upload', disabled && 'srp-file-upload--disabled', readOnly && 'srp-file-upload--readonly', (invalid || missing) && 'srp-file-upload--invalid', props.className)} data-disabled={disabled ? '' : undefined} data-readonly={readOnly ? '' : undefined} data-invalid={(invalid || missing) ? '' : undefined} data-component="file-upload">
      {/* A click anywhere on the area (its padding, icon, title and hint) opens the picker too, as its hover and press say, for the pointer only (the button opens it itself): the choose button is how the
          keyboard and screen readers reach it, so the area is presentational and carries no state (TF1b); a disabled upload says so on the whole of it. */}
      <div className={cn('srp-file-upload__zone', over && 'srp-file-upload__zone--over')} data-over={over ? '' : undefined} data-dragging={over ? '' : undefined} role="presentation" {...drag}
        onClick={(e) => { if (!still && input.current && !(e.target instanceof Element && e.target.closest('button, input'))) input.current.click(); }}>
        <Icon icon={icons.UploadFile} className="srp-file-upload__icon" />
        <p className="srp-file-upload__title" data-drag={props.title == null ? '' : undefined}>{props.title ?? (multiple ? sds.labels.dragFiles : sds.labels.dragFile)}</p>
        <Button ref={chooser} variant="outline" size="sm" disabled={disabled} onClick={() => { if (!readOnly && input.current) input.current.click(); }}
          aria-disabled={readOnly || undefined}
          aria-labelledby={fieldLabel ? fieldLabel + ' ' + base + '-choose' : undefined} aria-describedby={described}>
          <span id={base + '-choose'}>{props.buttonLabel || (multiple ? sds.labels.chooseFiles : sds.labels.chooseFile)}</span>
        </Button>
        {required ? <span className="srp-file-upload__required" id={base + '-req'}>{sds.labels.required}</span> : null}
        {hasHint ? <p className="srp-file-upload__hint" id={base + '-hint'}>{props.hint}</p> : null}
        <input ref={input} id={inputId} type="file" className="srp-file-upload__input" tabIndex={-1} aria-hidden name={props.name} form={props.form} accept={props.accept} multiple={multiple} disabled={disabled} required={props.required}
          aria-invalid={invalid || missing || undefined} onChange={(e) => { add(e.target.files); }} onInvalid={onInvalid}
          // A <label for> click opens the picker and focuses this hidden input (no ring, a screen reader on an
          // aria-hidden element): focus goes on to the button, so the picker returns there.
          onFocus={() => { const b = chooser.current; if (b && !b.disabled) b.focus(); }} />
      </div>
      {rejected.length || missing ? (
        <div key={tries} className="srp-file-upload__errors" role="alert">
          {missing ? <p className="srp-file-upload__error" id={base + '-missing'}><Icon icon={icons.Error} />{L.fileMissing(multiple)}</p> : null}
          {rejected.map((r, i) => <p key={i} className="srp-file-upload__error"><Icon icon={icons.Error} />{r.message}</p>)}
        </div>
      ) : null}
      {files.length ? (
        <ul ref={list} role="list" className="srp-file-upload__list" aria-label={multiple ? sds.labels.chosenFiles : sds.labels.chosenFile}>
          {files.map((f, i) => {
            const st = statuses[i], failed = !!st && st.state === 'error';
            // Each file is an Attachment; an image's thumbnail takes its icon's place, and the icon comes back if the picture can't be drawn.
            return (
              <li key={f.name + f.size + f.lastModified + i} className="srp-file-upload__item">
                <Attachment name={f.name} bytes={f.size} type={f.type} disabled={disabled}
                  thumbnail={props.thumbnails && /^image\//.test(f.type) ? <Thumbnail file={f}><Icon icon={iconFor(f)} /></Thumbnail> : undefined}
                  progress={st && st.state === 'uploading' ? (typeof st.progress === 'number' ? st.progress : null) : undefined}
                  done={!!st && st.state === 'done'} error={failed ? (st.message ?? true) : undefined}
                  onRetry={failed && props.onRetry && !still ? () => props.onRetry!(f) : undefined}
                  onRemove={readOnly ? undefined : () => remove(f)} removeLabel={removeLabel} />
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/* FileUpload: a drop area with a button to choose files, and the chosen files listed under it with their size
   and a remove button. accept, maxSize and maxFiles are checked on the way in; files that don't fit are listed
   in a danger message (role="alert") and passed to onReject. A native file input does the choosing (so name
   submits the files with a form), and files dropped in are put into it too. Uploading is up to you: read the
   files from onFilesChange. Files pasted while focus is inside it (a screenshot) are added as if dropped. */
/** A drop area and a button for choosing files, with the chosen files listed under it. */
export const FileUpload = /* @__PURE__ */ named('FileUpload', FileUploadRender);
