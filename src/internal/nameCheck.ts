import * as React from 'react';
import { useMergedRef } from './cn';
import { warnOnce } from './warn';
import { byId } from './root';

/** Whether el has an accessible name from aria-labelledby, aria-label, a <label> (a Field's too) or title, or, for a
 *  group, the <legend> of the fieldset it's in (Field group). Text inside el doesn't count: none of the elements this
 *  checks take their name from what they hold. */
export function hasName(el: Element, group = false, labelsFor?: (el: Element) => readonly Element[]): boolean {
  const says = (n: Element | null) => !!n && !!((n.getAttribute('aria-label') || '').trim() || (n.textContent || '').trim());
  const by = el.getAttribute('aria-labelledby');
  if (by && by.split(/\s+/).some((id) => says(byId(el, id)))) return true;
  if ((el.getAttribute('aria-label') || '').trim() || (el.getAttribute('title') || '').trim()) return true;
  // The <label> around it first: finding it is a walk up, where .labels searches the whole page for label[for].
  const around = el.closest('label');
  if (around && around.control === el && says(around)) return true;
  const labels = labelsFor ? labelsFor(el) : (el as HTMLInputElement).labels;
  if (labels && Array.from(labels).some(says)) return true;
  const set = group ? el.closest('fieldset') : null;
  return !!set && says(set.querySelector(':scope > legend'));
}

/* The checks of one commit, run together once it's done: a page of a thousand fields reads the page's label[for]s
   once, not once a field, so mounting them stays in step with their number (each .labels searches the whole page).
   Development only, as the warning is.
   module state: browser only: an effect fills it and the microtask after that commit empties it, so a server, which
   runs no effects, never holds one request's fields in it. */
const due: Array<[Element, boolean, () => void]> = [];
function check(el: Element, group: boolean, warn: () => void) {
  if (due.push([el, group, warn]) > 1) return;
  queueMicrotask(function () {
    const list = due.splice(0);
    const index = new Map<Node, Map<string, Element[]>>();
    const labelsFor = (e: Element): readonly Element[] => {
      const root = e.getRootNode() as Document | ShadowRoot;
      let ids = index.get(root);
      if (!ids) {
        ids = new Map();
        for (const l of root.querySelectorAll<HTMLLabelElement>('label[for]')) { const all = ids.get(l.htmlFor); if (all) all.push(l); else ids.set(l.htmlFor, [l]); }
        index.set(root, ids);
      }
      return ('labels' in e && e.id && ids.get(e.id)) || [];
    };
    for (const [e, g, w] of list) if (e.isConnected && !hasName(e, g, labelsFor)) w();
  });
}

/* A console warning, once per component, when the element the returned ref lands on has no accessible name after it
   mounts: a screen reader would announce only its role ("slider", "dialog"). how says how to name it. Checked after
   the commit, so a Field's label or a <label htmlFor> rendered after the element counts. The ref also fills ref. */
export function useNameCheck<T extends Element>(component: string, how: NameHow, ref?: React.ForwardedRef<T>): (node: T | null) => void {
  const node = React.useRef<Element | null>(null);
  React.useEffect(function () {
    if (process.env.NODE_ENV !== 'production' && node.current) {
      const el = node.current;
      check(el, how === NAME_HOW.group, () => warnOnce('no-name', `${component} has no accessible name, so a screen reader announces only its role. ${HOW[how]}`, 'name:' + component));
    }
  }, [component, how]);
  return useMergedRef(ref, function (n: T | null) { node.current = n; });
}

/** How to name each kind of element, for useNameCheck's how. */
// The kinds by name only: the advice itself (HOW) is read inside the development warning, so a production build
// leaves its text out.
export const NAME_HOW = { field: 'field', group: 'group', label: 'label', title: 'title' } as const;
type NameHow = keyof typeof NAME_HOW;

const HOW: Record<NameHow, string> = {
  field: 'Put it in a Field with a label, or give it a <label htmlFor>, aria-label or aria-labelledby.',
  group: 'Put it in a Field group with a label, or give it aria-label or aria-labelledby.',
  label: 'Give it a label, or an aria-label.',
  title: 'Give it a title, or aria-label or aria-labelledby.',
};
