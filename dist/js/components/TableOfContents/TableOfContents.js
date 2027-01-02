"use client";

// src/components/TableOfContents/TableOfContents.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, domId, omit, useMergedRef } from "../../internal/cn.js";
import { reducedMotion as reduced } from "../../internal/mediaList.js";
import { named } from "../../internal/component.js";
import { pageHash } from "../../internal/hash.js";
import { useSettings } from "../../internal/provider.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import { en as words } from "./labels.js";
var slug = (text) => text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
function TableOfContentsRender(t0) {
  const $ = _c(46);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const L = sds.labels;
  const rest = omit(props, {
    items: 1,
    container: 1,
    headings: 1,
    title: 1,
    offset: 1,
    variant: 1,
    className: 1
  });
  const rail = props.variant === "rail";
  const titleId = domId("srp-toc", React.useId()) + "-title";
  const offset = props.offset ?? 96;
  let t1;
  if ($[0] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t1 = [];
    $[0] = t1;
  } else {
    t1 = $[0];
  }
  const [found, setFound] = React.useState(t1);
  const items = props.items || found;
  const [current, setCurrent] = React.useState(null);
  const selector = props.headings || "h2, h3";
  const pinned = React.useRef(0);
  const styled = useServerStyles(ref);
  React.useEffect(() => {
    if (props.items) {
      return;
    }
    const box = typeof props.container === "string" ? document.querySelector(props.container) : props.container || document.querySelector("main") || document.body;
    if (!box) {
      return;
    }
    let last = "";
    let frameId = 0;
    let hashDone = false;
    const read = () => {
      frameId = 0;
      const used = /* @__PURE__ */ new Set();
      const next = [...box.querySelectorAll(selector)].filter(_temp).map((h_0) => {
        if (!h_0.id) {
          const b = slug(h_0.textContent);
          let id = b;
          let n = 2;
          while (document.getElementById(id) || used.has(id)) {
            id = b + "-" + n++;
          }
          h_0.id = id;
        }
        used.add(h_0.id);
        return {
          id: h_0.id,
          label: h_0.textContent,
          level: Number(h_0.tagName.slice(1)) || 2
        };
      });
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setFound(next);
      }
      if (!hashDone) {
        const hash = pageHash();
        const h_1 = hash ? document.getElementById(hash) : null;
        if (!hash) {
          hashDone = true;
        } else {
          if (h_1 && used.has(hash)) {
            hashDone = true;
            h_1.scrollIntoView({
              block: "start"
            });
          }
        }
      }
    };
    read();
    const watch = new MutationObserver((list) => {
      const mine = _temp2;
      if (frameId || list.every((m) => mine(m.target))) {
        return;
      }
      frameId = requestAnimationFrame(read);
    });
    watch.observe(box, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["hidden"]
    });
    return () => {
      watch.disconnect();
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [props.items, props.container, selector]);
  const ids = items.map(_temp3).join("\n");
  React.useEffect(() => {
    if (!ids) {
      return;
    }
    const list_0 = ids.split("\n");
    let frame = 0;
    const scroller = () => {
      for (let e_0 = document.getElementById(list_0[0] ?? "")?.parentElement; e_0 && e_0 !== document.body && e_0 !== document.documentElement; e_0 = e_0.parentElement) {
        const o = getComputedStyle(e_0).overflowY;
        if ((o === "auto" || o === "scroll" || o === "overlay") && e_0.scrollHeight > e_0.clientHeight) {
          return e_0;
        }
      }
      return null;
    };
    const update = () => {
      frame = 0;
      if (Date.now() < pinned.current) {
        return;
      }
      const pane = scroller();
      const top = pane ? pane.getBoundingClientRect().top : 0;
      let at = null;
      for (const id_0 of list_0) {
        const h_2 = document.getElementById(id_0);
        if (!h_2) {
          continue;
        }
        if (h_2.getBoundingClientRect().top - top - offset <= 1 || at == null) {
          at = id_0;
        } else {
          break;
        }
      }
      const bottom = pane ? pane.scrollTop > 0 && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2 : window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (bottom) {
        const last_0 = list_0[list_0.length - 1];
        if (last_0 && document.getElementById(last_0)) {
          at = last_0;
        }
      }
      setCurrent(at);
    };
    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };
    const onEnd = () => {
      pinned.current = 0;
    };
    update();
    const opts = {
      capture: true,
      passive: true
    };
    document.addEventListener("scroll", onScroll, opts);
    document.addEventListener("scrollend", onEnd, {
      capture: true
    });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, opts);
      document.removeEventListener("scrollend", onEnd, {
        capture: true
      });
      window.removeEventListener("resize", onScroll);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [ids, offset]);
  const go = (e_1, id_1) => {
    if (e_1.defaultPrevented || e_1.button !== 0 || e_1.metaKey || e_1.ctrlKey || e_1.shiftKey || e_1.altKey) {
      return;
    }
    const h_3 = document.getElementById(id_1);
    if (!h_3) {
      return;
    }
    e_1.preventDefault();
    pinned.current = Date.now() + 1e3;
    h_3.scrollIntoView({
      behavior: reduced(h_3) ? "auto" : "smooth",
      block: "start"
    });
    if (!h_3.hasAttribute("tabindex")) {
      h_3.setAttribute("tabindex", "-1");
    }
    h_3.focus({
      preventScroll: true
    });
    if (pageHash() !== id_1) {
      window.history.pushState(null, "", "#" + id_1);
    }
    setCurrent(id_1);
  };
  const reveal = _temp4;
  const [open, setOpen] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const navEl = React.useRef(null);
  let t2;
  if ($[1] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = (n_1) => {
      navEl.current = n_1;
    };
    $[1] = t2;
  } else {
    t2 = $[1];
  }
  const setNav = useMergedRef(styled, t2);
  let t3;
  if ($[2] !== open || $[3] !== setOpen) {
    t3 = () => {
      if (!open) {
        return;
      }
      const away = (e_3) => {
        if (navEl.current && !navEl.current.contains(e_3.target)) {
          setOpen(false);
        }
      };
      document.addEventListener("pointerdown", away, true);
      return () => document.removeEventListener("pointerdown", away, true);
    };
    $[2] = open;
    $[3] = setOpen;
    $[4] = t3;
  } else {
    t3 = $[4];
  }
  let t4;
  if ($[5] !== open) {
    t4 = [open];
    $[5] = open;
    $[6] = t4;
  } else {
    t4 = $[6];
  }
  React.useEffect(t3, t4);
  const [hovered, setHovered] = React.useState(false);
  let t5;
  if ($[7] !== dismissed || $[8] !== hovered || $[9] !== open || $[10] !== setDismissed || $[11] !== setOpen) {
    t5 = () => {
      if (!(hovered || open) || dismissed) {
        return;
      }
      const esc = (e_4) => {
        if (e_4.key === "Escape" && !e_4.defaultPrevented) {
          e_4.preventDefault();
          setDismissed(true);
          setOpen(false);
        }
      };
      document.addEventListener("keydown", esc);
      return () => document.removeEventListener("keydown", esc);
    };
    $[7] = dismissed;
    $[8] = hovered;
    $[9] = open;
    $[10] = setDismissed;
    $[11] = setOpen;
    $[12] = t5;
  } else {
    t5 = $[12];
  }
  let t6;
  if ($[13] !== dismissed || $[14] !== hovered || $[15] !== open) {
    t6 = [hovered, open, dismissed];
    $[13] = dismissed;
    $[14] = hovered;
    $[15] = open;
    $[16] = t6;
  } else {
    t6 = $[16];
  }
  React.useEffect(t5, t6);
  const railHandlers = rail ? {
    onKeyDown: (e_5) => {
      if (props.onKeyDown) {
        props.onKeyDown(e_5);
      }
      if (e_5.key === "Escape" && !e_5.defaultPrevented && !dismissed) {
        e_5.preventDefault();
        e_5.stopPropagation();
        setDismissed(true);
        setOpen(false);
      }
    },
    onPointerEnter: (e_6) => {
      if (props.onPointerEnter) {
        props.onPointerEnter(e_6);
      }
      if (e_6.pointerType === "mouse") {
        setHovered(true);
      }
    },
    onPointerLeave: (e_7) => {
      if (props.onPointerLeave) {
        props.onPointerLeave(e_7);
      }
      if (e_7.pointerType === "mouse") {
        setHovered(false);
      }
      if (e_7.pointerType === "mouse" && navEl.current && !navEl.current.contains(document.activeElement)) {
        setDismissed(false);
      }
    },
    onFocus: (e_8) => {
      if (props.onFocus) {
        props.onFocus(e_8);
      }
      if (!e_8.currentTarget.contains(e_8.relatedTarget)) {
        setDismissed(false);
      }
    },
    onBlur: (e_9) => {
      if (props.onBlur) {
        props.onBlur(e_9);
      }
      if (!e_9.currentTarget.contains(e_9.relatedTarget)) {
        setDismissed(false);
        setOpen(false);
      }
    }
  } : null;
  const title = props.title === void 0 ? L.tocTitle : props.title;
  const titled = title != null && title !== false && title !== "";
  const minLevel = items.reduce(_temp5, 6);
  const t7 = "srp-toc__list";
  const t8 = "list";
  const t9 = items.map((it) => /* @__PURE__ */ React.createElement("li", { key: it.id, className: "srp-toc__item", style: {
    "--srp-toc-depth": Math.max(0, (it.level ?? 2) - minLevel)
  } }, /* @__PURE__ */ React.createElement("a", { className: "srp-toc__link", href: "#" + it.id, "aria-current": current === it.id ? "location" : void 0, onClick: (e_10) => {
    go(e_10, it.id);
    if (rail) {
      setOpen(false);
    }
  } }, it.label)));
  let t10;
  if ($[17] !== t9) {
    t10 = /* @__PURE__ */ React.createElement("ul", { className: t7, role: t8 }, t9);
    $[17] = t9;
    $[18] = t10;
  } else {
    t10 = $[18];
  }
  const list_1 = t10;
  let t11;
  if ($[19] !== title || $[20] !== titleId || $[21] !== titled) {
    t11 = titled ? /* @__PURE__ */ React.createElement("p", { className: "srp-toc__title", id: titleId }, title) : null;
    $[19] = title;
    $[20] = titleId;
    $[21] = titled;
    $[22] = t11;
  } else {
    t11 = $[22];
  }
  const head = t11;
  if (props.items && !props.items.length) {
    return null;
  }
  const t12 = rail && "srp-toc--rail";
  let t13;
  if ($[23] !== props.className || $[24] !== t12) {
    t13 = cn("srp-toc", t12, props.className);
    $[23] = props.className;
    $[24] = t12;
    $[25] = t13;
  } else {
    t13 = $[25];
  }
  const t14 = rail ? "rail" : void 0;
  const t15 = rail && open ? "" : void 0;
  const t16 = rail && dismissed ? "" : void 0;
  const t17 = props["aria-label"] || props["aria-labelledby"] || !titled ? props["aria-labelledby"] : titleId;
  let t18;
  if ($[26] !== current || $[27] !== head || $[28] !== items || $[29] !== list_1 || $[30] !== minLevel || $[31] !== rail || $[32] !== reveal || $[33] !== setDismissed || $[34] !== setOpen) {
    t18 = rail ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "srp-toc__rail", "aria-hidden": "true", onPointerDown: (e_11) => {
      if (e_11.pointerType !== "mouse") {
        setDismissed(false);
        setOpen(_temp6);
      }
    } }, items.map((it_0) => /* @__PURE__ */ React.createElement("span", { key: it_0.id, className: "srp-toc__dash", "data-current": current === it_0.id ? "" : void 0, style: {
      "--srp-toc-depth": Math.min(2, Math.max(0, (it_0.level ?? 2) - minLevel))
    } }))), /* @__PURE__ */ React.createElement("div", { className: "srp-toc__panel", onFocus: rail ? reveal : void 0 }, head, list_1)) : /* @__PURE__ */ React.createElement(React.Fragment, null, head, list_1);
    $[26] = current;
    $[27] = head;
    $[28] = items;
    $[29] = list_1;
    $[30] = minLevel;
    $[31] = rail;
    $[32] = reveal;
    $[33] = setDismissed;
    $[34] = setOpen;
    $[35] = t18;
  } else {
    t18 = $[35];
  }
  let t19;
  if ($[36] !== railHandlers || $[37] !== rest || $[38] !== setNav || $[39] !== t13 || $[40] !== t14 || $[41] !== t15 || $[42] !== t16 || $[43] !== t17 || $[44] !== t18) {
    t19 = /* @__PURE__ */ React.createElement("nav", { ...rest, ...railHandlers, ref: setNav, className: t13, "data-component": "table-of-contents", "data-variant": t14, "data-open": t15, "data-dismissed": t16, "aria-labelledby": t17 }, t18);
    $[36] = railHandlers;
    $[37] = rest;
    $[38] = setNav;
    $[39] = t13;
    $[40] = t14;
    $[41] = t15;
    $[42] = t16;
    $[43] = t17;
    $[44] = t18;
    $[45] = t19;
  } else {
    t19 = $[45];
  }
  return t19;
}
function _temp6(o_0) {
  return !o_0;
}
function _temp5(m_0, i_0) {
  return Math.min(m_0, i_0.level ?? 2);
}
function _temp4(e_2) {
  const p = e_2.currentTarget;
  const a = e_2.target.getBoundingClientRect();
  const r = p.getBoundingClientRect();
  const k = r.height / p.offsetHeight || 1;
  const top_0 = (a.top - r.top) / k - p.clientTop + p.scrollTop;
  const end = top_0 + a.height / k;
  if (top_0 < p.scrollTop) {
    p.scrollTop = top_0;
  } else {
    if (end > p.scrollTop + p.clientHeight) {
      p.scrollTop = end - p.clientHeight;
    }
  }
}
function _temp3(i) {
  return i.id;
}
function _temp2(n_0) {
  const e = n_0 instanceof Element ? n_0 : n_0.parentElement;
  return !!e && !!e.closest("[data-component='table-of-contents']");
}
function _temp(h) {
  return !h.closest("[data-component='table-of-contents']") && !h.closest('[hidden]:not([hidden="until-found"])');
}
var TableOfContents = /* @__PURE__ */ named("TableOfContents", TableOfContentsRender);
export {
  TableOfContents
};
//# sourceMappingURL=TableOfContents.js.map
