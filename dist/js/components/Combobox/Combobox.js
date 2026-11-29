"use client";

// src/components/Combobox/Combobox.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { useControlSize } from "../../internal/controlSize.js";
import { pressFocuses } from "../../internal/affix.js";
import { useMergedRef, useLatest, cn, domId, isInvalid, omit, oneOf, SIZES } from "../../internal/cn.js";
import { useAnchoredLayer } from "../../internal/useAnchoredLayer.js";
import { useExit } from "../../internal/useExit.js";
import { warnOnce } from "../../internal/warn.js";
import { Icon } from "../Icon/Icon.js";
import { asIcon } from "../Icon/asIcon.js";
import { LoaderRing } from "../../internal/loaderRing.js";
import { InputAction } from "../Input/Input.js";
import { named } from "../../internal/component.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { displayNumber } from "../../internal/numbers.js";
import { useFormReset } from "../../internal/useFormReset.js";
import { isComposing } from "../../internal/ime.js";
import { fieldName } from "../../internal/fieldName.js";
import * as icons from "../../material/builtin.js";
import { fold } from "../../internal/fold.js";
import { announce } from "../../internal/announce.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { Badge } from "../Badge/Badge.js";
import { Highlight } from "../Highlight/Highlight.js";
import { en as words } from "./labels.js";
import { windowBlur } from "../../internal/focus.js";
import { announcePause, typingPause } from "../../internal/timing.js";
import { useVirtual } from "../../internal/virtual.js";
import { useControllable } from "../../internal/controllable.js";
var list = (v) => Array.isArray(v) ? v : [];
var ROW = 32;
var isGroup = (o) => typeof o === "object" && o !== null && Array.isArray(o.options);
function toOpts(source) {
  const out = [];
  const add = (o, g, gl, off) => {
    const x = typeof o === "string" ? {
      value: o,
      label: o
    } : {
      value: String(o.value),
      label: String(o.label ?? o.value),
      description: o.description
    };
    out.push({
      ...x,
      disabled: typeof o !== "string" && !!o.disabled || !!off,
      i: out.length,
      folded: fold(x.label),
      g,
      gl
    });
  };
  (source || []).forEach((o, k) => {
    if (isGroup(o)) for (const x of o.options) add(x, k, String(o.label), o.disabled);
    else add(o);
  });
  return out;
}
var Row = /* @__PURE__ */ React.memo(function Row2(p) {
  const $ = _c(39);
  const o = p.o;
  const t0 = p.id;
  const t1 = p.slot;
  let t2;
  if ($[0] !== p.top) {
    t2 = p.top == null ? void 0 : {
      position: "absolute",
      insetInline: 0,
      top: p.top
    };
    $[0] = p.top;
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const t3 = p.selected;
  const t4 = p.index + 1;
  const t5 = p.size;
  const t6 = o.disabled || void 0;
  const t7 = typeof o.description === "string" && o.description ? o.description : void 0;
  const t8 = p.active && "srp-combobox__option--active";
  const t9 = p.selected && "srp-combobox__option--selected";
  let t10;
  if ($[2] !== t8 || $[3] !== t9) {
    t10 = cn("srp-combobox__option", t8, t9);
    $[2] = t8;
    $[3] = t9;
    $[4] = t10;
  } else {
    t10 = $[4];
  }
  const t11 = p.active ? "" : void 0;
  let t12;
  if ($[5] !== o.disabled || $[6] !== o.i || $[7] !== p) {
    t12 = () => {
      if (!o.disabled && !p.active) {
        p.onMove(o.i);
      }
    };
    $[5] = o.disabled;
    $[6] = o.i;
    $[7] = p;
    $[8] = t12;
  } else {
    t12 = $[8];
  }
  let t13;
  if ($[9] !== o.i || $[10] !== p) {
    t13 = () => p.onPick(o.i);
    $[9] = o.i;
    $[10] = p;
    $[11] = t13;
  } else {
    t13 = $[11];
  }
  let t14;
  if ($[12] !== o.label || $[13] !== p.query) {
    t14 = p.query ? /* @__PURE__ */ React.createElement(Highlight, { query: p.query }, o.label) : o.label;
    $[12] = o.label;
    $[13] = p.query;
    $[14] = t14;
  } else {
    t14 = $[14];
  }
  let t15;
  if ($[15] !== t14) {
    t15 = /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__label" }, t14);
    $[15] = t14;
    $[16] = t15;
  } else {
    t15 = $[16];
  }
  let t16;
  if ($[17] !== o.description) {
    t16 = o.description != null && o.description !== "" ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__description", "aria-hidden": typeof o.description === "string" || void 0 }, o.description) : null;
    $[17] = o.description;
    $[18] = t16;
  } else {
    t16 = $[18];
  }
  let t17;
  if ($[19] !== t15 || $[20] !== t16) {
    t17 = /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__text" }, t15, t16);
    $[19] = t15;
    $[20] = t16;
    $[21] = t17;
  } else {
    t17 = $[21];
  }
  let t18;
  if ($[22] !== p.selected) {
    t18 = p.selected ? /* @__PURE__ */ React.createElement(Icon, { icon: icons.Check, className: "srp-combobox__check" }) : null;
    $[22] = p.selected;
    $[23] = t18;
  } else {
    t18 = $[23];
  }
  let t19;
  if ($[24] !== p.id || $[25] !== p.selected || $[26] !== p.size || $[27] !== p.slot || $[28] !== t10 || $[29] !== t11 || $[30] !== t12 || $[31] !== t13 || $[32] !== t17 || $[33] !== t18 || $[34] !== t2 || $[35] !== t4 || $[36] !== t6 || $[37] !== t7) {
    t19 = /* @__PURE__ */ React.createElement("div", { id: t0, role: "option", "data-index": t1, style: t2, "aria-selected": t3, "aria-posinset": t4, "aria-setsize": t5, "aria-disabled": t6, "aria-description": t7, className: t10, "data-active": t11, onMouseMove: t12, onClick: t13 }, t17, t18);
    $[24] = p.id;
    $[25] = p.selected;
    $[26] = p.size;
    $[27] = p.slot;
    $[28] = t10;
    $[29] = t11;
    $[30] = t12;
    $[31] = t13;
    $[32] = t17;
    $[33] = t18;
    $[34] = t2;
    $[35] = t4;
    $[36] = t6;
    $[37] = t7;
    $[38] = t19;
  } else {
    t19 = $[38];
  }
  return t19;
});
function ComboboxRender(t0) {
  const $ = _c(227);
  let given;
  let ref;
  if ($[0] !== t0) {
    ({
      ref,
      ...given
    } = t0);
    $[0] = t0;
    $[1] = given;
    $[2] = ref;
  } else {
    given = $[1];
    ref = $[2];
  }
  const nameRef = useNameCheck("Combobox", NAME_HOW.field);
  const props = useFieldControl(given);
  const fieldLabel = React.useContext(FieldContext)?.labelId;
  const sds = useSettings(words);
  const locale = useLocale();
  const rest = omit(props, {
    size: 1,
    invalid: 1,
    startIcon: 1,
    className: 1,
    style: 1,
    options: 1,
    value: 1,
    defaultValue: 1,
    onValueChange: 1,
    onInputValueChange: 1,
    inputValue: 1,
    defaultInputValue: 1,
    filter: 1,
    clearable: 1,
    loading: 1,
    emptyText: 1,
    loadingText: 1,
    toggleLabel: 1,
    clearLabel: 1,
    name: 1,
    multiple: 1,
    loadOptions: 1,
    debounce: 1,
    open: 1,
    defaultOpen: 1,
    onOpenChange: 1,
    onCreate: 1,
    limit: 1,
    freeText: 1,
    inlineComplete: 1
  });
  const multi = props.multiple === true;
  const free = !multi && props.freeText === true;
  const inline = free && !!props.inlineComplete;
  const size = oneOf(SIZES, useControlSize(props.size), "md");
  const invalid = isInvalid(props.invalid, rest["aria-invalid"]);
  if (invalid) {
    rest["aria-invalid"] = true;
  }
  const base = domId("srp-cbx", React.useId());
  const [loaded, setLoaded] = React.useState(null);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const later = React.useRef(null);
  const source = props.loadOptions && loaded ? loaded : props.options;
  let t1;
  if ($[3] !== source) {
    t1 = toOpts(source);
    $[3] = source;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const opts = t1;
  const [seenHeld, setSeen] = React.useState(_temp);
  let seen = seenHeld;
  let seenNext;
  let t2;
  if ($[5] !== opts || $[6] !== seenHeld) {
    seenNext = new Map(seenHeld);
    for (const o of opts) {
      seenNext.set(o.value, o.label);
    }
    t2 = seenNext.size !== seenHeld.size || [...seenNext].some((t310) => {
      const [k, v] = t310;
      return seenHeld.get(k) !== v;
    });
    $[5] = opts;
    $[6] = seenHeld;
    $[7] = seenNext;
    $[8] = t2;
  } else {
    seenNext = $[7];
    t2 = $[8];
  }
  if (t2) {
    setSeen(seenNext);
    seen = seenNext;
  }
  let t3;
  let t4;
  if ($[9] !== opts) {
    t3 = () => {
      if (process.env.NODE_ENV !== "production") {
        const had = /* @__PURE__ */ new Set();
        const twice = opts.find((o_0) => had.has(o_0.value) ? true : (had.add(o_0.value), false));
        if (twice) {
          warnOnce("combobox-duplicate-value", `Combobox: more than one option has the value "${twice.value}", so picking one shows the first one's label and marks them all as selected. Give every option its own value.`);
        }
      }
    };
    t4 = [opts];
    $[9] = opts;
    $[10] = t3;
    $[11] = t4;
  } else {
    t3 = $[10];
    t4 = $[11];
  }
  React.useEffect(t3, t4);
  const creatable = !!props.onCreate && !free;
  const loader = React.useRef({
    timer: 0,
    ctl: null,
    n: 0,
    q: null
  });
  const loadFnRef = useLatest(props.loadOptions);
  const load = (q, wait) => {
    const l = loader.current;
    const fn = loadFnRef.current;
    if (!fn) {
      return;
    }
    window.clearTimeout(l.timer);
    if (l.ctl) {
      l.ctl.abort();
    }
    l.ctl = null;
    l.q = q;
    setBusy(true);
    setFailed(false);
    const go = () => {
      const ctl = new AbortController();
      const n = l.n = l.n + 1;
      l.ctl = ctl;
      let answer;
      ;
      try {
        answer = Promise.resolve(fn(q, {
          signal: ctl.signal
        }));
      } catch (t5) {
        const err = t5;
        answer = Promise.reject(err instanceof Error ? err : new Error(String(err)));
      }
      answer.then((list$0) => {
        if (n !== l.n || ctl.signal.aborted) {
          return;
        }
        const got = Array.isArray(list$0) ? list$0 : [];
        setLoaded(got);
        setBusy(false);
        const o_1 = toOpts(got);
        const t = fold(q.trim());
        const first = t ? o_1.findIndex(_temp2) : -1;
        setActive(first < 0 && t && creatable && !props.loading && !o_1.some((x_0) => x_0.folded === t) ? o_1.length : first);
      }, () => {
        if (n === l.n && !ctl.signal.aborted) {
          setFailed(true);
          setBusy(false);
        }
      });
    };
    if (wait > 0) {
      l.timer = window.setTimeout(go, wait);
    } else {
      go();
    }
  };
  let t6;
  if ($[12] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t6 = [];
    $[12] = t6;
  } else {
    t6 = $[12];
  }
  React.useEffect(() => () => {
    const l_0 = loader.current;
    window.clearTimeout(l_0.timer);
    if (l_0.ctl) {
      l_0.ctl.abort();
    }
  }, t6);
  const pause = typeof props.debounce === "number" && props.debounce >= 0 ? props.debounce : typingPause;
  const loading = !!props.loading || busy;
  let t7;
  if ($[13] !== multi) {
    t7 = (v_0) => multi || typeof v_0 !== "string" ? null : v_0;
    $[13] = multi;
    $[14] = t7;
  } else {
    t7 = $[14];
  }
  const one = t7;
  let t8;
  if ($[15] !== multi || $[16] !== one || $[17] !== props.defaultValue) {
    t8 = multi ? list(props.defaultValue) : one(props.defaultValue);
    $[15] = multi;
    $[16] = one;
    $[17] = props.defaultValue;
    $[18] = t8;
  } else {
    t8 = $[18];
  }
  const [held, setHeld, controlled] = useControllable(props.value, t8, "Combobox", "value");
  const value = multi ? null : one(held);
  const values = multi ? list(held) : [];
  const chosen = new Set(values);
  const selected = multi ? null : opts.find((o_2) => free ? o_2.label === value : o_2.value === value) || null;
  const pickedLabel = free ? value ?? "" : selected ? selected.label : value != null ? seen.get(value) ?? "" : "";
  const [textHeld, setOwnText] = useControllable(props.inputValue, props.defaultInputValue ?? pickedLabel, "Combobox", "inputValue");
  const text = textHeld;
  const textNowRef = useLatest(text);
  const toldRef = useLatest(props.onInputValueChange);
  let t9;
  if ($[19] !== setOwnText || $[20] !== textNowRef || $[21] !== toldRef) {
    t9 = (t_0) => {
      if (t_0 === textNowRef.current) {
        return;
      }
      setOwnText(t_0);
      textNowRef.current = t_0;
      if (toldRef.current) {
        toldRef.current(t_0);
      }
    };
    $[19] = setOwnText;
    $[20] = textNowRef;
    $[21] = toldRef;
    $[22] = t9;
  } else {
    t9 = $[22];
  }
  const setText = t9;
  const [synced, setSynced] = React.useState(null);
  let t10;
  let t11;
  if ($[23] !== synced || $[24] !== toldRef) {
    t10 = () => {
      if (synced === null) {
        return;
      }
      setSynced(null);
      if (toldRef.current) {
        toldRef.current(synced);
      }
    };
    t11 = [synced, toldRef];
    $[23] = synced;
    $[24] = toldRef;
    $[25] = t10;
    $[26] = t11;
  } else {
    t10 = $[25];
    t11 = $[26];
  }
  React.useEffect(t10, t11);
  const [typed, setTyped] = React.useState(false);
  const [openHeld, setOwnOpen] = useControllable(props.open, !!props.defaultOpen, "Combobox", "open");
  const open = !(rest.disabled || rest.readOnly) && !!openHeld;
  const openNowRef = useLatest(open);
  const askOpenRef = useLatest(props.onOpenChange);
  let t12;
  if ($[27] !== askOpenRef || $[28] !== openNowRef || $[29] !== setOwnOpen) {
    t12 = (v_1, reason) => {
      setOwnOpen(v_1);
      if (v_1 === openNowRef.current) {
        return;
      }
      openNowRef.current = v_1;
      if (askOpenRef.current) {
        askOpenRef.current(v_1, {
          reason
        });
      }
    };
    $[27] = askOpenRef;
    $[28] = openNowRef;
    $[29] = setOwnOpen;
    $[30] = t12;
  } else {
    t12 = $[30];
  }
  const setOpen = t12;
  const [active, t13] = React.useState(-1);
  const setActive = t13;
  const box = React.useRef(null);
  const input = React.useRef(null);
  let t14;
  if ($[31] !== nameRef) {
    t14 = (n_0) => {
      input.current = n_0;
      nameRef(n_0);
    };
    $[31] = nameRef;
    $[32] = t14;
  } else {
    t14 = $[32];
  }
  const mergedRef = useMergedRef(ref, t14);
  const pop = React.useRef(null);
  const locked = !!rest.disabled || !!rest.readOnly;
  const showClear = !!props.clearable && (multi ? values.length > 0 : value != null) && !locked;
  const [name, setName] = React.useState("");
  let t15;
  let t16;
  if ($[33] !== showClear) {
    t15 = () => {
      if (showClear) {
        setName(fieldName(input.current));
      }
    };
    t16 = [showClear];
    $[33] = showClear;
    $[34] = t15;
    $[35] = t16;
  } else {
    t15 = $[34];
    t16 = $[35];
  }
  React.useEffect(t15, t16);
  let t17;
  if ($[36] !== controlled || $[37] !== multi || $[38] !== one || $[39] !== opts || $[40] !== props.defaultValue || $[41] !== setHeld || $[42] !== setOpen || $[43] !== setText) {
    t17 = () => {
      if (controlled) {
        return;
      }
      const v_2 = one(props.defaultValue);
      const o_3 = opts.find((x_1) => x_1.value === v_2);
      setHeld(multi ? list(props.defaultValue) : v_2);
      setText(o_3 ? o_3.label : "");
      setTyped(false);
      setOpen(false, "api");
    };
    $[36] = controlled;
    $[37] = multi;
    $[38] = one;
    $[39] = opts;
    $[40] = props.defaultValue;
    $[41] = setHeld;
    $[42] = setOpen;
    $[43] = setText;
    $[44] = t17;
  } else {
    t17 = $[44];
  }
  useFormReset(input, t17);
  const label = pickedLabel;
  let t18;
  if ($[45] !== label || $[46] !== value) {
    t18 = [value, label];
    $[45] = label;
    $[46] = value;
    $[47] = t18;
  } else {
    t18 = $[47];
  }
  const [shownFor, setShownFor] = React.useState(t18);
  if (shownFor[0] !== value || shownFor[1] !== label) {
    setShownFor([value, label]);
    if ((!open || !typed) && label !== text) {
      setOwnText(label);
      setSynced(label);
    }
  }
  const filter = props.loadOptions ? false : props.filter;
  let t19;
  bb0: {
    if (!typed || filter === false) {
      t19 = opts;
      break bb0;
    }
    if (typeof filter === "function") {
      let t203;
      if ($[48] !== filter || $[49] !== opts || $[50] !== text) {
        let t212;
        if ($[52] !== filter || $[53] !== text) {
          t212 = (o_4) => filter({
            value: o_4.value,
            label: o_4.label
          }, text);
          $[52] = filter;
          $[53] = text;
          $[54] = t212;
        } else {
          t212 = $[54];
        }
        t203 = opts.filter(t212);
        $[48] = filter;
        $[49] = opts;
        $[50] = text;
        $[51] = t203;
      } else {
        t203 = $[51];
      }
      t19 = t203;
      break bb0;
    }
    let t202;
    if ($[55] !== opts || $[56] !== text) {
      const q_0 = fold(text.trim());
      t202 = opts.filter((o_5) => o_5.folded.includes(q_0));
      $[55] = opts;
      $[56] = text;
      $[57] = t202;
    } else {
      t202 = $[57];
    }
    t19 = t202;
  }
  const matches = t19;
  let t20;
  if ($[58] !== text) {
    t20 = text.trim();
    $[58] = text;
    $[59] = t20;
  } else {
    t20 = $[59];
  }
  const addText = t20;
  let t21;
  bb1: {
    if (!creatable || !typed || !addText || loading) {
      t21 = null;
      break bb1;
    }
    let t222;
    if ($[60] !== addText) {
      t222 = fold(addText);
      $[60] = addText;
      $[61] = t222;
    } else {
      t222 = $[61];
    }
    const t_1 = t222;
    let t232;
    if ($[62] !== addText || $[63] !== opts || $[64] !== t_1) {
      t232 = opts.some((o_6) => o_6.folded === t_1) ? null : {
        value: "",
        label: "",
        i: opts.length,
        folded: "",
        add: addText
      };
      $[62] = addText;
      $[63] = opts;
      $[64] = t_1;
      $[65] = t232;
    } else {
      t232 = $[65];
    }
    t21 = t232;
  }
  const adding = t21;
  const cap = typeof props.limit === "number" && props.limit >= 1 ? Math.floor(props.limit) : Infinity;
  const more = Math.max(0, matches.length - cap);
  let t22;
  if ($[66] !== cap || $[67] !== matches) {
    t22 = cap < matches.length ? matches.slice(0, cap) : matches;
    $[66] = cap;
    $[67] = matches;
    $[68] = t22;
  } else {
    t22 = $[68];
  }
  const few = t22;
  let t23;
  if ($[69] !== adding || $[70] !== few) {
    t23 = adding ? few.concat(adding) : few;
    $[69] = adding;
    $[70] = few;
    $[71] = t23;
  } else {
    t23 = $[71];
  }
  const shown = t23;
  let t24;
  if ($[72] !== adding || $[73] !== opts) {
    t24 = (i) => adding && i === adding.i ? adding : opts[i];
    $[72] = adding;
    $[73] = opts;
    $[74] = t24;
  } else {
    t24 = $[74];
  }
  const byIndex = t24;
  let t25;
  if ($[75] !== shown) {
    t25 = shown.filter(_temp3);
    $[75] = shown;
    $[76] = t25;
  } else {
    t25 = $[76];
  }
  const usable = t25;
  const changed = props.onValueChange;
  const commit = (v_3) => {
    if (!controlled) {
      setHeld(v_3);
    }
    if (v_3 !== value && changed) {
      changed(v_3);
    }
  };
  let t26;
  if ($[77] !== changed || $[78] !== controlled || $[79] !== setHeld) {
    t26 = (next, said) => {
      if (!controlled) {
        setHeld(next);
      }
      if (changed) {
        changed(next);
      }
      if (said) {
        announce(said);
      }
    };
    $[77] = changed;
    $[78] = controlled;
    $[79] = setHeld;
    $[80] = t26;
  } else {
    t26 = $[80];
  }
  const commitMany = t26;
  const labelOf = (v_4) => seen.get(v_4) ?? v_4;
  const remove = (v_5) => commitMany(values.filter((x_2) => x_2 !== v_5), sds.labels.valueRemoved(labelOf(v_5)));
  const show = (to) => {
    if (locked) {
      return;
    }
    later.current = null;
    setOpen(true, "trigger");
    if (loader.current.q !== "") {
      load("", 0);
    }
    const list_0 = opts.filter(_temp4);
    const sel = selected && !selected.disabled ? selected.i : -1;
    setActive(to === "last" ? sel >= 0 ? sel : list_0.at(-1)?.i ?? -1 : to === "first" ? sel >= 0 ? sel : list_0[0]?.i ?? -1 : sel);
  };
  const hide = (reason_0, t27) => {
    const revert = t27 === void 0 ? true : t27;
    later.current = null;
    setOpen(false, reason_0);
    setActive(-1);
    setTyped(false);
    if (revert) {
      setText(pickedLabel);
    }
  };
  const pick = (o_9, t28) => {
    const reason_1 = t28 === void 0 ? "select" : t28;
    if (o_9.disabled) {
      return;
    }
    later.current = null;
    if (free) {
      commit(o_9.label);
      setText(o_9.label);
      setOpen(false, reason_1);
      setActive(-1);
      setTyped(false);
      return;
    }
    if (o_9.add != null) {
      const made = props.onCreate ? props.onCreate(o_9.add) : void 0;
      if (typeof made !== "string") {
        hide(reason_1, !multi);
        if (multi) {
          setText("");
        }
        return;
      }
      const added = o_9.add;
      setSeen((m) => new Map(m).set(made, added));
      pick({
        value: made,
        label: added,
        i: -1,
        folded: fold(added)
      }, reason_1);
      return;
    }
    if (multi) {
      if (chosen.has(o_9.value)) {
        remove(o_9.value);
      } else {
        commitMany(values.concat(o_9.value), sds.labels.valueAdded(o_9.label));
      }
      setActive(o_9.i);
      setTyped(false);
      if (text) {
        setText("");
        load("", 0);
      }
      return;
    }
    commit(o_9.value);
    setText(o_9.label);
    setOpen(false, reason_1);
    setActive(-1);
    setTyped(false);
  };
  const onPaste = (e) => {
    if (rest.onPaste) {
      rest.onPaste(e);
    }
    if (!multi || e.defaultPrevented || locked) {
      return;
    }
    const pasted = e.clipboardData.getData("text");
    if (!/[,;\t\n]/.test(pasted)) {
      return;
    }
    const parts = pasted.split(/[,;\t\r\n]+/).map(_temp5).filter(Boolean);
    const next_0 = values.slice();
    const added_0 = [];
    const left = [];
    for (const t_3 of parts) {
      const f = fold(t_3);
      const o_10 = opts.find((x_3) => !x_3.disabled && x_3.add == null && (x_3.folded === f || fold(x_3.value) === f));
      if (!o_10) {
        left.push(t_3);
        continue;
      }
      if (next_0.indexOf(o_10.value) < 0) {
        next_0.push(o_10.value);
        added_0.push(o_10.label);
      }
    }
    if (!added_0.length) {
      return;
    }
    e.preventDefault();
    commitMany(next_0, sds.labels.valueAdded(added_0.join(", ")));
    setText(left.join(", "));
    if (left.length) {
      setTyped(true);
      load(left.join(", "), 0);
    }
  };
  let t29;
  if ($[81] !== opts || $[82] !== text || $[83] !== typed) {
    t29 = () => {
      const t_4 = fold(text.trim());
      const same = typed && t_4 ? opts.filter((o_11) => !o_11.disabled && o_11.folded === t_4) : [];
      return same.length === 1 ? same[0] : null;
    };
    $[81] = opts;
    $[82] = text;
    $[83] = typed;
    $[84] = t29;
  } else {
    t29 = $[84];
  }
  const exact = t29;
  const move = (by) => {
    if (!usable.length) {
      return;
    }
    const i_0 = usable.findIndex((o_12) => o_12.i === active);
    const n_1 = i_0 < 0 ? by > 0 ? 0 : usable.length - 1 : (i_0 + by + usable.length) % usable.length;
    setActive(usable[n_1]?.i ?? -1);
  };
  const page = (dir) => {
    if (!usable.length) {
      return;
    }
    const lb = listbox.current;
    const row = lb && lb.querySelector("[role=option]");
    const h = row ? row.offsetHeight : 0;
    const by_0 = h && lb ? Math.max(1, Math.floor(lb.clientHeight / h)) : 10;
    const i_1 = usable.findIndex((o_13) => o_13.i === active);
    const n_2 = i_1 < 0 ? dir > 0 ? 0 : usable.length - 1 : Math.min(usable.length - 1, Math.max(0, i_1 + dir * by_0));
    setActive(usable[n_2]?.i ?? -1);
  };
  const waiting = () => {
    if (!busy || !props.loadOptions || !typed || !text.trim()) {
      return false;
    }
    if (!loader.current.ctl) {
      load(text, 0);
    }
    return true;
  };
  React.useEffect(() => {
    const why = later.current;
    if (!why || busy) {
      return;
    }
    later.current = null;
    if (failed) {
      if (why === "blur") {
        hide("blur");
      }
      return;
    }
    const x_4 = exact();
    if (why === "blur") {
      if (x_4) {
        pick(x_4, "blur");
      } else {
        hide("blur");
      }
      return;
    }
    const o_14 = x_4 || usable[0];
    if (o_14) {
      pick(o_14);
    } else {
      hide("select");
    }
  });
  const complete = (el, t_5) => {
    const head = fold(t_5);
    const o_15 = inline && t_5 ? opts.find((x_5) => !x_5.disabled && x_5.folded.startsWith(head) && fold(x_5.label.slice(0, t_5.length)) === head) : void 0;
    if (!o_15 || o_15.label.length <= t_5.length) {
      return t_5;
    }
    const n_3 = t_5.length;
    t_5 = t_5 + o_15.label.slice(n_3);
    select.current = [n_3, t_5.length];
    el.value = t_5;
    el.setSelectionRange(n_3, t_5.length);
    return t_5;
  };
  const onCompositionEnd = (e_0) => {
    if (rest.onCompositionEnd) {
      rest.onCompositionEnd(e_0);
    }
    if (!free || !inline) {
      return;
    }
    const el_0 = e_0.currentTarget;
    const t_6 = complete(el_0, el_0.value);
    if (t_6 !== text) {
      commit(t_6 === "" ? null : t_6);
      setText(t_6);
    }
  };
  const onChange = (e_1) => {
    later.current = null;
    let t_7 = e_1.target.value;
    if (free) {
      const kind = e_1.nativeEvent.inputType || "";
      const composing = isComposing(e_1) || kind === "insertCompositionText";
      if (!kind.startsWith("delete") && !composing) {
        t_7 = complete(e_1.target, t_7);
      }
      commit(t_7 === "" ? null : t_7);
    }
    setText(t_7);
    setTyped(true);
    if (!locked) {
      setOpen(true, "trigger");
    }
    const q_1 = fold(t_7.trim());
    const first_0 = opts.find((o_16) => !o_16.disabled && (filter === false || (typeof filter === "function" ? filter({
      value: o_16.value,
      label: o_16.label
    }, t_7) : o_16.folded.includes(q_1))));
    setActive(t_7.trim() && first_0 ? first_0.i : t_7.trim() && props.onCreate && !props.loadOptions && !props.loading && !opts.some((o_17) => o_17.folded === q_1) ? opts.length : -1);
    load(t_7, pause);
  };
  const onKeyDown = (e_2) => {
    if (rest.onKeyDown) {
      rest.onKeyDown(e_2);
    }
    if (e_2.defaultPrevented || locked || isComposing(e_2)) {
      return;
    }
    if ((e_2.ctrlKey || e_2.metaKey) && /^(Arrow|Page)/.test(e_2.key)) {
      return;
    }
    if (e_2.key === "ArrowDown") {
      e_2.preventDefault();
      if (!open) {
        show(e_2.altKey ? "selected" : "first");
      } else {
        move(1);
      }
    } else {
      if (e_2.key === "ArrowUp") {
        e_2.preventDefault();
        if (!open) {
          show("last");
        } else {
          move(-1);
        }
      } else {
        if (e_2.key === "Enter" && open && waiting()) {
          e_2.preventDefault();
          later.current = "select";
        } else {
          if (e_2.key === "Enter" && open && free) {
            const o_18 = byIndex(active);
            if (o_18 && shown.includes(o_18)) {
              e_2.preventDefault();
              pick(o_18);
            } else {
              hide("select", false);
            }
          } else {
            if (e_2.key === "Enter" && open) {
              e_2.preventDefault();
              const o_19 = byIndex(active);
              if (o_19 && shown.includes(o_19)) {
                pick(o_19);
              } else {
                const x_6 = exact() || adding;
                if (x_6) {
                  pick(x_6);
                } else {
                  hide("select");
                }
              }
            } else {
              if (e_2.key === "Escape" && open) {
                e_2.preventDefault();
                e_2.stopPropagation();
                hide("escape", !free);
              } else {
                if ((e_2.key === "PageDown" || e_2.key === "PageUp") && open) {
                  e_2.preventDefault();
                  page(e_2.key === "PageDown" ? 1 : -1);
                } else {
                  if (e_2.key === "Backspace" && multi && text === "") {
                    const last = values.at(-1);
                    if (last !== void 0) {
                      remove(last);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  };
  const onBlur = (e_3) => {
    if (rest.onBlur) {
      rest.onBlur(e_3);
    }
    if (windowBlur(e_3)) {
      return;
    }
    if (multi) {
      hide("blur");
      return;
    }
    if (free) {
      hide("blur", false);
      return;
    }
    if (waiting()) {
      later.current = "blur";
      setOpen(false, "blur");
      return;
    }
    const x_7 = exact();
    if (text.trim() === "" && value != null) {
      commit(null);
      setOpen(false, "blur");
      setActive(-1);
      setTyped(false);
      setText("");
    } else {
      if (x_7) {
        pick(x_7, "blur");
      } else {
        hide("blur");
      }
    }
  };
  const clear = () => {
    if (multi) {
      commitMany([]);
    } else {
      commit(null);
    }
    setText("");
    setTyped(false);
    setActive(-1);
    if (input.current) {
      input.current.focus();
    }
  };
  const count = usable.length - (adding ? 1 : 0);
  const empty = typeof props.emptyText === "string" ? props.emptyText : sds.labels.noResults;
  let t30;
  if ($[85] !== locale || $[86] !== more || $[87] !== sds.labels) {
    t30 = more ? sds.labels.moreResults(more, displayNumber(more, locale)) : "";
    $[85] = locale;
    $[86] = more;
    $[87] = sds.labels;
    $[88] = t30;
  } else {
    t30 = $[88];
  }
  const moreText = t30;
  let t31;
  if ($[89] !== adding || $[90] !== count || $[91] !== empty || $[92] !== failed || $[93] !== locale || $[94] !== more || $[95] !== moreText || $[96] !== sds.labels || $[97] !== shown.length) {
    t31 = failed ? sds.labels.loadFailed : shown.length === 0 ? empty : count ? sds.labels.resultsCount(count + more, displayNumber(count + more, locale)) + (moreText ? ". " + moreText : "") : adding ? sds.labels.createOption(adding.add) : "";
    $[89] = adding;
    $[90] = count;
    $[91] = empty;
    $[92] = failed;
    $[93] = locale;
    $[94] = more;
    $[95] = moreText;
    $[96] = sds.labels;
    $[97] = shown.length;
    $[98] = t31;
  } else {
    t31 = $[98];
  }
  const said_0 = t31;
  let t32;
  if ($[99] !== loading || $[100] !== open || $[101] !== said_0 || $[102] !== typed) {
    t32 = () => {
      if (!open || !typed || loading || !said_0) {
        return;
      }
      const t_8 = setTimeout(() => announce(said_0), announcePause);
      return () => clearTimeout(t_8);
    };
    $[99] = loading;
    $[100] = open;
    $[101] = said_0;
    $[102] = typed;
    $[103] = t32;
  } else {
    t32 = $[103];
  }
  let t33;
  if ($[104] !== loading || $[105] !== open || $[106] !== said_0 || $[107] !== text || $[108] !== typed) {
    t33 = [open, typed, loading, said_0, text];
    $[104] = loading;
    $[105] = open;
    $[106] = said_0;
    $[107] = text;
    $[108] = typed;
    $[109] = t33;
  } else {
    t33 = $[109];
  }
  React.useEffect(t32, t33);
  const openedRef = useLatest(() => {
    if (!typed && loader.current.q !== "") {
      load("", 0);
    }
  });
  let t34;
  let t35;
  if ($[110] !== open || $[111] !== openedRef) {
    t34 = () => {
      if (open) {
        openedRef.current();
      }
    };
    t35 = [open, openedRef];
    $[110] = open;
    $[111] = openedRef;
    $[112] = t34;
    $[113] = t35;
  } else {
    t34 = $[112];
    t35 = $[113];
  }
  React.useEffect(t34, t35);
  const exit = useExit(open, pop);
  const shownList = open || exit.leaving;
  let t36;
  if ($[114] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t36 = {
      placement: "bottom-start",
      offsetVar: "--srp-combobox-offset",
      matchWidth: true
    };
    $[114] = t36;
  } else {
    t36 = $[114];
  }
  useAnchoredLayer(open, pop, box, t36);
  const listbox = React.useRef(null);
  let t37;
  if ($[115] !== shown) {
    const items = [];
    const slot = [];
    let g;
    shown.forEach((o_20, n_4) => {
      if (o_20.g !== void 0 && o_20.g !== g) {
        items.push({
          n: -1,
          g: o_20.g,
          gl: o_20.gl
        });
      }
      g = o_20.g;
      slot.push(items.length);
      items.push({
        n: n_4,
        g: o_20.g,
        gl: o_20.gl
      });
    });
    t37 = {
      items,
      slot
    };
    $[115] = shown;
    $[116] = t37;
  } else {
    t37 = $[116];
  }
  const lay = t37;
  const t38 = shownList ? lay.items.length : 0;
  let t39;
  if ($[117] !== t38) {
    t39 = {
      count: t38,
      estimate: ROW
    };
    $[117] = t38;
    $[118] = t39;
  } else {
    t39 = $[118];
  }
  const win = useVirtual(t39);
  const attach = win.ref;
  const setListbox = (n_5) => {
    listbox.current = n_5;
    attach(n_5);
  };
  const at = active >= 0 ? shown.findIndex((o_21) => o_21.i === active) : -1;
  const toActiveRef = useLatest(() => {
    const s = lay.slot[at];
    if (open && s !== void 0) {
      win.scrollToIndex(s);
    }
  });
  let t40;
  if ($[119] !== toActiveRef) {
    t40 = () => toActiveRef.current();
    $[119] = toActiveRef;
    $[120] = t40;
  } else {
    t40 = $[120];
  }
  let t41;
  if ($[121] !== active || $[122] !== open || $[123] !== toActiveRef) {
    t41 = [active, open, toActiveRef];
    $[121] = active;
    $[122] = open;
    $[123] = toActiveRef;
    $[124] = t41;
  } else {
    t41 = $[124];
  }
  React.useEffect(t40, t41);
  const select = React.useRef(null);
  React.useLayoutEffect(() => {
    const r = select.current;
    const el_1 = input.current;
    select.current = null;
    if (r && el_1 && el_1.value.length >= r[1]) {
      el_1.setSelectionRange(r[0], r[1]);
    }
  });
  let t42;
  if ($[125] !== props.startIcon) {
    t42 = asIcon(props.startIcon);
    $[125] = props.startIcon;
    $[126] = t42;
  } else {
    t42 = $[126];
  }
  const left_0 = t42;
  const keep = _temp6;
  const listId = base + "-list";
  const t43 = pick;
  let t44;
  if ($[127] !== byIndex || $[128] !== t43) {
    t44 = {
      pick: t43,
      byIndex
    };
    $[127] = byIndex;
    $[128] = t43;
    $[129] = t44;
  } else {
    t44 = $[129];
  }
  const latestRef = useLatest(t44);
  const onMove = setActive;
  let t45;
  if ($[130] !== latestRef) {
    t45 = (i_2) => {
      const l_1 = latestRef.current;
      const o_22 = l_1.byIndex(i_2);
      if (o_22) {
        l_1.pick(o_22);
      }
    };
    $[130] = latestRef;
    $[131] = t45;
  } else {
    t45 = $[131];
  }
  const onPick = t45;
  const activeShown = at >= 0;
  let t46;
  if ($[132] !== filter || $[133] !== text || $[134] !== typed) {
    t46 = typed && filter === void 0 ? text.trim() : "";
    $[132] = filter;
    $[133] = text;
    $[134] = typed;
    $[135] = t46;
  } else {
    t46 = $[135];
  }
  const mark = t46;
  const row_0 = (n_6, top) => {
    let o_23 = shown[n_6];
    if (!o_23) {
      return null;
    }
    if (o_23.add != null) {
      o_23 = {
        ...o_23,
        label: sds.labels.createOption(o_23.add)
      };
    }
    return /* @__PURE__ */ React.createElement(Row, { key: o_23.add != null ? "\0add" : o_23.value, o: o_23, id: base + "-opt-" + o_23.i, index: n_6, slot: lay.slot[n_6] ?? n_6, top, active: o_23.i === active, selected: o_23.add == null && (multi ? chosen.has(o_23.value) : o_23.value === value), size: shown.length, query: o_23.add != null ? "" : mark, onMove, onPick });
  };
  const rows = [];
  const inGroup = _temp7;
  if (shownList) {
    const a = lay.slot[at] ?? -1;
    const out = a >= 0 && (a < win.start || a >= win.end);
    const lone = () => inGroup("ga", shown[at]?.g, shown[at]?.gl, [row_0(at, win.offsetOf(a))]);
    if (out && a < win.start) {
      rows.push(...lone());
    }
    let seg = [];
    let g_1;
    let gl_0;
    const flush = () => {
      if (seg.length) {
        rows.push(...inGroup("g" + g_1, g_1, gl_0, seg));
      }
      seg = [];
    };
    for (let k_0 = win.start; k_0 < win.end; k_0++) {
      const it = lay.items[k_0];
      if (!it) {
        continue;
      }
      if (it.g !== g_1) {
        flush();
        g_1 = it.g;
        gl_0 = it.gl;
      }
      seg.push(it.n >= 0 ? row_0(it.n) : /* @__PURE__ */ React.createElement("div", { key: "h" + it.g, "data-index": k_0, role: "presentation", "aria-hidden": true, className: "srp-combobox__group-label" }, it.gl));
    }
    flush();
    if (out && a >= win.end) {
      rows.push(...lone());
    }
  }
  const field = /* @__PURE__ */ React.createElement("input", { ...rest, ref: mergedRef, type: "text", role: "combobox", "aria-expanded": open, "aria-controls": open ? listId : void 0, "aria-autocomplete": inline ? "both" : "list", "aria-haspopup": "listbox", "aria-activedescendant": open && activeShown ? base + "-opt-" + active : void 0, autoComplete: rest.autoComplete || "off", autoCorrect: "off", autoCapitalize: rest.autoCapitalize ?? "off", spellCheck: false, className: "srp-input__field", value: text, required: multi && values.length ? false : rest.required, "aria-required": rest["aria-required"] ?? (rest.required || void 0), onChange, onCompositionEnd, onKeyDown, onBlur, onPaste, onClick: (e_5) => {
    if (rest.onClick) {
      rest.onClick(e_5);
    }
    if (!open) {
      show("selected");
    }
  } });
  const t47 = cn("srp-input srp-combobox", multi && "srp-combobox--multiple", "srp-input--size-" + size, invalid && "srp-input--invalid", rest.disabled && "srp-input--disabled", rest.readOnly && "srp-input--readonly", props.className);
  const t48 = invalid ? "" : void 0;
  const t49 = rest.disabled ? "" : void 0;
  const t50 = rest.readOnly ? "" : void 0;
  const t51 = open ? "open" : "closed";
  let t52;
  if ($[136] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t52 = (e_6) => pressFocuses(input)(e_6);
    $[136] = t52;
  } else {
    t52 = $[136];
  }
  let t53;
  if ($[137] !== left_0) {
    t53 = left_0 != null && left_0 !== false ? /* @__PURE__ */ React.createElement("span", { className: "srp-input__icon srp-input__icon--start", "aria-hidden": true }, left_0) : null;
    $[137] = left_0;
    $[138] = t53;
  } else {
    t53 = $[138];
  }
  const t54 = multi ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__values" }, values.length ? /* @__PURE__ */ React.createElement("span", { className: "srp-combobox__tags", onMouseDown: keep }, values.map((v_6) => /* @__PURE__ */ React.createElement(Badge, { key: v_6, className: "srp-combobox__tag", removeLabel: sds.labels.remove, onRemove: locked ? void 0 : () => {
    remove(v_6);
    if (input.current) {
      input.current.focus();
    }
  } }, labelOf(v_6)))) : null, field) : field;
  let t55;
  if ($[139] !== clear || $[140] !== keep || $[141] !== name || $[142] !== props.clearLabel || $[143] !== sds || $[144] !== showClear) {
    t55 = showClear ? /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-combobox__button srp-combobox__clear", icon: icons.Close, label: props.clearLabel || sds.labels.clearValue(name || ""), onMouseDown: keep, onClick: clear }) : null;
    $[139] = clear;
    $[140] = keep;
    $[141] = name;
    $[142] = props.clearLabel;
    $[143] = sds;
    $[144] = showClear;
    $[145] = t55;
  } else {
    t55 = $[145];
  }
  const t56 = props.toggleLabel || sds.labels.showOptions;
  const t57 = open ? listId : void 0;
  let t58;
  if ($[146] !== hide || $[147] !== open || $[148] !== show) {
    t58 = () => {
      if (open) {
        hide("trigger");
      } else {
        show("selected");
      }
      if (input.current) {
        input.current.focus();
      }
    };
    $[146] = hide;
    $[147] = open;
    $[148] = show;
    $[149] = t58;
  } else {
    t58 = $[149];
  }
  let t59;
  if ($[150] !== keep || $[151] !== locked || $[152] !== open || $[153] !== t56 || $[154] !== t57 || $[155] !== t58) {
    t59 = /* @__PURE__ */ React.createElement(InputAction, { tabIndex: -1, className: "srp-combobox__button srp-combobox__toggle", icon: icons.ExpandMore, label: t56, "aria-expanded": open, "aria-controls": t57, disabled: locked, onMouseDown: keep, onClick: t58 });
    $[150] = keep;
    $[151] = locked;
    $[152] = open;
    $[153] = t56;
    $[154] = t57;
    $[155] = t58;
    $[156] = t59;
  } else {
    t59 = $[156];
  }
  let t60;
  if ($[157] !== t55 || $[158] !== t59) {
    t60 = /* @__PURE__ */ React.createElement("span", { className: "srp-input__actions" }, t55, t59);
    $[157] = t55;
    $[158] = t59;
    $[159] = t60;
  } else {
    t60 = $[159];
  }
  let t61;
  if ($[160] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t61 = {
      popover: "manual"
    };
    $[160] = t61;
  } else {
    t61 = $[160];
  }
  const t62 = !open || void 0;
  const t63 = !open || void 0;
  const t64 = exit.instant ? "" : void 0;
  let t65;
  if ($[161] !== loading || $[162] !== props.loadingText || $[163] !== sds) {
    t65 = loading ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message", role: "status" }, /* @__PURE__ */ React.createElement(LoaderRing, { size: "sm" }), props.loadingText || sds.labels.loadingResults) : null;
    $[161] = loading;
    $[162] = props.loadingText;
    $[163] = sds;
    $[164] = t65;
  } else {
    t65 = $[164];
  }
  let t66;
  if ($[165] !== win.after || $[166] !== win.before) {
    t66 = win.before || win.after ? {
      "--srp-cbx-before": win.before + "px",
      "--srp-cbx-after": win.after + "px"
    } : void 0;
    $[165] = win.after;
    $[166] = win.before;
    $[167] = t66;
  } else {
    t66 = $[167];
  }
  const t67 = multi || void 0;
  const t68 = rest["aria-labelledby"] || (rest["aria-label"] ? void 0 : fieldLabel);
  const t69 = rest["aria-labelledby"] ? void 0 : rest["aria-label"];
  const t70 = shownList ? rows : null;
  let t71;
  if ($[168] !== listId || $[169] !== setListbox || $[170] !== t66 || $[171] !== t67 || $[172] !== t68 || $[173] !== t69 || $[174] !== t70) {
    t71 = /* @__PURE__ */ React.createElement("div", { ref: setListbox, id: listId, role: "listbox", className: "srp-combobox__listbox", style: t66, "aria-multiselectable": t67, "aria-labelledby": t68, "aria-label": t69 }, t70);
    $[168] = listId;
    $[169] = setListbox;
    $[170] = t66;
    $[171] = t67;
    $[172] = t68;
    $[173] = t69;
    $[174] = t70;
    $[175] = t71;
  } else {
    t71 = $[175];
  }
  let t72;
  if ($[176] !== failed || $[177] !== loading || $[178] !== more || $[179] !== moreText) {
    t72 = more && !loading && !failed ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, moreText) : null;
    $[176] = failed;
    $[177] = loading;
    $[178] = more;
    $[179] = moreText;
    $[180] = t72;
  } else {
    t72 = $[180];
  }
  let t73;
  if ($[181] !== failed || $[182] !== loading || $[183] !== sds) {
    t73 = !loading && failed ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, sds.labels.loadFailed) : null;
    $[181] = failed;
    $[182] = loading;
    $[183] = sds;
    $[184] = t73;
  } else {
    t73 = $[184];
  }
  let t74;
  if ($[185] !== failed || $[186] !== loading || $[187] !== props.emptyText || $[188] !== sds || $[189] !== shown) {
    t74 = !loading && !failed && shown.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "srp-combobox__message" }, props.emptyText ?? sds.labels.noResults) : null;
    $[185] = failed;
    $[186] = loading;
    $[187] = props.emptyText;
    $[188] = sds;
    $[189] = shown;
    $[190] = t74;
  } else {
    t74 = $[190];
  }
  let t75;
  if ($[191] !== keep || $[192] !== t62 || $[193] !== t63 || $[194] !== t64 || $[195] !== t65 || $[196] !== t71 || $[197] !== t72 || $[198] !== t73 || $[199] !== t74) {
    t75 = /* @__PURE__ */ React.createElement("div", { ref: pop, className: "srp-combobox__popup", ...t61, hidden: t62, inert: t63, "data-instant": t64, onMouseDown: keep }, t65, t71, t72, t73, t74);
    $[191] = keep;
    $[192] = t62;
    $[193] = t63;
    $[194] = t64;
    $[195] = t65;
    $[196] = t71;
    $[197] = t72;
    $[198] = t73;
    $[199] = t74;
    $[200] = t75;
  } else {
    t75 = $[200];
  }
  let t76;
  if ($[201] !== multi || $[202] !== props.name || $[203] !== rest.disabled || $[204] !== rest.form || $[205] !== values) {
    t76 = props.name && multi ? values.map((v_7) => /* @__PURE__ */ React.createElement("input", { key: v_7, type: "hidden", name: props.name, form: rest.form, value: v_7, disabled: rest.disabled })) : null;
    $[201] = multi;
    $[202] = props.name;
    $[203] = rest.disabled;
    $[204] = rest.form;
    $[205] = values;
    $[206] = t76;
  } else {
    t76 = $[206];
  }
  let t77;
  if ($[207] !== multi || $[208] !== props.name || $[209] !== rest.disabled || $[210] !== rest.form || $[211] !== value) {
    t77 = props.name && !multi ? /* @__PURE__ */ React.createElement("input", { type: "hidden", name: props.name, form: rest.form, value: value ?? "", disabled: rest.disabled }) : null;
    $[207] = multi;
    $[208] = props.name;
    $[209] = rest.disabled;
    $[210] = rest.form;
    $[211] = value;
    $[212] = t77;
  } else {
    t77 = $[212];
  }
  let t78;
  if ($[213] !== props.style || $[214] !== size || $[215] !== t47 || $[216] !== t48 || $[217] !== t49 || $[218] !== t50 || $[219] !== t51 || $[220] !== t53 || $[221] !== t54 || $[222] !== t60 || $[223] !== t75 || $[224] !== t76 || $[225] !== t77) {
    t78 = /* @__PURE__ */ React.createElement("span", { ref: box, className: t47, "data-invalid": t48, "data-disabled": t49, "data-readonly": t50, style: props.style, "data-component": "combobox", "data-size": size, "data-state": t51, onMouseDown: t52 }, t53, t54, t60, t75, t76, t77);
    $[213] = props.style;
    $[214] = size;
    $[215] = t47;
    $[216] = t48;
    $[217] = t49;
    $[218] = t50;
    $[219] = t51;
    $[220] = t53;
    $[221] = t54;
    $[222] = t60;
    $[223] = t75;
    $[224] = t76;
    $[225] = t77;
    $[226] = t78;
  } else {
    t78 = $[226];
  }
  return t78;
}
function _temp7(key, g_0, gl, kids) {
  return g_0 === void 0 ? kids : [/* @__PURE__ */ React.createElement("div", { key, role: "group", "aria-label": gl, className: "srp-combobox__group" }, kids)];
}
function _temp6(e_4) {
  return e_4.preventDefault();
}
function _temp5(t_2) {
  return t_2.trim();
}
function _temp4(o_8) {
  return !o_8.disabled;
}
function _temp3(o_7) {
  return !o_7.disabled;
}
function _temp2(x) {
  return !x.disabled;
}
function _temp() {
  return /* @__PURE__ */ new Map();
}
var Combobox = /* @__PURE__ */ named("Combobox", ComboboxRender);
export {
  Combobox
};
//# sourceMappingURL=Combobox.js.map
