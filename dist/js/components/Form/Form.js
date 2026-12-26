"use client";

// src/components/Form/Form.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, useLatest, useMergedRef } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { FormErrorsContext, FormSubmittingContext } from "../../internal/formErrors.js";
import { getPath, issueKey, merge, pathKey, readFlat, same, stamp, toNested } from "../../internal/formValues.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { problemText } from "../../internal/validity.js";
import { byId } from "../../internal/root.js";
import { en as inputWords } from "../Input/labels.js";
import { en as errorWords } from "../ErrorBoundary/labels.js";
import { Alert } from "../Alert/Alert.js";
import { ErrorSummary } from "../ErrorSummary/ErrorSummary.js";
import { en as words } from "./labels.js";
var START = {
  shown: {},
  server: {},
  checking: /* @__PURE__ */ new Set(),
  failed: false,
  version: 0,
  message: null,
  submitting: false,
  submitCount: 0,
  dirty: false,
  draftSavedAt: null
};
var shows = (m) => m != null && m !== false && m !== "";
var has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
var at = (o, k) => o && has(o, k) ? o[k] : void 0;
var without = (o, k) => {
  if (!has(o, k)) return o;
  const n = {
    ...o
  };
  delete n[k];
  return n;
};
var keyed = (errors) => {
  const out = {};
  for (const [k, v] of Object.entries(errors || {})) if (shows(v)) out[pathKey(k)] = v;
  return out;
};
var draftKey = (key) => "serupa-form-draft:" + key;
var SERVER = "\0server";
var never = () => () => {
};
function readDraft(key) {
  if (!key) return null;
  try {
    return window.localStorage.getItem(draftKey(key));
  } catch {
    return null;
  }
}
function parseDraft(raw) {
  if (!raw || raw === SERVER) return null;
  let saved = null;
  try {
    saved = JSON.parse(raw);
  } catch {
    return null;
  }
  const values = saved && typeof saved === "object" ? saved.values : null;
  return values && typeof values === "object" ? values : null;
}
var DRAFT_WAIT = 600;
var CHECK_WAIT = 500;
function ownName(c, form) {
  for (let n = c.closest("[data-component]"); n && n !== form && form.contains(n); n = n.parentElement && n.parentElement.closest("[data-component]")) {
    const own = n.querySelector(':scope > input[type="hidden"][name]');
    if (own) return own.name;
  }
  return "";
}
var failedForms = {
  count: 0,
  before: ""
};
var afterServer = (s, server) => server === s.server ? {} : {
  server,
  failed: s.failed && Object.keys(s.shown).length + Object.keys(server).length > 0
};
var FormContext = /* @__PURE__ */ React.createContext(null);
var FormInternals = /* @__PURE__ */ React.createContext(null);
function FormRender(t0) {
  const $ = _c(196);
  let checks;
  let children;
  let className;
  let defaultValues;
  let draft;
  let errors;
  let message;
  let onEdit;
  let onSubmit;
  let onUnsavedChanges;
  let ref;
  let rest;
  let schema;
  let summary;
  let warnUnsaved;
  if ($[0] !== t0) {
    ({
      ref,
      schema,
      defaultValues,
      onSubmit,
      checks,
      errors,
      message,
      draft,
      warnUnsaved,
      summary,
      onUnsavedChanges,
      onEdit,
      className,
      children,
      ...rest
    } = t0);
    $[0] = t0;
    $[1] = checks;
    $[2] = children;
    $[3] = className;
    $[4] = defaultValues;
    $[5] = draft;
    $[6] = errors;
    $[7] = message;
    $[8] = onEdit;
    $[9] = onSubmit;
    $[10] = onUnsavedChanges;
    $[11] = ref;
    $[12] = rest;
    $[13] = schema;
    $[14] = summary;
    $[15] = warnUnsaved;
  } else {
    checks = $[1];
    children = $[2];
    className = $[3];
    defaultValues = $[4];
    draft = $[5];
    errors = $[6];
    message = $[7];
    onEdit = $[8];
    onSubmit = $[9];
    onUnsavedChanges = $[10];
    ref = $[11];
    rest = $[12];
    schema = $[13];
    summary = $[14];
    warnUnsaved = $[15];
  }
  const sds = useSettings(words);
  const say = useSettings(inputWords).labels.invalidValue;
  const submitFailed = useSettings(errorWords).labels.errorTitle;
  const locale = useLocale();
  let t1;
  if ($[16] !== errors || $[17] !== message) {
    t1 = () => {
      const server = keyed(errors);
      return {
        ...START,
        server,
        failed: Object.keys(server).length > 0,
        message: shows(message) ? message : null
      };
    };
    $[16] = errors;
    $[17] = message;
    $[18] = t1;
  } else {
    t1 = $[18];
  }
  const [st, setSt] = React.useState(t1);
  let t2;
  if ($[19] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = (f) => setSt((s) => {
      const p = f(s);
      return p ? {
        ...s,
        ...p
      } : s;
    });
    $[19] = t2;
  } else {
    t2 = $[19];
  }
  const patch = t2;
  let t3;
  if ($[20] !== checks || $[21] !== draft || $[22] !== locale || $[23] !== onEdit || $[24] !== onSubmit || $[25] !== say || $[26] !== schema || $[27] !== submitFailed || $[28] !== summary) {
    t3 = {
      schema,
      onSubmit,
      checks,
      onEdit,
      say,
      submitFailed,
      locale,
      draft,
      summary
    };
    $[20] = checks;
    $[21] = draft;
    $[22] = locale;
    $[23] = onEdit;
    $[24] = onSubmit;
    $[25] = say;
    $[26] = schema;
    $[27] = submitFailed;
    $[28] = summary;
    $[29] = t3;
  } else {
    t3 = $[29];
  }
  const latestRef = useLatest(t3);
  const form = React.useRef(null);
  let t4;
  if ($[30] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t4 = (n) => {
      form.current = n;
    };
    $[30] = t4;
  } else {
    t4 = $[30];
  }
  const mergedRef = useMergedRef(ref, t4);
  let t5;
  if ($[31] !== errors || $[32] !== message) {
    t5 = {
      errors,
      message
    };
    $[31] = errors;
    $[32] = message;
    $[33] = t5;
  } else {
    t5 = $[33];
  }
  const [given, setGiven] = React.useState(t5);
  if (given.errors !== errors || given.message !== message) {
    setGiven({
      errors,
      message
    });
    const server_0 = keyed(errors);
    setSt((s_0) => ({
      ...s_0,
      server: server_0,
      failed: Object.keys(s_0.shown).length + Object.keys(server_0).length > 0,
      version: s_0.version + 1,
      message: shows(message) ? message : null
    }));
  }
  let t6;
  if ($[34] !== draft) {
    t6 = () => readDraft(draft);
    $[34] = draft;
    $[35] = t6;
  } else {
    t6 = $[35];
  }
  const stored = React.useSyncExternalStore(never, t6, _temp);
  const [taken, setTaken] = React.useState(stored);
  const [discards, setDiscards] = React.useState(0);
  if (taken === SERVER && stored !== SERVER) {
    setTaken(stored);
  }
  const [draftWas, setDraftWas] = React.useState(draft);
  if (draftWas !== draft) {
    setDraftWas(draft);
    setTaken(stored);
    setDiscards(_temp2);
  }
  let t7;
  if ($[36] !== taken) {
    t7 = parseDraft(taken);
    $[36] = taken;
    $[37] = t7;
  } else {
    t7 = $[37];
  }
  const restored = t7;
  const generation = (taken === SERVER ? "s" : "c") + discards;
  let t8;
  if ($[38] !== defaultValues || $[39] !== restored) {
    t8 = restored ? merge(defaultValues || {}, toNested(restored)) : defaultValues || {};
    $[38] = defaultValues;
    $[39] = restored;
    $[40] = t8;
  } else {
    t8 = $[40];
  }
  const defaults = t8;
  const latestDefaultsRef = useLatest(defaults);
  let t9;
  if ($[41] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = /* @__PURE__ */ new Map();
    $[41] = t9;
  } else {
    t9 = $[41];
  }
  let t10;
  let t11;
  let t12;
  let t13;
  let t14;
  let t15;
  let t16;
  if ($[42] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t10 = {};
    t11 = /* @__PURE__ */ new Set();
    t12 = /* @__PURE__ */ new Map();
    t13 = /* @__PURE__ */ new Map();
    t14 = /* @__PURE__ */ new Map();
    t15 = /* @__PURE__ */ new Set();
    t16 = {};
    $[42] = t10;
    $[43] = t11;
    $[44] = t12;
    $[45] = t13;
    $[46] = t14;
    $[47] = t15;
    $[48] = t16;
  } else {
    t10 = $[42];
    t11 = $[43];
    t12 = $[44];
    t13 = $[45];
    t14 = $[46];
    t15 = $[47];
    t16 = $[48];
  }
  let t17;
  if ($[49] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = {
      flat: t9,
      baseline: null,
      issues: t10,
      eager: t11,
      found: t12,
      running: t13,
      waits: t14,
      listeners: t15,
      nested: t16,
      read: false,
      gone: /* @__PURE__ */ new Set(),
      queued: false,
      draftTimer: 0,
      wasReset: false,
      submitting: false,
      run: 0,
      errorsSet: false
    };
    $[49] = t17;
  } else {
    t17 = $[49];
  }
  const live = React.useRef(t17);
  let t18;
  if ($[50] !== latestRef) {
    t18 = async (flat) => {
      const L = latestRef.current;
      const nested = toNested(flat);
      const issues = {};
      let output = nested;
      if (L.schema) {
        const r = await L.schema["~standard"].validate(nested);
        if (r.issues) {
          for (const i of r.issues) {
            const k = issueKey(i.path);
            if (!has(issues, k)) {
              issues[k] = i.message;
            }
          }
        } else {
          output = r.value;
        }
      }
      const el = form.current;
      if (el) {
        for (const c of Array.from(el.elements)) {
          if (!c.willValidate || c.validity.valid || c.validity.customError) {
            continue;
          }
          const name = c.name || ownName(c, el);
          if (!name) {
            continue;
          }
          const k_0 = pathKey(name);
          if (!has(issues, k_0)) {
            issues[k_0] = problemText(c, L.say, L.locale) || c.validationMessage;
          }
        }
      }
      live.current.issues = issues;
      return {
        issues,
        output
      };
    };
    $[50] = latestRef;
    $[51] = t18;
  } else {
    t18 = $[51];
  }
  const validate = t18;
  let t19;
  if ($[52] !== latestRef) {
    t19 = (k_1, flat_0) => {
      const fn = at(latestRef.current.checks, k_1);
      if (!fn) {
        return null;
      }
      const L_0 = live.current;
      const value = flat_0.get(k_1);
      const v = stamp(value);
      const known = L_0.found.get(k_1);
      if (known && known.value === v) {
        return Promise.resolve(known.message);
      }
      const now = L_0.running.get(k_1);
      if (now && now.value === v) {
        return now.done;
      }
      if (now) {
        now.abort.abort();
      }
      const abort = new AbortController();
      const done = Promise.resolve().then(() => fn(value, {
        values: toNested(flat_0),
        signal: abort.signal
      })).then(_temp3, _temp4);
      L_0.running.set(k_1, {
        value: v,
        done,
        abort
      });
      patch((s_1) => s_1.checking.has(k_1) ? null : {
        checking: new Set(s_1.checking).add(k_1)
      });
      done.then((message_0) => {
        if (abort.signal.aborted) {
          return;
        }
        L_0.running.delete(k_1);
        L_0.found.set(k_1, {
          value: v,
          message: message_0
        });
        patch((s_2) => {
          const c_0 = new Set(s_2.checking);
          c_0.delete(k_1);
          return {
            checking: c_0
          };
        });
      });
      return done;
    };
    $[52] = latestRef;
    $[53] = t19;
  } else {
    t19 = $[53];
  }
  const check = t19;
  let t20;
  if ($[54] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t20 = (keys, flat_1) => {
      const L_1 = live.current;
      const next = {};
      const gone = [];
      for (const k_2 of keys) {
        const own = at(L_1.issues, k_2);
        if (shows(own)) {
          next[k_2] = own;
          L_1.eager.add(k_2);
          continue;
        }
        const known_0 = L_1.found.get(k_2);
        if (known_0 && known_0.value === stamp(flat_1.get(k_2)) && shows(known_0.message)) {
          next[k_2] = known_0.message;
          L_1.eager.add(k_2);
          continue;
        }
        gone.push(k_2);
      }
      patch((s_3) => {
        let shown = s_3.shown;
        for (const k_3 of gone) {
          shown = without(shown, k_3);
        }
        for (const [k_4, m_0] of Object.entries(next)) {
          if (shown[k_4] !== m_0) {
            shown = {
              ...shown,
              [k_4]: m_0
            };
          }
        }
        return shown === s_3.shown ? null : {
          shown,
          failed: s_3.failed && Object.keys(shown).length + Object.keys(s_3.server).length > 0
        };
      });
    };
    $[54] = t20;
  } else {
    t20 = $[54];
  }
  const showFor = t20;
  let t21;
  if ($[55] !== check || $[56] !== latestRef || $[57] !== validate) {
    t21 = async (keys_0, wait) => {
      const L_2 = live.current;
      const run = L_2.run = L_2.run + 1;
      const flat_2 = L_2.flat;
      try {
        await validate(flat_2);
      } catch {
        return;
      }
      if (run !== L_2.run) {
        return;
      }
      showFor(keys_0, flat_2);
      for (const k_5 of keys_0) {
        window.clearTimeout(L_2.waits.get(k_5));
        L_2.waits.delete(k_5);
        if (shows(at(L_2.issues, k_5)) || !at(latestRef.current.checks, k_5)) {
          continue;
        }
        const known_1 = L_2.found.get(k_5);
        if (known_1 && known_1.value === stamp(flat_2.get(k_5))) {
          continue;
        }
        L_2.waits.set(k_5, window.setTimeout(() => {
          const p_0 = check(k_5, L_2.flat);
          if (p_0) {
            p_0.then(() => showFor([k_5], L_2.flat));
          }
        }, wait));
      }
    };
    $[55] = check;
    $[56] = latestRef;
    $[57] = validate;
    $[58] = t21;
  } else {
    t21 = $[58];
  }
  const recheck = t21;
  let t22;
  if ($[59] !== latestRef) {
    t22 = () => {
      const L_3 = live.current;
      const key = latestRef.current.draft;
      const el_0 = form.current;
      if (!key || !el_0) {
        return;
      }
      window.clearTimeout(L_3.draftTimer);
      L_3.draftTimer = window.setTimeout(() => {
        const secret = new Set(Array.from(el_0.querySelectorAll('input[type=password], [autocomplete~="current-password"], [autocomplete~="new-password"], [autocomplete^="cc-"], [autocomplete*=" cc-"], [autocomplete~="one-time-code"]'), _temp5));
        const keep = {};
        L_3.flat.forEach((v_0, k_6) => {
          if (!secret.has(k_6) && !(typeof File !== "undefined" && (v_0 instanceof File || Array.isArray(v_0) && v_0.some(_temp6)))) {
            keep[k_6] = v_0;
          }
        });
        try {
          window.localStorage.setItem(draftKey(key), JSON.stringify({
            at: Date.now(),
            values: keep
          }));
        } catch {
          return;
        }
        patch(_temp7);
      }, DRAFT_WAIT);
    };
    $[59] = latestRef;
    $[60] = t22;
  } else {
    t22 = $[60];
  }
  const saveDraft = t22;
  let t23;
  if ($[61] !== latestRef || $[62] !== recheck || $[63] !== saveDraft) {
    t23 = () => {
      const L_4 = live.current;
      if (L_4.queued) {
        return;
      }
      L_4.queued = true;
      queueMicrotask(() => {
        L_4.queued = false;
        const el_1 = form.current;
        if (!el_1 || !el_1.isConnected) {
          return;
        }
        const prev = L_4.flat;
        const flat_3 = readFlat(el_1);
        L_4.flat = flat_3;
        const moved = /* @__PURE__ */ new Set();
        flat_3.forEach((v_1, k_7) => {
          if (!prev.has(k_7) || !same(prev.get(k_7), v_1)) {
            moved.add(k_7);
          }
        });
        prev.forEach((_, k_8) => {
          if (!flat_3.has(k_8)) {
            moved.add(k_8);
            L_4.gone.add(k_8);
          }
        });
        const first = !L_4.read;
        if (first) {
          L_4.read = true;
          L_4.baseline = stamp(flat_3);
        }
        if (!moved.size) {
          return;
        }
        L_4.nested = toNested(flat_3);
        L_4.listeners.forEach(_temp8);
        const dirty = stamp(flat_3) !== L_4.baseline;
        patch((s_4) => {
          let server_1 = s_4.server;
          for (const k_9 of moved) {
            if (prev.has(k_9) && flat_3.has(k_9)) {
              server_1 = without(server_1, k_9);
            }
          }
          return server_1 === s_4.server && dirty === s_4.dirty ? null : {
            ...afterServer(s_4, server_1),
            dirty
          };
        });
        const cb = latestRef.current.onEdit;
        if (cb && !first) {
          cb(L_4.nested);
        }
        if (L_4.eager.size) {
          recheck(Array.from(L_4.eager), CHECK_WAIT);
        }
        if (!first && !L_4.wasReset) {
          saveDraft();
        }
      });
    };
    $[61] = latestRef;
    $[62] = recheck;
    $[63] = saveDraft;
    $[64] = t23;
  } else {
    t23 = $[64];
  }
  const changed = t23;
  let t24;
  if ($[65] !== changed) {
    t24 = () => {
      const el_2 = form.current;
      if (!el_2) {
        return;
      }
      changed();
      const watch = new MutationObserver(changed);
      watch.observe(el_2, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["value", "disabled", "name"]
      });
      const L_5 = live.current;
      return () => {
        watch.disconnect();
        L_5.waits.forEach(_temp9);
        window.clearTimeout(L_5.draftTimer);
        L_5.running.forEach(_temp0);
      };
    };
    $[65] = changed;
    $[66] = t24;
  } else {
    t24 = $[66];
  }
  let t25;
  if ($[67] !== changed || $[68] !== generation) {
    t25 = [changed, generation];
    $[67] = changed;
    $[68] = generation;
    $[69] = t25;
  } else {
    t25 = $[69];
  }
  React.useEffect(t24, t25);
  let t26;
  if ($[70] !== recheck) {
    t26 = (e) => {
      const t_0 = e.target;
      const root = t_0.closest('[data-component="field"]') || t_0;
      const named2 = t_0.name ? [t_0] : Array.from(root.querySelectorAll("[name]"));
      const keys_1 = named2.filter((c_2) => c_2.form === form.current).map(_temp1);
      if (!keys_1.length) {
        return;
      }
      window.setTimeout(() => {
        const doc = root.ownerDocument;
        if (root !== t_0 && (root.contains(doc.activeElement) || root.querySelector('[aria-expanded="true"]'))) {
          return;
        }
        recheck(keys_1, 0);
      });
    };
    $[70] = recheck;
    $[71] = t26;
  } else {
    t26 = $[71];
  }
  const left = t26;
  const first_0 = React.useRef(false);
  let t27;
  if ($[72] !== latestRef) {
    t27 = (issues_0, keys_2) => {
      const L_6 = live.current;
      const shown_0 = {};
      for (const [k_10, m_1] of Object.entries(issues_0)) {
        if (k_10 && shows(m_1) && (!keys_2 || keys_2.indexOf(k_10) >= 0)) {
          shown_0[k_10] = m_1;
          L_6.eager.add(k_10);
        }
      }
      first_0.current = latestRef.current.summary === false;
      const rest_0 = (s_5) => {
        let o = s_5.shown;
        for (const k_11 of keys_2 || []) {
          o = without(o, k_11);
        }
        return o;
      };
      patch((s_6) => ({
        shown: keys_2 ? {
          ...rest_0(s_6),
          ...shown_0
        } : shown_0,
        failed: true,
        version: s_6.version + 1,
        message: keys_2 ? s_6.message : issues_0[""] || null
      }));
    };
    $[72] = latestRef;
    $[73] = t27;
  } else {
    t27 = $[73];
  }
  const fail = t27;
  let t28;
  if ($[74] !== check || $[75] !== latestRef || $[76] !== validate) {
    t28 = async (flat_4, keys_3) => {
      const res = await validate(flat_4);
      const issues_1 = {
        ...res.issues
      };
      const names = Object.keys(latestRef.current.checks || {}).filter((k_12) => flat_4.has(k_12) && !shows(at(issues_1, k_12)) && (!keys_3 || keys_3.indexOf(k_12) >= 0));
      const answers = await Promise.all(names.map((k_13) => Promise.resolve(check(k_13, flat_4))));
      names.forEach((k_14, i_0) => {
        if (shows(answers[i_0])) {
          issues_1[k_14] = answers[i_0];
        }
      });
      const bad = Object.keys(issues_1).filter((k_15) => shows(issues_1[k_15]) && (!keys_3 || keys_3.indexOf(k_15) >= 0));
      return {
        issues: issues_1,
        output: res.output,
        ok: !bad.length
      };
    };
    $[74] = check;
    $[75] = latestRef;
    $[76] = validate;
    $[77] = t28;
  } else {
    t28 = $[77];
  }
  const everything = t28;
  const submit = async () => {
    const L_7 = live.current;
    const el_3 = form.current;
    if (!el_3 || L_7.submitting) {
      return;
    }
    L_7.submitting = true;
    const flat_5 = readFlat(el_3);
    L_7.flat = flat_5;
    patch(_temp10);
    await (async () => {
      const res_0 = await everything(flat_5);
      if (!res_0.ok) {
        fail(res_0.issues);
        return;
      }
      patch(_temp11);
      const send = latestRef.current.onSubmit;
      L_7.errorsSet = false;
      const answer = send ? await send(res_0.output, handleRef.current) : void 0;
      if (L_7.errorsSet) {
        return;
      }
      if (answer && (shows(answer.message) || Object.keys(keyed(answer.errors)).length)) {
        const server_2 = keyed(answer.errors);
        patch((s_8) => ({
          server: server_2,
          failed: Object.keys(server_2).length > 0,
          version: s_8.version + 1,
          message: answer.message ?? null
        }));
        return;
      }
      L_7.baseline = stamp(form.current ? readFlat(form.current) : L_7.flat);
      patch(_temp12);
      const key_0 = latestRef.current.draft;
      if (key_0) {
        window.clearTimeout(L_7.draftTimer);
        try {
          window.localStorage.removeItem(draftKey(key_0));
        } catch {
        }
      }
    })().catch((err) => {
      const msg = err instanceof Error && err.message ? err.message : submitFailed;
      patch((s_9) => ({
        failed: true,
        version: s_9.version + 1,
        message: msg
      }));
    }).finally(() => {
      L_7.submitting = false;
      patch(_temp13);
    });
  };
  const onFormSubmit = (e_0) => {
    if (e_0.target !== e_0.currentTarget) {
      return;
    }
    e_0.preventDefault();
    submit();
  };
  let t29;
  if ($[78] !== changed || $[79] !== latestRef || $[80] !== taken) {
    t29 = () => {
      const L_8 = live.current;
      L_8.run = L_8.run + 1;
      L_8.eager.clear();
      L_8.found.clear();
      L_8.issues = {};
      L_8.waits.forEach(_temp14);
      L_8.waits.clear();
      L_8.running.forEach(_temp15);
      L_8.running.clear();
      window.clearTimeout(L_8.draftTimer);
      L_8.wasReset = true;
      const key_1 = latestRef.current.draft;
      const came = taken !== SERVER ? taken : null;
      if (key_1) {
        try {
          if (came) {
            window.localStorage.setItem(draftKey(key_1), came);
          } else {
            window.localStorage.removeItem(draftKey(key_1));
          }
        } catch {
        }
      }
      patch(_temp16);
      window.setTimeout(() => {
        changed();
        queueMicrotask(() => {
          L_8.wasReset = false;
        });
      });
    };
    $[78] = changed;
    $[79] = latestRef;
    $[80] = taken;
    $[81] = t29;
  } else {
    t29 = $[81];
  }
  const onFormReset = t29;
  let t30;
  if ($[82] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t30 = /* @__PURE__ */ new Map();
    $[82] = t30;
  } else {
    t30 = $[82];
  }
  const ids = React.useRef(t30);
  const [placed, setPlaced] = React.useState(0);
  let t31;
  if ($[83] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t31 = (name_0, id) => {
      const k_16 = pathKey(name_0);
      const m_2 = ids.current;
      if (m_2.get(k_16) !== id) {
        m_2.set(k_16, id);
        setPlaced(_temp17);
      }
      return () => {
        if (m_2.get(k_16) === id) {
          m_2.delete(k_16);
          setPlaced(_temp18);
        }
      };
    };
    $[83] = t31;
  } else {
    t31 = $[83];
  }
  const place = t31;
  let t32;
  if ($[84] !== st.server || $[85] !== st.shown) {
    t32 = () => {
      const el_4 = form.current;
      const all = {
        ...st.server,
        ...st.shown
      };
      const where = (k_17) => {
        const id_0 = ids.current.get(k_17);
        const byName = el_4 ? Array.from(el_4.elements).find((c_4) => c_4.name && pathKey(c_4.name) === k_17) : void 0;
        return (id_0 && el_4 ? byId(el_4, id_0) : null) || byName || null;
      };
      const rows = Object.keys(all).filter((k_18) => k_18 && shows(all[k_18])).map((k_19) => {
        const at$0 = where(k_19);
        return {
          name: k_19,
          at: at$0,
          field: at$0 && at$0.id || ids.current.get(k_19) || k_19,
          message: all[k_19]
        };
      });
      rows.sort(_temp19);
      return rows.map(_temp20);
    };
    $[84] = st.server;
    $[85] = st.shown;
    $[86] = t32;
  } else {
    t32 = $[86];
  }
  const list = t32;
  let t33;
  if ($[87] !== list || $[88] !== st.failed) {
    t33 = () => {
      if (!first_0.current || !st.failed) {
        return;
      }
      first_0.current = false;
      const top = list()[0];
      const el_5 = form.current;
      const to = top && el_5 ? byId(el_5, top.field) : null;
      if (!to) {
        return;
      }
      let hid = false;
      for (let h; h = to.closest("[hidden=until-found]"); hid = true) {
        h.dispatchEvent(new Event("beforematch"));
        h.removeAttribute("hidden");
      }
      if (hid) {
        setTimeout(() => to.focus());
      } else {
        to.focus();
      }
    };
    $[87] = list;
    $[88] = st.failed;
    $[89] = t33;
  } else {
    t33 = $[89];
  }
  React.useEffect(t33);
  let t34;
  if ($[90] !== sds.labels) {
    t34 = sds.labels.formErrorTitle("");
    $[90] = sds.labels;
    $[91] = t34;
  } else {
    t34 = $[91];
  }
  const prefix = t34;
  let t35;
  let t36;
  if ($[92] !== prefix || $[93] !== sds.labels || $[94] !== st.failed) {
    t35 = () => {
      if (!st.failed || typeof document === "undefined") {
        return;
      }
      failedForms.count = failedForms.count + 1;
      if (failedForms.count === 1) {
        failedForms.before = document.title;
        if (!failedForms.before.startsWith(prefix)) {
          document.title = sds.labels.formErrorTitle(failedForms.before);
        }
      }
      return () => {
        failedForms.count = failedForms.count - 1;
        if (failedForms.count === 0 && document.title === sds.labels.formErrorTitle(failedForms.before)) {
          document.title = failedForms.before;
        }
      };
    };
    t36 = [st.failed, prefix, sds.labels];
    $[92] = prefix;
    $[93] = sds.labels;
    $[94] = st.failed;
    $[95] = t35;
    $[96] = t36;
  } else {
    t35 = $[95];
    t36 = $[96];
  }
  React.useEffect(t35, t36);
  const tellDirty = useLatest(onUnsavedChanges);
  const toldDirty = React.useRef(false);
  let t37;
  let t38;
  if ($[97] !== st.dirty || $[98] !== tellDirty) {
    t37 = () => {
      if (toldDirty.current === st.dirty) {
        return;
      }
      toldDirty.current = st.dirty;
      if (tellDirty.current) {
        tellDirty.current(st.dirty);
      }
    };
    t38 = [st.dirty, tellDirty];
    $[97] = st.dirty;
    $[98] = tellDirty;
    $[99] = t37;
    $[100] = t38;
  } else {
    t37 = $[99];
    t38 = $[100];
  }
  React.useEffect(t37, t38);
  let t39;
  let t40;
  if ($[101] !== st.dirty || $[102] !== st.submitting || $[103] !== warnUnsaved) {
    t39 = () => {
      if (!warnUnsaved || !st.dirty || st.submitting) {
        return;
      }
      const ask = _temp21;
      window.addEventListener("beforeunload", ask);
      return () => {
        window.removeEventListener("beforeunload", ask);
      };
    };
    t40 = [warnUnsaved, st.dirty, st.submitting];
    $[101] = st.dirty;
    $[102] = st.submitting;
    $[103] = warnUnsaved;
    $[104] = t39;
    $[105] = t40;
  } else {
    t39 = $[104];
    t40 = $[105];
  }
  React.useEffect(t39, t40);
  let t41;
  if ($[106] !== st.server || $[107] !== st.shown) {
    t41 = (name_2) => {
      const k_20 = pathKey(name_2);
      const a_0 = at(st.shown, k_20);
      const b_0 = at(st.server, k_20);
      return shows(a_0) ? a_0 : shows(b_0) ? b_0 : null;
    };
    $[106] = st.server;
    $[107] = st.shown;
    $[108] = t41;
  } else {
    t41 = $[108];
  }
  let t42;
  if ($[109] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t42 = (name_3) => {
      const k_21 = pathKey(name_3);
      patch((s_11) => has(s_11.server, k_21) ? afterServer(s_11, without(s_11.server, k_21)) : null);
    };
    $[109] = t42;
  } else {
    t42 = $[109];
  }
  let t43;
  if ($[110] !== list || $[111] !== st.failed) {
    t43 = () => st.failed ? list() : [];
    $[110] = list;
    $[111] = st.failed;
    $[112] = t43;
  } else {
    t43 = $[112];
  }
  let t44;
  if ($[113] !== sds.labels.formChecking || $[114] !== st.checking) {
    t44 = (name_4) => st.checking.has(pathKey(name_4)) ? sds.labels.formChecking : null;
    $[113] = sds.labels.formChecking;
    $[114] = st.checking;
    $[115] = t44;
  } else {
    t44 = $[115];
  }
  let t45;
  if ($[116] !== defaults) {
    t45 = (name_5) => {
      const k_22 = pathKey(name_5);
      const L_9 = live.current;
      return !L_9.read || L_9.flat.has(k_22) || !L_9.gone.has(k_22) ? getPath(defaults, k_22) : void 0;
    };
    $[116] = defaults;
    $[117] = t45;
  } else {
    t45 = $[117];
  }
  let t46;
  if ($[118] !== placed || $[119] !== st.version || $[120] !== t41 || $[121] !== t43 || $[122] !== t44 || $[123] !== t45) {
    t46 = {
      message: t41,
      clear: t42,
      place,
      list: t43,
      placed,
      version: st.version,
      checking: t44,
      defaultValue: t45
    };
    $[118] = placed;
    $[119] = st.version;
    $[120] = t41;
    $[121] = t43;
    $[122] = t44;
    $[123] = t45;
    $[124] = t46;
  } else {
    t46 = $[124];
  }
  const errorsValue = t46;
  let t47;
  if ($[125] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t47 = () => toNested(form.current ? readFlat(form.current) : live.current.flat);
    $[125] = t47;
  } else {
    t47 = $[125];
  }
  let t48;
  if ($[126] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t48 = (errs, message_2) => {
      const server_3 = keyed(errs);
      if (Object.keys(server_3).length || shows(message_2)) {
        live.current.errorsSet = true;
      }
      patch((s_12) => ({
        server: server_3,
        failed: Object.keys(s_12.shown).length + Object.keys(server_3).length > 0,
        version: s_12.version + 1,
        message: message_2 ?? null
      }));
    };
    $[126] = t48;
  } else {
    t48 = $[126];
  }
  let t49;
  if ($[127] !== everything || $[128] !== fail || $[129] !== st.shown) {
    t49 = async (names_0) => {
      const el_6 = form.current;
      if (!el_6) {
        return true;
      }
      const flat_6 = readFlat(el_6);
      const keys_4 = names_0 ? names_0.map(pathKey) : void 0;
      live.current.flat = flat_6;
      const res_1 = await everything(flat_6, keys_4);
      if (res_1.ok) {
        showFor(keys_4 || Object.keys(st.shown), flat_6);
        return true;
      }
      fail(res_1.issues, keys_4);
      return false;
    };
    $[127] = everything;
    $[128] = fail;
    $[129] = st.shown;
    $[130] = t49;
  } else {
    t49 = $[130];
  }
  let t50;
  let t51;
  if ($[131] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t50 = () => {
      if (form.current) {
        form.current.requestSubmit();
      }
    };
    t51 = () => {
      if (form.current) {
        form.current.reset();
      }
    };
    $[131] = t50;
    $[132] = t51;
  } else {
    t50 = $[131];
    t51 = $[132];
  }
  let t52;
  if ($[133] !== latestRef) {
    t52 = () => {
      const key_2 = latestRef.current.draft;
      if (key_2) {
        window.clearTimeout(live.current.draftTimer);
        try {
          window.localStorage.removeItem(draftKey(key_2));
        } catch {
        }
      }
      const L_10 = live.current;
      L_10.read = false;
      L_10.flat = /* @__PURE__ */ new Map();
      L_10.gone.clear();
      L_10.eager.clear();
      L_10.found.clear();
      L_10.issues = {};
      setTaken(null);
      setDiscards(_temp22);
      patch(_temp23);
    };
    $[133] = latestRef;
    $[134] = t52;
  } else {
    t52 = $[134];
  }
  const t53 = restored != null;
  let t54;
  if ($[135] !== defaults || $[136] !== st.dirty || $[137] !== st.draftSavedAt || $[138] !== st.submitCount || $[139] !== st.submitting || $[140] !== t49 || $[141] !== t52 || $[142] !== t53) {
    t54 = {
      values: t47,
      defaults,
      setErrors: t48,
      validate: t49,
      submit: t50,
      reset: t51,
      discardDraft: t52,
      dirty: st.dirty,
      submitting: st.submitting,
      submitCount: st.submitCount,
      draftSavedAt: st.draftSavedAt,
      draftRestored: t53
    };
    $[135] = defaults;
    $[136] = st.dirty;
    $[137] = st.draftSavedAt;
    $[138] = st.submitCount;
    $[139] = st.submitting;
    $[140] = t49;
    $[141] = t52;
    $[142] = t53;
    $[143] = t54;
  } else {
    t54 = $[143];
  }
  const handle = t54;
  const handleRef = useLatest(handle);
  handleRef;
  let t55;
  if ($[144] !== handleRef) {
    t55 = {
      show: (keys_5) => handleRef.current.validate(keys_5)
    };
    $[144] = handleRef;
    $[145] = t55;
  } else {
    t55 = $[145];
  }
  const internals = t55;
  let t56;
  if ($[146] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t56 = (f_2) => {
      live.current.listeners.add(f_2);
      return () => {
        live.current.listeners.delete(f_2);
      };
    };
    $[146] = t56;
  } else {
    t56 = $[146];
  }
  let t57;
  if ($[147] !== latestDefaultsRef) {
    t57 = {
      subscribe: t56,
      get: (name_6) => live.current.read ? getPath(live.current.nested, pathKey(name_6)) : getPath(latestDefaultsRef.current, pathKey(name_6))
    };
    $[147] = latestDefaultsRef;
    $[148] = t57;
  } else {
    t57 = $[148];
  }
  const store = t57;
  let t58;
  if ($[149] !== className) {
    t58 = cn("srp-form", className);
    $[149] = className;
    $[150] = t58;
  } else {
    t58 = $[150];
  }
  const t59 = st.submitting || void 0;
  let t60;
  if ($[151] !== onFormReset || $[152] !== rest) {
    t60 = (e_2) => {
      rest.onReset?.(e_2);
      if (e_2.target === e_2.currentTarget && !e_2.defaultPrevented) {
        onFormReset();
      }
    };
    $[151] = onFormReset;
    $[152] = rest;
    $[153] = t60;
  } else {
    t60 = $[153];
  }
  let t61;
  let t62;
  if ($[154] !== changed || $[155] !== rest) {
    t61 = (e_3) => {
      rest.onInput?.(e_3);
      changed();
    };
    t62 = (e_4) => {
      rest.onChange?.(e_4);
      changed();
    };
    $[154] = changed;
    $[155] = rest;
    $[156] = t61;
    $[157] = t62;
  } else {
    t61 = $[156];
    t62 = $[157];
  }
  let t63;
  if ($[158] !== left || $[159] !== rest) {
    t63 = (e_5) => {
      rest.onBlur?.(e_5);
      left(e_5);
    };
    $[158] = left;
    $[159] = rest;
    $[160] = t63;
  } else {
    t63 = $[160];
  }
  let t64;
  if ($[161] !== st.message) {
    t64 = shows(st.message) ? /* @__PURE__ */ React.createElement(Alert, { tone: "danger", role: "alert", className: "srp-form__message" }, st.message) : null;
    $[161] = st.message;
    $[162] = t64;
  } else {
    t64 = $[162];
  }
  let t65;
  if ($[163] !== summary) {
    t65 = summary !== false ? /* @__PURE__ */ React.createElement(ErrorSummary, { className: "srp-form__summary" }) : null;
    $[163] = summary;
    $[164] = t65;
  } else {
    t65 = $[164];
  }
  let t66;
  if ($[165] !== children || $[166] !== generation) {
    t66 = /* @__PURE__ */ React.createElement(React.Fragment, { key: generation }, children);
    $[165] = children;
    $[166] = generation;
    $[167] = t66;
  } else {
    t66 = $[167];
  }
  let t67;
  if ($[168] !== st.submitting || $[169] !== t64 || $[170] !== t65 || $[171] !== t66) {
    t67 = /* @__PURE__ */ React.createElement(FormSubmittingContext.Provider, { value: st.submitting }, t64, t65, t66);
    $[168] = st.submitting;
    $[169] = t64;
    $[170] = t65;
    $[171] = t66;
    $[172] = t67;
  } else {
    t67 = $[172];
  }
  let t68;
  if ($[173] !== errorsValue || $[174] !== t67) {
    t68 = /* @__PURE__ */ React.createElement(FormErrorsContext.Provider, { value: errorsValue }, t67);
    $[173] = errorsValue;
    $[174] = t67;
    $[175] = t68;
  } else {
    t68 = $[175];
  }
  let t69;
  if ($[176] !== internals || $[177] !== t68) {
    t69 = /* @__PURE__ */ React.createElement(FormInternals.Provider, { value: internals }, t68);
    $[176] = internals;
    $[177] = t68;
    $[178] = t69;
  } else {
    t69 = $[178];
  }
  let t70;
  if ($[179] !== store || $[180] !== t69) {
    t70 = /* @__PURE__ */ React.createElement(StoreContext.Provider, { value: store }, t69);
    $[179] = store;
    $[180] = t69;
    $[181] = t70;
  } else {
    t70 = $[181];
  }
  let t71;
  if ($[182] !== handle || $[183] !== t70) {
    t71 = /* @__PURE__ */ React.createElement(FormContext.Provider, { value: handle }, t70);
    $[182] = handle;
    $[183] = t70;
    $[184] = t71;
  } else {
    t71 = $[184];
  }
  let t72;
  if ($[185] !== mergedRef || $[186] !== onFormSubmit || $[187] !== rest || $[188] !== t58 || $[189] !== t59 || $[190] !== t60 || $[191] !== t61 || $[192] !== t62 || $[193] !== t63 || $[194] !== t71) {
    t72 = /* @__PURE__ */ React.createElement("form", { noValidate: true, ...rest, ref: mergedRef, className: t58, "data-component": "form", "aria-busy": t59, onSubmit: onFormSubmit, onReset: t60, onInput: t61, onChange: t62, onBlur: t63 }, t71);
    $[185] = mergedRef;
    $[186] = onFormSubmit;
    $[187] = rest;
    $[188] = t58;
    $[189] = t59;
    $[190] = t60;
    $[191] = t61;
    $[192] = t62;
    $[193] = t63;
    $[194] = t71;
    $[195] = t72;
  } else {
    t72 = $[195];
  }
  return t72;
}
function _temp23() {
  return {
    shown: {},
    server: {},
    failed: false,
    dirty: false,
    draftSavedAt: null,
    message: null
  };
}
function _temp22(d_0) {
  return d_0 + 1;
}
function _temp21(e_1) {
  e_1.preventDefault();
  e_1.returnValue = "";
}
function _temp20(t0) {
  const {
    name: name_1,
    field,
    message: message_1
  } = t0;
  return {
    name: name_1,
    field,
    message: message_1
  };
}
function _temp19(a, b) {
  return a.at && b.at ? a.at.compareDocumentPosition(b.at) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1 : a.at ? -1 : b.at ? 1 : 0;
}
function _temp18(n_1) {
  return n_1 + 1;
}
function _temp17(n_0) {
  return n_0 + 1;
}
function _temp16() {
  return {
    shown: {},
    server: {},
    failed: false,
    message: null,
    checking: /* @__PURE__ */ new Set()
  };
}
function _temp15(r_1) {
  r_1.abort.abort();
}
function _temp14(t_1) {
  window.clearTimeout(t_1);
}
function _temp13(s_10) {
  return s_10.submitting ? {
    submitting: false
  } : null;
}
function _temp12() {
  return {
    dirty: false,
    draftSavedAt: null
  };
}
function _temp11() {
  return {
    shown: {},
    server: {},
    failed: false,
    submitting: true
  };
}
function _temp10(s_7) {
  return {
    submitCount: s_7.submitCount + 1,
    message: null
  };
}
function _temp1(c_3) {
  return pathKey(c_3.name);
}
function _temp0(r_0) {
  r_0.abort.abort();
}
function _temp9(t) {
  window.clearTimeout(t);
}
function _temp8(f_1) {
  f_1();
}
function _temp7() {
  return {
    draftSavedAt: Date.now()
  };
}
function _temp6(f_0) {
  return f_0 instanceof File;
}
function _temp5(c_1) {
  return pathKey(c_1.name);
}
function _temp4() {
  return null;
}
function _temp3(m) {
  return m;
}
function _temp2(d) {
  return d + 1;
}
function _temp() {
  return SERVER;
}
var StoreContext = /* @__PURE__ */ React.createContext(null);
var Form = /* @__PURE__ */ named("Form", FormRender);
function useForm() {
  const f = React.useContext(FormContext);
  if (!f) {
    throw new Error("useForm: call it inside a <Form>.");
  }
  return f;
}
function useFormValue(name) {
  const $ = _c(3);
  const store = React.useContext(StoreContext);
  if (!store) {
    throw new Error("useFormValue: call it inside a <Form>.");
  }
  let t0;
  if ($[0] !== name || $[1] !== store) {
    t0 = () => store.get(name);
    $[0] = name;
    $[1] = store;
    $[2] = t0;
  } else {
    t0 = $[2];
  }
  const get = t0;
  return React.useSyncExternalStore(store.subscribe, get, get);
}
export {
  Form,
  FormInternals,
  useForm,
  useFormValue
};
//# sourceMappingURL=Form.js.map
