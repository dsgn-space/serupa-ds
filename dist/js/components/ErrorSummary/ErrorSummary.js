"use client";

// src/components/ErrorSummary/ErrorSummary.tsx
import { c as _c } from "../../internal/memoCache.js";
import { numberFormat } from "../../internal/intl.js";
import * as React from "react";
import { cn, hasContent, useMergedRef } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { summaryTookFocus } from "../../internal/summaryFocus.js";
import { en as words } from "./labels.js";
import { FormErrorsContext } from "../../internal/formErrors.js";
function ErrorSummaryRender(t0) {
  const $ = _c(15);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const locale = useLocale();
  const {
    errors,
    title,
    headingLevel,
    description,
    autoFocus,
    className,
    ...rest
  } = props;
  const box = React.useRef(null);
  const heading = React.useId();
  const form = React.useContext(FormErrorsContext);
  const fromForm = errors == null && form != null;
  const list = errors || (form ? form.list() : []);
  const said = React.useRef("");
  React.useEffect(() => {
    const n = box.current;
    const links = n && n.querySelector("ul");
    const now = !n ? "" : fromForm && form ? "v" + form.version : list.map(_temp).join("\n") + "\n" + (links ? links.textContent : "");
    if (now === said.current) {
      return;
    }
    if (now && autoFocus !== false && n) {
      if (typeof n.checkVisibility === "function" && !n.checkVisibility()) {
        return;
      }
      n.focus();
      summaryTookFocus(n);
    }
    said.current = now;
  });
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = (n_0) => {
      box.current = n_0;
    };
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  const mergedRef = useMergedRef(ref, t1);
  if (!list.length) {
    return null;
  }
  const level = [2, 3, 4, 5, 6].indexOf(headingLevel) < 0 ? 2 : headingLevel;
  const t2 = "region";
  const t3 = -1;
  const t4 = cn("srp-error-summary", className);
  const t5 = "error-summary";
  let t6;
  if ($[1] !== heading) {
    t6 = {
      id: heading,
      className: "srp-error-summary__title"
    };
    $[1] = heading;
    $[2] = t6;
  } else {
    t6 = $[2];
  }
  const t7 = React.createElement("h" + level, t6, hasContent(title) ? title : sds.labels.errorSummaryTitle(list.length, numberFormat(locale).format(list.length)));
  const t8 = hasContent(description) ? /* @__PURE__ */ React.createElement("div", { className: "srp-error-summary__description" }, description) : null;
  let t9;
  if ($[3] !== list) {
    t9 = list.map(_temp2);
    $[3] = list;
    $[4] = t9;
  } else {
    t9 = $[4];
  }
  let t10;
  if ($[5] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("ul", { className: "srp-error-summary__list", role: "list" }, t9);
    $[5] = t9;
    $[6] = t10;
  } else {
    t10 = $[6];
  }
  let t11;
  if ($[7] !== heading || $[8] !== mergedRef || $[9] !== rest || $[10] !== t10 || $[11] !== t4 || $[12] !== t7 || $[13] !== t8) {
    t11 = /* @__PURE__ */ React.createElement("div", { role: t2, tabIndex: t3, "aria-labelledby": heading, ...rest, ref: mergedRef, className: t4, "data-component": t5 }, t7, t8, t10);
    $[7] = heading;
    $[8] = mergedRef;
    $[9] = rest;
    $[10] = t10;
    $[11] = t4;
    $[12] = t7;
    $[13] = t8;
    $[14] = t11;
  } else {
    t11 = $[14];
  }
  return t11;
}
function _temp2(e_0, k) {
  return /* @__PURE__ */ React.createElement("li", { key: e_0.field + k, className: "srp-error-summary__item" }, /* @__PURE__ */ React.createElement("a", { className: "srp-error-summary__link", href: "#" + e_0.field, onClick: (ev) => go(ev, e_0.field) }, e_0.message));
}
function _temp(e) {
  return e.field;
}
var ErrorSummary = /* @__PURE__ */ named("ErrorSummary", ErrorSummaryRender);
function go(ev, field) {
  const doc = ev.currentTarget.ownerDocument, to = doc.getElementById(field);
  if (!to || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  ev.preventDefault();
  let hid = 0;
  for (let h; h = to.closest("[hidden=until-found]"); hid = 1) {
    h.dispatchEvent(new Event("beforematch"));
    h.removeAttribute("hidden");
  }
  if (hid) setTimeout(() => land(to));
  else land(to);
}
function land(to) {
  const target = inner(to), input = target, set = target.closest("fieldset");
  const legend = set && (input.type === "radio" || input.type === "checkbox") ? set.querySelector("legend") : null;
  const shown = legend || target === to && input.labels && input.labels[0] || to;
  if (typeof shown.scrollIntoView === "function") shown.scrollIntoView({
    block: "start"
  });
  target.focus({
    preventScroll: true
  });
}
var FOCUSABLE = "input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";
function inner(to) {
  if (to.matches(FOCUSABLE) || to.isContentEditable) return to;
  return to.querySelector("input:checked:not(:disabled), [aria-checked=true]:not([aria-disabled=true])") || to.querySelector(FOCUSABLE) || to;
}
export {
  ErrorSummary
};
//# sourceMappingURL=ErrorSummary.js.map
