"use client";

// src/components/OfflineBanner/OfflineBanner.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, omit, useMergedRef, useIsoLayoutEffect } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { announce } from "../../internal/announce.js";
import { activeIn } from "../../internal/root.js";
import { useSettings } from "../../internal/provider.js";
import { feedbackHold } from "../../internal/timing.js";
import { useExit } from "../../internal/useExit.js";
import { Icon } from "../Icon/Icon.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
var listen = (cb) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
var claims = /* @__PURE__ */ new WeakMap();
var rootSpaces = {
  top: /* @__PURE__ */ new Map(),
  bottom: /* @__PURE__ */ new Map()
};
var claimRoom = (el, prop, who) => {
  const mine = claims.get(el) || {};
  claims.set(el, mine);
  const claim = mine[prop] || (mine[prop] = {
    had: el.style[prop],
    base: getComputedStyle(el)[prop],
    spaces: /* @__PURE__ */ new Map()
  });
  let gone = false;
  return {
    set(space) {
      if (gone) return;
      claim.spaces.set(who, space);
      el.style[prop] = "calc(" + claim.base + " + " + Math.max(...claim.spaces.values()) + "px)";
    },
    drop() {
      gone = true;
      claim.spaces.delete(who);
      if (claim.spaces.size) el.style[prop] = "calc(" + claim.base + " + " + Math.max(...claim.spaces.values()) + "px)";
      else {
        el.style[prop] = claim.had;
        mine[prop] = void 0;
      }
    }
  };
};
var setRootSpace = (root, edge, who, space) => {
  const spaces = rootSpaces[edge], name = "--srp-offline-banner-space-" + edge;
  if (space === null) spaces.delete(who);
  else spaces.set(who, space);
  if (spaces.size) root.style.setProperty(name, Math.max(...spaces.values()) + "px");
  else root.style.removeProperty(name);
};
var browserOnline = () => navigator.onLine;
var serverOnline = () => true;
function OfflineBannerRender(t0) {
  const $ = _c(42);
  let props;
  let ref;
  let t1;
  if ($[0] !== t0) {
    ({
      ref,
      ...props
    } = t0);
    t1 = omit(props, {
      online: 1,
      placement: 1,
      children: 1,
      onOnlineChange: 1,
      className: 1
    });
    $[0] = t0;
    $[1] = props;
    $[2] = ref;
    $[3] = t1;
  } else {
    props = $[1];
    ref = $[2];
    t1 = $[3];
  }
  const rest = t1;
  const labels = useSettings(words).labels;
  const browser = React.useSyncExternalStore(listen, browserOnline, serverOnline);
  const online = props.online ?? browser;
  const [back, setBack] = React.useState(false);
  const [instant, setInstant] = React.useState(!online);
  const was = React.useRef(null);
  const onChange = React.useRef(props.onOnlineChange);
  let t2;
  if ($[4] !== props.onOnlineChange) {
    t2 = () => {
      onChange.current = props.onOnlineChange;
    };
    $[4] = props.onOnlineChange;
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  React.useEffect(t2);
  let t3;
  let t4;
  if ($[6] !== labels || $[7] !== online || $[8] !== props.online) {
    t3 = () => {
      const before = was.current;
      const now = before === null && props.online === void 0 ? browserOnline() : online;
      was.current = now;
      if (before === now || before === null && now) {
        return;
      }
      announce(now ? labels.backOnline : labels.offline);
      if (before !== null) {
        onChange.current?.(now);
        setInstant(false);
      } else {
        setInstant(true);
      }
      setBack(now);
    };
    t4 = [online, props.online, labels];
    $[6] = labels;
    $[7] = online;
    $[8] = props.online;
    $[9] = t3;
    $[10] = t4;
  } else {
    t3 = $[9];
    t4 = $[10];
  }
  React.useEffect(t3, t4);
  let t5;
  let t6;
  if ($[11] !== back) {
    t5 = () => {
      if (!back) {
        return;
      }
      const t = setTimeout(() => setBack(false), feedbackHold);
      return () => clearTimeout(t);
    };
    t6 = [back];
    $[11] = back;
    $[12] = t5;
    $[13] = t6;
  } else {
    t5 = $[12];
    t6 = $[13];
  }
  React.useEffect(t5, t6);
  const open = !online || back;
  const bar = React.useRef(null);
  const {
    leaving
  } = useExit(open, bar);
  const [shown, setShown] = React.useState("offline");
  if (open && shown !== (online ? "back" : "offline")) {
    setShown(online ? "back" : "offline");
  }
  const placement = props.placement === "top" || props.placement === "inline" ? props.placement : "bottom";
  let t7;
  let t8;
  if ($[14] !== open || $[15] !== placement) {
    t7 = () => {
      const n = bar.current;
      const root = document.documentElement;
      const body = document.body;
      if (!open || !n || placement === "inline") {
        return;
      }
      const side = placement === "bottom" ? "paddingBlockEnd" : "paddingBlockStart";
      const nav = placement === "top" ? document.querySelector(".srp-navbar--sticky") : null;
      const room = nav || body;
      const prop = nav ? "marginBlockEnd" : side;
      const me = {};
      const claim = claimRoom(room, prop, me);
      const set = () => {
        const cs = getComputedStyle(n);
        const g = cs.getPropertyValue("--srp-offline-gap").trim();
        const gap = /rem$/.test(g) ? parseFloat(g) * parseFloat(getComputedStyle(root).fontSize) : parseFloat(g) || 8;
        const inset = parseFloat(placement === "bottom" ? cs.bottom : cs.top) || 0;
        const space = Math.ceil(n.offsetHeight + inset + gap);
        setRootSpace(root, placement, me, space);
        claim.set(Math.max(0, space - (nav ? Math.floor(nav.getBoundingClientRect().height) : 0)));
      };
      set();
      const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);
      if (ro) {
        ro.observe(n);
        if (nav) {
          ro.observe(nav);
        }
      }
      window.addEventListener("resize", set);
      let raf = 0;
      const onFocus = (e) => {
        const t_0 = typeof e.composedPath === "function" ? e.composedPath()[0] : e.target;
        if (!(t_0 instanceof Element) || n.contains(t_0) || t_0.closest("dialog, [popover]")) {
          return;
        }
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const b = n.getBoundingClientRect();
          const r = t_0.getBoundingClientRect();
          const by = placement === "bottom" ? Math.max(0, r.bottom - b.top + 8) : Math.min(0, r.top - b.bottom - 8);
          if (activeIn(t_0) === t_0 && (placement === "bottom" ? r.bottom > b.top : r.top < b.bottom)) {
            window.scrollBy(0, by);
          }
        });
      };
      document.addEventListener("focusin", onFocus);
      return () => {
        if (ro) {
          ro.disconnect();
        }
        cancelAnimationFrame(raf);
        document.removeEventListener("focusin", onFocus);
        window.removeEventListener("resize", set);
        setRootSpace(root, placement, me, null);
        claim.drop();
      };
    };
    t8 = [open, placement];
    $[14] = open;
    $[15] = placement;
    $[16] = t7;
    $[17] = t8;
  } else {
    t7 = $[16];
    t8 = $[17];
  }
  useIsoLayoutEffect(t7, t8);
  let t9;
  if ($[18] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t9 = (n_0) => {
      bar.current = n_0;
    };
    $[18] = t9;
  } else {
    t9 = $[18];
  }
  const mergedRef = useMergedRef(ref, t9);
  if (!open && !leaving) {
    return null;
  }
  const t10 = `srp-offline-banner--${placement}`;
  let t11;
  if ($[19] !== props.className || $[20] !== t10) {
    t11 = cn("srp-offline-banner", t10, props.className);
    $[19] = props.className;
    $[20] = t10;
    $[21] = t11;
  } else {
    t11 = $[21];
  }
  const t12 = instant ? "" : void 0;
  const t13 = open ? void 0 : "";
  const t14 = open ? void 0 : true;
  const t15 = shown === "back" ? icons.CloudDone : icons.CloudOff;
  let t16;
  if ($[22] !== t15) {
    t16 = /* @__PURE__ */ React.createElement(Icon, { className: "srp-offline-banner__icon", icon: t15 });
    $[22] = t15;
    $[23] = t16;
  } else {
    t16 = $[23];
  }
  const t17 = shown === "back" ? labels.backOnline : labels.offline;
  let t18;
  if ($[24] !== t17) {
    t18 = /* @__PURE__ */ React.createElement("strong", { className: "srp-offline-banner__title" }, t17);
    $[24] = t17;
    $[25] = t18;
  } else {
    t18 = $[25];
  }
  let t19;
  if ($[26] !== props.children || $[27] !== shown) {
    t19 = shown === "offline" && props.children ? /* @__PURE__ */ React.createElement(React.Fragment, null, " ", props.children) : null;
    $[26] = props.children;
    $[27] = shown;
    $[28] = t19;
  } else {
    t19 = $[28];
  }
  let t20;
  if ($[29] !== t18 || $[30] !== t19) {
    t20 = /* @__PURE__ */ React.createElement("span", { className: "srp-offline-banner__text" }, t18, t19);
    $[29] = t18;
    $[30] = t19;
    $[31] = t20;
  } else {
    t20 = $[31];
  }
  let t21;
  if ($[32] !== mergedRef || $[33] !== rest || $[34] !== shown || $[35] !== t11 || $[36] !== t12 || $[37] !== t13 || $[38] !== t14 || $[39] !== t16 || $[40] !== t20) {
    t21 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: mergedRef, className: t11, "data-component": "offline-banner", "data-instant": t12, "data-state": shown, "data-leaving": t13, inert: t14 }, t16, t20);
    $[32] = mergedRef;
    $[33] = rest;
    $[34] = shown;
    $[35] = t11;
    $[36] = t12;
    $[37] = t13;
    $[38] = t14;
    $[39] = t16;
    $[40] = t20;
    $[41] = t21;
  } else {
    t21 = $[41];
  }
  return t21;
}
var OfflineBanner = /* @__PURE__ */ named("OfflineBanner", OfflineBannerRender);
export {
  OfflineBanner
};
//# sourceMappingURL=OfflineBanner.js.map
