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
var FormContext = /* @__PURE__ */ React.createContext(null);
var FormInternals = /* @__PURE__ */ React.createContext(null);
function FormRender(t0) {
  const $ = _c(176);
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
      failed: Object.keys(server_0).length > 0,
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
  if (taken === SERVER && stored !== SERVER) {
    setTaken(stored);
  }
  const [discards, setDiscards] = React.useState(0);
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
  if ($[42] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t10 = {
      flat: t9,
      baseline: null,
      issues: {},
      eager: /* @__PURE__ */ new Set(),
      found: /* @__PURE__ */ new Map(),
      running: /* @__PURE__ */ new Map(),
      waits: /* @__PURE__ */ new Map(),
      listeners: /* @__PURE__ */ new Set(),
      nested: {},
      read: false,
      queued: false,
      draftTimer: 0,
      submitting: false,
      run: 0
    };
    $[42] = t10;
  } else {
    t10 = $[42];
  }
  const live = React.useRef(t10);
  let t11;
  if ($[43] !== latestRef) {
    t11 = async (flat) => {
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
          if (!c.name || !c.willValidate || c.validity.valid || c.validity.customError) {
            continue;
          }
          const k_0 = pathKey(c.name);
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
    $[43] = latestRef;
    $[44] = t11;
  } else {
    t11 = $[44];
  }
  const validate = t11;
  let t12;
  if ($[45] !== latestRef) {
    t12 = (k_1, flat_0) => {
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
      })).then(_temp2, _temp3);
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
    $[45] = latestRef;
    $[46] = t12;
  } else {
    t12 = $[46];
  }
  const check = t12;
  let t13;
  if ($[47] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t13 = (keys, flat_1) => {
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
    $[47] = t13;
  } else {
    t13 = $[47];
  }
  const showFor = t13;
  let t14;
  if ($[48] !== check || $[49] !== latestRef || $[50] !== validate) {
    t14 = async (keys_0, wait) => {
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
        if (shows(at(L_2.issues, k_5)) || !at(latestRef.current.checks, k_5)) {
          continue;
        }
        const known_1 = L_2.found.get(k_5);
        if (known_1 && known_1.value === stamp(flat_2.get(k_5))) {
          continue;
        }
        window.clearTimeout(L_2.waits.get(k_5));
        L_2.waits.set(k_5, window.setTimeout(() => {
          const p_0 = check(k_5, L_2.flat);
          if (p_0) {
            p_0.then(() => showFor([k_5], L_2.flat));
          }
        }, wait));
      }
    };
    $[48] = check;
    $[49] = latestRef;
    $[50] = validate;
    $[51] = t14;
  } else {
    t14 = $[51];
  }
  const recheck = t14;
  let t15;
  if ($[52] !== latestRef) {
    t15 = () => {
      const L_3 = live.current;
      const key = latestRef.current.draft;
      const el_0 = form.current;
      if (!key || !el_0) {
        return;
      }
      window.clearTimeout(L_3.draftTimer);
      L_3.draftTimer = window.setTimeout(() => {
        const secret = new Set(Array.from(el_0.querySelectorAll('input[type=password], [autocomplete~="current-password"], [autocomplete~="new-password"], [autocomplete^="cc-"], [autocomplete~="one-time-code"]'), _temp4));
        const keep = {};
        L_3.flat.forEach((v_0, k_6) => {
          if (!secret.has(k_6) && !(typeof File !== "undefined" && (v_0 instanceof File || Array.isArray(v_0) && v_0.some(_temp5)))) {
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
        patch(_temp6);
      }, DRAFT_WAIT);
    };
    $[52] = latestRef;
    $[53] = t15;
  } else {
    t15 = $[53];
  }
  const saveDraft = t15;
  let t16;
  if ($[54] !== latestRef || $[55] !== recheck || $[56] !== saveDraft) {
    t16 = () => {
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
        L_4.listeners.forEach(_temp7);
        const dirty = stamp(flat_3) !== L_4.baseline;
        patch((s_4) => {
          let server_1 = s_4.server;
          for (const k_9 of moved) {
            if (prev.has(k_9) && flat_3.has(k_9)) {
              server_1 = without(server_1, k_9);
            }
          }
          return server_1 === s_4.server && dirty === s_4.dirty ? null : {
            server: server_1,
            dirty
          };
        });
        const cb = latestRef.current.onEdit;
        if (cb) {
          cb(L_4.nested);
        }
        if (L_4.eager.size) {
          recheck(Array.from(L_4.eager), CHECK_WAIT);
        }
        if (!first) {
          saveDraft();
        }
      });
    };
    $[54] = latestRef;
    $[55] = recheck;
    $[56] = saveDraft;
    $[57] = t16;
  } else {
    t16 = $[57];
  }
  const changed = t16;
  let t17;
  if ($[58] !== changed) {
    t17 = () => {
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
        L_5.waits.forEach(_temp8);
        window.clearTimeout(L_5.draftTimer);
        L_5.running.forEach(_temp9);
      };
    };
    $[58] = changed;
    $[59] = t17;
  } else {
    t17 = $[59];
  }
  let t18;
  if ($[60] !== changed || $[61] !== generation) {
    t18 = [changed, generation];
    $[60] = changed;
    $[61] = generation;
    $[62] = t18;
  } else {
    t18 = $[62];
  }
  React.useEffect(t17, t18);
  let t19;
  if ($[63] !== recheck) {
    t19 = (e) => {
      const t_0 = e.target;
      const root = t_0.closest('[data-component="field"]') || t_0;
      const named2 = t_0.name ? [t_0] : Array.from(root.querySelectorAll("[name]"));
      const keys_1 = named2.filter((c_2) => c_2.form === form.current).map(_temp0);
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
    $[63] = recheck;
    $[64] = t19;
  } else {
    t19 = $[64];
  }
  const left = t19;
  const first_0 = React.useRef(false);
  let t20;
  if ($[65] !== latestRef) {
    t20 = (issues_0, keys_2) => {
      const L_6 = live.current;
      const shown_0 = {};
      for (const [k_10, m_1] of Object.entries(issues_0)) {
        if (k_10 && shows(m_1) && (!keys_2 || keys_2.indexOf(k_10) >= 0)) {
          shown_0[k_10] = m_1;
          L_6.eager.add(k_10);
        }
      }
      first_0.current = latestRef.current.summary === false;
      patch((s_5) => ({
        shown: keys_2 ? {
          ...s_5.shown,
          ...shown_0
        } : shown_0,
        failed: true,
        version: s_5.version + 1,
        message: keys_2 ? s_5.message : issues_0[""] || null
      }));
    };
    $[65] = latestRef;
    $[66] = t20;
  } else {
    t20 = $[66];
  }
  const fail = t20;
  let t21;
  if ($[67] !== check || $[68] !== latestRef || $[69] !== validate) {
    t21 = async (flat_4, keys_3) => {
      const res = await validate(flat_4);
      const issues_1 = {
        ...res.issues
      };
      const names = Object.keys(latestRef.current.checks || {}).filter((k_11) => flat_4.has(k_11) && !shows(at(issues_1, k_11)) && (!keys_3 || keys_3.indexOf(k_11) >= 0));
      const answers = await Promise.all(names.map((k_12) => Promise.resolve(check(k_12, flat_4))));
      names.forEach((k_13, i_0) => {
        if (shows(answers[i_0])) {
          issues_1[k_13] = answers[i_0];
        }
      });
      const bad = Object.keys(issues_1).filter((k_14) => shows(issues_1[k_14]) && (!keys_3 || keys_3.indexOf(k_14) >= 0));
      return {
        issues: issues_1,
        output: res.output,
        ok: !bad.length
      };
    };
    $[67] = check;
    $[68] = latestRef;
    $[69] = validate;
    $[70] = t21;
  } else {
    t21 = $[70];
  }
  const everything = t21;
  const submit = async () => {
    const L_7 = live.current;
    const el_3 = form.current;
    if (!el_3 || L_7.submitting) {
      return;
    }
    L_7.submitting = true;
    const flat_5 = readFlat(el_3);
    L_7.flat = flat_5;
    patch(_temp1);
    await (async () => {
      const res_0 = await everything(flat_5);
      if (!res_0.ok) {
        fail(res_0.issues);
        return;
      }
      patch(_temp10);
      const send = latestRef.current.onSubmit;
      const answer = send ? await send(res_0.output, handleRef.current) : void 0;
      if (answer && (shows(answer.message) || Object.keys(keyed(answer.errors)).length)) {
        const server_2 = keyed(answer.errors);
        patch((s_7) => ({
          server: server_2,
          failed: Object.keys(server_2).length > 0,
          version: s_7.version + 1,
          message: answer.message ?? null
        }));
        return;
      }
      L_7.baseline = stamp(L_7.flat);
      patch(_temp11);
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
      patch((s_8) => ({
        failed: true,
        version: s_8.version + 1,
        message: msg
      }));
    }).finally(() => {
      L_7.submitting = false;
      patch(_temp12);
    });
  };
  const onFormSubmit = (e_0) => {
    if (e_0.target !== e_0.currentTarget) {
      return;
    }
    e_0.preventDefault();
    submit();
  };
  let t22;
  if ($[71] !== changed) {
    t22 = () => {
      const L_8 = live.current;
      L_8.eager.clear();
      L_8.found.clear();
      L_8.issues = {};
      patch(_temp13);
      window.setTimeout(changed);
    };
    $[71] = changed;
    $[72] = t22;
  } else {
    t22 = $[72];
  }
  const onFormReset = t22;
  let t23;
  if ($[73] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t23 = /* @__PURE__ */ new Map();
    $[73] = t23;
  } else {
    t23 = $[73];
  }
  const [ids, setIds] = React.useState(t23);
  let t24;
  if ($[74] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t24 = (name, id) => {
      const k_15 = pathKey(name);
      setIds((m_2) => m_2.get(k_15) === id ? m_2 : new Map(m_2).set(k_15, id));
      return () => setIds((m_3) => {
        if (m_3.get(k_15) !== id) {
          return m_3;
        }
        const n_0 = new Map(m_3);
        n_0.delete(k_15);
        return n_0;
      });
    };
    $[74] = t24;
  } else {
    t24 = $[74];
  }
  const place = t24;
  let t25;
  if ($[75] !== ids || $[76] !== st.server || $[77] !== st.shown) {
    t25 = () => {
      const el_4 = form.current;
      const all = {
        ...st.server,
        ...st.shown
      };
      const where = (k_16) => {
        const id_0 = ids.get(k_16);
        const byName = el_4 ? Array.from(el_4.elements).find((c_4) => c_4.name && pathKey(c_4.name) === k_16) : void 0;
        return (id_0 && el_4 ? byId(el_4, id_0) : null) || byName || null;
      };
      const rows = Object.keys(all).filter((k_17) => k_17 && shows(all[k_17])).map((k_18) => {
        const at$0 = where(k_18);
        return {
          name: k_18,
          at: at$0,
          field: at$0 && at$0.id || ids.get(k_18) || k_18,
          message: all[k_18]
        };
      });
      rows.sort(_temp14);
      return rows.map(_temp15);
    };
    $[75] = ids;
    $[76] = st.server;
    $[77] = st.shown;
    $[78] = t25;
  } else {
    t25 = $[78];
  }
  const list = t25;
  let t26;
  if ($[79] !== list || $[80] !== st.failed) {
    t26 = () => {
      if (!first_0.current || !st.failed) {
        return;
      }
      first_0.current = false;
      const top = list()[0];
      const el_5 = form.current;
      const to = top && el_5 ? byId(el_5, top.field) : null;
      if (to) {
        to.focus();
      }
    };
    $[79] = list;
    $[80] = st.failed;
    $[81] = t26;
  } else {
    t26 = $[81];
  }
  React.useEffect(t26);
  let t27;
  if ($[82] !== sds.labels) {
    t27 = sds.labels.formErrorTitle("");
    $[82] = sds.labels;
    $[83] = t27;
  } else {
    t27 = $[83];
  }
  const prefix = t27;
  let t28;
  let t29;
  if ($[84] !== prefix || $[85] !== sds.labels || $[86] !== st.failed) {
    t28 = () => {
      if (!st.failed || typeof document === "undefined") {
        return;
      }
      const before = document.title;
      if (!before.startsWith(prefix)) {
        document.title = sds.labels.formErrorTitle(before);
      }
      return () => {
        if (document.title === sds.labels.formErrorTitle(before)) {
          document.title = before;
        }
      };
    };
    t29 = [st.failed, prefix, sds.labels];
    $[84] = prefix;
    $[85] = sds.labels;
    $[86] = st.failed;
    $[87] = t28;
    $[88] = t29;
  } else {
    t28 = $[87];
    t29 = $[88];
  }
  React.useEffect(t28, t29);
  const tellDirty = useLatest(onUnsavedChanges);
  const toldDirty = React.useRef(false);
  let t30;
  let t31;
  if ($[89] !== st.dirty || $[90] !== tellDirty) {
    t30 = () => {
      if (toldDirty.current === st.dirty) {
        return;
      }
      toldDirty.current = st.dirty;
      if (tellDirty.current) {
        tellDirty.current(st.dirty);
      }
    };
    t31 = [st.dirty, tellDirty];
    $[89] = st.dirty;
    $[90] = tellDirty;
    $[91] = t30;
    $[92] = t31;
  } else {
    t30 = $[91];
    t31 = $[92];
  }
  React.useEffect(t30, t31);
  let t32;
  let t33;
  if ($[93] !== st.dirty || $[94] !== st.submitting || $[95] !== warnUnsaved) {
    t32 = () => {
      if (!warnUnsaved || !st.dirty || st.submitting) {
        return;
      }
      const ask = _temp16;
      window.addEventListener("beforeunload", ask);
      return () => {
        window.removeEventListener("beforeunload", ask);
      };
    };
    t33 = [warnUnsaved, st.dirty, st.submitting];
    $[93] = st.dirty;
    $[94] = st.submitting;
    $[95] = warnUnsaved;
    $[96] = t32;
    $[97] = t33;
  } else {
    t32 = $[96];
    t33 = $[97];
  }
  React.useEffect(t32, t33);
  let t34;
  if ($[98] !== st.server || $[99] !== st.shown) {
    t34 = (name_1) => {
      const k_19 = pathKey(name_1);
      const a_0 = at(st.shown, k_19);
      const b_0 = at(st.server, k_19);
      return shows(a_0) ? a_0 : shows(b_0) ? b_0 : null;
    };
    $[98] = st.server;
    $[99] = st.shown;
    $[100] = t34;
  } else {
    t34 = $[100];
  }
  let t35;
  if ($[101] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t35 = (name_2) => {
      const k_20 = pathKey(name_2);
      patch((s_10) => has(s_10.server, k_20) ? {
        server: without(s_10.server, k_20)
      } : null);
    };
    $[101] = t35;
  } else {
    t35 = $[101];
  }
  let t36;
  if ($[102] !== list || $[103] !== st.failed) {
    t36 = () => st.failed ? list() : [];
    $[102] = list;
    $[103] = st.failed;
    $[104] = t36;
  } else {
    t36 = $[104];
  }
  let t37;
  if ($[105] !== sds.labels.formChecking || $[106] !== st.checking) {
    t37 = (name_3) => st.checking.has(pathKey(name_3)) ? sds.labels.formChecking : null;
    $[105] = sds.labels.formChecking;
    $[106] = st.checking;
    $[107] = t37;
  } else {
    t37 = $[107];
  }
  let t38;
  if ($[108] !== defaults) {
    t38 = (name_4) => {
      const k_21 = pathKey(name_4);
      const L_9 = live.current;
      return !L_9.read || L_9.flat.has(k_21) ? getPath(defaults, k_21) : void 0;
    };
    $[108] = defaults;
    $[109] = t38;
  } else {
    t38 = $[109];
  }
  let t39;
  if ($[110] !== st.version || $[111] !== t34 || $[112] !== t36 || $[113] !== t37 || $[114] !== t38) {
    t39 = {
      message: t34,
      clear: t35,
      place,
      list: t36,
      version: st.version,
      checking: t37,
      defaultValue: t38
    };
    $[110] = st.version;
    $[111] = t34;
    $[112] = t36;
    $[113] = t37;
    $[114] = t38;
    $[115] = t39;
  } else {
    t39 = $[115];
  }
  const errorsValue = t39;
  let t40;
  if ($[116] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t40 = () => toNested(form.current ? readFlat(form.current) : live.current.flat);
    $[116] = t40;
  } else {
    t40 = $[116];
  }
  let t41;
  if ($[117] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t41 = (errs, message_2) => {
      const server_3 = keyed(errs);
      patch((s_11) => ({
        server: server_3,
        failed: Object.keys(server_3).length > 0,
        version: s_11.version + 1,
        message: message_2 ?? null
      }));
    };
    $[117] = t41;
  } else {
    t41 = $[117];
  }
  let t42;
  if ($[118] !== everything || $[119] !== fail || $[120] !== st.shown) {
    t42 = async (names_0) => {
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
    $[118] = everything;
    $[119] = fail;
    $[120] = st.shown;
    $[121] = t42;
  } else {
    t42 = $[121];
  }
  let t43;
  let t44;
  if ($[122] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t43 = () => {
      if (form.current) {
        form.current.requestSubmit();
      }
    };
    t44 = () => {
      if (form.current) {
        form.current.reset();
      }
    };
    $[122] = t43;
    $[123] = t44;
  } else {
    t43 = $[122];
    t44 = $[123];
  }
  let t45;
  if ($[124] !== latestRef) {
    t45 = () => {
      const key_1 = latestRef.current.draft;
      if (key_1) {
        window.clearTimeout(live.current.draftTimer);
        try {
          window.localStorage.removeItem(draftKey(key_1));
        } catch {
        }
      }
      live.current.read = false;
      setTaken(null);
      setDiscards(_temp17);
      patch(_temp18);
    };
    $[124] = latestRef;
    $[125] = t45;
  } else {
    t45 = $[125];
  }
  const t46 = restored != null;
  let t47;
  if ($[126] !== defaults || $[127] !== st.dirty || $[128] !== st.draftSavedAt || $[129] !== st.submitCount || $[130] !== st.submitting || $[131] !== t42 || $[132] !== t45 || $[133] !== t46) {
    t47 = {
      values: t40,
      defaults,
      setErrors: t41,
      validate: t42,
      submit: t43,
      reset: t44,
      discardDraft: t45,
      dirty: st.dirty,
      submitting: st.submitting,
      submitCount: st.submitCount,
      draftSavedAt: st.draftSavedAt,
      draftRestored: t46
    };
    $[126] = defaults;
    $[127] = st.dirty;
    $[128] = st.draftSavedAt;
    $[129] = st.submitCount;
    $[130] = st.submitting;
    $[131] = t42;
    $[132] = t45;
    $[133] = t46;
    $[134] = t47;
  } else {
    t47 = $[134];
  }
  const handle = t47;
  const handleRef = useLatest(handle);
  handleRef;
  let t48;
  if ($[135] !== handleRef) {
    t48 = {
      show: (keys_5) => handleRef.current.validate(keys_5)
    };
    $[135] = handleRef;
    $[136] = t48;
  } else {
    t48 = $[136];
  }
  const internals = t48;
  let t49;
  if ($[137] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t49 = (f_2) => {
      live.current.listeners.add(f_2);
      return () => {
        live.current.listeners.delete(f_2);
      };
    };
    $[137] = t49;
  } else {
    t49 = $[137];
  }
  let t50;
  if ($[138] !== latestDefaultsRef) {
    t50 = {
      subscribe: t49,
      get: (name_5) => live.current.read ? getPath(live.current.nested, pathKey(name_5)) : getPath(latestDefaultsRef.current, pathKey(name_5))
    };
    $[138] = latestDefaultsRef;
    $[139] = t50;
  } else {
    t50 = $[139];
  }
  const store = t50;
  let t51;
  if ($[140] !== className) {
    t51 = cn("srp-form", className);
    $[140] = className;
    $[141] = t51;
  } else {
    t51 = $[141];
  }
  const t52 = st.submitting || void 0;
  let t53;
  if ($[142] !== st.message) {
    t53 = shows(st.message) ? /* @__PURE__ */ React.createElement(Alert, { tone: "danger", role: "alert", className: "srp-form__message" }, st.message) : null;
    $[142] = st.message;
    $[143] = t53;
  } else {
    t53 = $[143];
  }
  let t54;
  if ($[144] !== summary) {
    t54 = summary !== false ? /* @__PURE__ */ React.createElement(ErrorSummary, { className: "srp-form__summary" }) : null;
    $[144] = summary;
    $[145] = t54;
  } else {
    t54 = $[145];
  }
  let t55;
  if ($[146] !== children || $[147] !== generation) {
    t55 = /* @__PURE__ */ React.createElement(React.Fragment, { key: generation }, children);
    $[146] = children;
    $[147] = generation;
    $[148] = t55;
  } else {
    t55 = $[148];
  }
  let t56;
  if ($[149] !== st.submitting || $[150] !== t53 || $[151] !== t54 || $[152] !== t55) {
    t56 = /* @__PURE__ */ React.createElement(FormSubmittingContext.Provider, { value: st.submitting }, t53, t54, t55);
    $[149] = st.submitting;
    $[150] = t53;
    $[151] = t54;
    $[152] = t55;
    $[153] = t56;
  } else {
    t56 = $[153];
  }
  let t57;
  if ($[154] !== errorsValue || $[155] !== t56) {
    t57 = /* @__PURE__ */ React.createElement(FormErrorsContext.Provider, { value: errorsValue }, t56);
    $[154] = errorsValue;
    $[155] = t56;
    $[156] = t57;
  } else {
    t57 = $[156];
  }
  let t58;
  if ($[157] !== internals || $[158] !== t57) {
    t58 = /* @__PURE__ */ React.createElement(FormInternals.Provider, { value: internals }, t57);
    $[157] = internals;
    $[158] = t57;
    $[159] = t58;
  } else {
    t58 = $[159];
  }
  let t59;
  if ($[160] !== store || $[161] !== t58) {
    t59 = /* @__PURE__ */ React.createElement(StoreContext.Provider, { value: store }, t58);
    $[160] = store;
    $[161] = t58;
    $[162] = t59;
  } else {
    t59 = $[162];
  }
  let t60;
  if ($[163] !== handle || $[164] !== t59) {
    t60 = /* @__PURE__ */ React.createElement(FormContext.Provider, { value: handle }, t59);
    $[163] = handle;
    $[164] = t59;
    $[165] = t60;
  } else {
    t60 = $[165];
  }
  let t61;
  if ($[166] !== changed || $[167] !== left || $[168] !== mergedRef || $[169] !== onFormReset || $[170] !== onFormSubmit || $[171] !== rest || $[172] !== t51 || $[173] !== t52 || $[174] !== t60) {
    t61 = /* @__PURE__ */ React.createElement("form", { noValidate: true, ...rest, ref: mergedRef, className: t51, "data-component": "form", "aria-busy": t52, onSubmit: onFormSubmit, onReset: onFormReset, onInput: changed, onChange: changed, onBlur: left }, t60);
    $[166] = changed;
    $[167] = left;
    $[168] = mergedRef;
    $[169] = onFormReset;
    $[170] = onFormSubmit;
    $[171] = rest;
    $[172] = t51;
    $[173] = t52;
    $[174] = t60;
    $[175] = t61;
  } else {
    t61 = $[175];
  }
  return t61;
}
function _temp18() {
  return {
    shown: {},
    server: {},
    failed: false,
    dirty: false,
    draftSavedAt: null
  };
}
function _temp17(d) {
  return d + 1;
}
function _temp16(e_1) {
  e_1.preventDefault();
  e_1.returnValue = "";
}
function _temp15(t0) {
  const {
    name: name_0,
    field,
    message: message_1
  } = t0;
  return {
    name: name_0,
    field,
    message: message_1
  };
}
function _temp14(a, b) {
  return a.at && b.at ? a.at.compareDocumentPosition(b.at) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1 : a.at ? -1 : b.at ? 1 : 0;
}
function _temp13() {
  return {
    shown: {},
    server: {},
    failed: false,
    message: null
  };
}
function _temp12(s_9) {
  return s_9.submitting ? {
    submitting: false
  } : null;
}
function _temp11() {
  return {
    dirty: false,
    draftSavedAt: null
  };
}
function _temp10() {
  return {
    shown: {},
    server: {},
    failed: false,
    submitting: true
  };
}
function _temp1(s_6) {
  return {
    submitCount: s_6.submitCount + 1,
    message: null
  };
}
function _temp0(c_3) {
  return pathKey(c_3.name);
}
function _temp9(r_0) {
  r_0.abort.abort();
}
function _temp8(t) {
  window.clearTimeout(t);
}
function _temp7(f_1) {
  f_1();
}
function _temp6() {
  return {
    draftSavedAt: Date.now()
  };
}
function _temp5(f_0) {
  return f_0 instanceof File;
}
function _temp4(c_1) {
  return pathKey(c_1.name);
}
function _temp3() {
  return null;
}
function _temp2(m) {
  return m;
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
