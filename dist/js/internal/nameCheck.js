// src/internal/nameCheck.ts
import * as React from "react";
import { useMergedRef } from "./cn.js";
import { warnOnce } from "./warn.js";
import { byId } from "./root.js";
function hasName(el, group = false, labelsFor) {
  const says = (n) => !!n && !!((n.getAttribute("aria-label") || "").trim() || (n.textContent || "").trim());
  const by = el.getAttribute("aria-labelledby");
  if (by && by.split(/\s+/).some((id) => says(byId(el, id)))) return true;
  if ((el.getAttribute("aria-label") || "").trim() || (el.getAttribute("title") || "").trim()) return true;
  const around = el.closest("label");
  if (around && around.control === el && says(around)) return true;
  const labels = labelsFor ? labelsFor(el) : el.labels;
  if (labels && Array.from(labels).some(says)) return true;
  const set = group ? el.closest("fieldset") : null;
  return !!set && says(set.querySelector(":scope > legend"));
}
var due = [];
function check(el, group, warn) {
  if (due.push([el, group, warn]) > 1) return;
  queueMicrotask(function() {
    const list = due.splice(0);
    const index = /* @__PURE__ */ new Map();
    const labelsFor = (e) => {
      const root = e.getRootNode();
      let ids = index.get(root);
      if (!ids) {
        ids = /* @__PURE__ */ new Map();
        for (const l of root.querySelectorAll("label[for]")) {
          const all = ids.get(l.htmlFor);
          if (all) all.push(l);
          else ids.set(l.htmlFor, [l]);
        }
        index.set(root, ids);
      }
      return "labels" in e && e.id && ids.get(e.id) || [];
    };
    for (const [e, g, w] of list) if (e.isConnected && !hasName(e, g, labelsFor)) w();
  });
}
function useNameCheck(component, how, ref) {
  const node = React.useRef(null);
  React.useEffect(function() {
    if (process.env.NODE_ENV !== "production" && node.current) {
      const el = node.current;
      check(el, how === NAME_HOW.group, () => warnOnce("no-name", `${component} has no accessible name, so a screen reader announces only its role. ${HOW[how]}`, "name:" + component));
    }
  }, [component, how]);
  return useMergedRef(ref, function(n) {
    node.current = n;
  });
}
var NAME_HOW = { field: "field", group: "group", label: "label", title: "title" };
var HOW = {
  field: "Put it in a Field with a label, or give it a <label htmlFor>, aria-label or aria-labelledby.",
  group: "Put it in a Field group with a label, or give it aria-label or aria-labelledby.",
  label: "Give it a label, or an aria-label.",
  title: "Give it a title, or aria-label or aria-labelledby."
};
export {
  NAME_HOW,
  hasName,
  useNameCheck
};
//# sourceMappingURL=nameCheck.js.map
