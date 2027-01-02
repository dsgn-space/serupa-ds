"use client";

// src/components/ImageCropper/ImageCropper.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { ariaName, ariaOn } from "../../internal/ariaOn.js";
import { cn, domId, omit, useIsoLayoutEffect, useMergedRef } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { listenForInput, moveFocus } from "../../internal/lastInput.js";
import { useSettings } from "../../internal/provider.js";
import { useFieldsetDisabled } from "../../internal/useFieldsetDisabled.js";
import { FieldContext, useFieldControl } from "../../internal/field.js";
import { useFieldLabel } from "../../internal/fieldLabel.js";
import { delegateFocus } from "../../internal/focus.js";
import { NAME_HOW, useNameCheck } from "../../internal/nameCheck.js";
import { useServerStyles } from "../../internal/serverStyles.js";
import * as icons from "../../material/builtin.js";
import { Icon } from "../Icon/Icon.js";
import { warnOnce } from "../../internal/warn.js";
import { announce } from "../../internal/announce.js";
import { IconButton } from "../IconButton/IconButton.js";
import { Slider } from "../Slider/Slider.js";
import { en as words } from "./labels.js";
import { isComposing } from "../../internal/ime.js";
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function areaOf(nw, nh, aspect, zoom, cx, cy) {
  let w = nw, h = nw / aspect;
  if (h > nh) {
    h = nh;
    w = nh * aspect;
  }
  w /= zoom;
  h /= zoom;
  return {
    x: clamp(cx * nw - w / 2, 0, nw - w),
    y: clamp(cy * nh - h / 2, 0, nh - h),
    width: w,
    height: h
  };
}
function viewOf(nw, nh, aspect, maxZoom, a) {
  const full = areaOf(nw, nh, aspect, 1, 0.5, 0.5);
  return {
    zoom: clamp(Math.round(full.width / Math.max(1, a.width) * 1e3) / 1e3, 1, maxZoom),
    center: [(a.x + a.width / 2) / nw, (a.y + a.height / 2) / nh]
  };
}
var whole = (a) => ({
  x: Math.round(a.x),
  y: Math.round(a.y),
  width: Math.round(a.width),
  height: Math.round(a.height)
});
function cropImage(src, area, options = {}) {
  if (typeof document === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    if (options.crossOrigin !== void 0) img.crossOrigin = options.crossOrigin || "anonymous";
    img.onload = () => {
      const w = Math.max(1, Math.round(options.width || area.width)), h = Math.max(1, Math.round(w * area.height / area.width));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      if (!g) {
        resolve(null);
        return;
      }
      g.imageSmoothingQuality = "high";
      g.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, w, h);
      try {
        c.toBlob((b) => resolve(b), options.type || "image/png", options.quality);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
var OWN = {
  src: 1,
  crop: 1,
  defaultCrop: 1,
  aspect: 1,
  shape: 1,
  defaultZoom: 1,
  maxZoom: 1,
  onCropChange: 1,
  crossOrigin: 1,
  disabled: 1,
  className: 1,
  style: 1
};
var STEP = 0.1;
var TAP = 4;
function ImageCropperRender(t0) {
  const $ = _c(156);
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
  const props = useFieldControl(given);
  const nameRef = useNameCheck("ImageCropper", NAME_HOW.group);
  if (process.env.NODE_ENV !== "production" && props.shape === "round") {
    warnOnce("shape-round", 'ImageCropper: shape="round" is now shape="circle", the name Avatar and Skeleton use. "round" goes in the next major release.', "shape-round:ImageCropper");
  }
  const fieldLabel = useFieldLabel(props.id);
  let t1;
  if ($[3] !== props) {
    t1 = omit(props, OWN);
    $[3] = props;
    $[4] = t1;
  } else {
    t1 = $[4];
  }
  const rest = t1;
  const L = useSettings(words).labels;
  const base = domId("srp-crop", React.useId());
  let t2;
  if ($[5] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t2 = [];
    $[5] = t2;
  } else {
    t2 = $[5];
  }
  useIsoLayoutEffect(listenForInput, t2);
  const root = React.useRef(null);
  const frame = React.useRef(null);
  const disabled = useFieldsetDisabled(root) || !!props.disabled || ariaOn(props["aria-disabled"]);
  const aspect = props.aspect && props.aspect > 0 && isFinite(props.aspect) ? props.aspect : 1;
  const maxZoom = Math.max(1, props.maxZoom || 4);
  const t3 = props.defaultZoom || 1;
  let t4;
  if ($[6] !== maxZoom || $[7] !== t3) {
    t4 = clamp(t3, 1, maxZoom);
    $[6] = maxZoom;
    $[7] = t3;
    $[8] = t4;
  } else {
    t4 = $[8];
  }
  const first = t4;
  const [nat, setNat] = React.useState(null);
  const [failed, setFailed] = React.useState(false);
  const [ownZoom, setZoom] = React.useState(first);
  let t5;
  if ($[9] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t5 = [0.5, 0.5];
    $[9] = t5;
  } else {
    t5 = $[9];
  }
  const [ownCenter, setCenter] = React.useState(t5);
  const [shown, setShown] = React.useState(props.src);
  const [gen, setGen] = React.useState(0);
  if (shown !== props.src) {
    setShown(props.src);
    setGen(gen + 1);
    setNat(null);
    setFailed(false);
    setZoom(first);
    setCenter([0.5, 0.5]);
  }
  let t6;
  if ($[10] !== aspect || $[11] !== maxZoom || $[12] !== nat || $[13] !== props.crop) {
    t6 = nat && props.crop ? viewOf(nat[0], nat[1], aspect, maxZoom, props.crop) : null;
    $[10] = aspect;
    $[11] = maxZoom;
    $[12] = nat;
    $[13] = props.crop;
    $[14] = t6;
  } else {
    t6 = $[14];
  }
  const ctl = t6;
  const zoom = ctl ? ctl.zoom : ownZoom;
  const center = ctl ? ctl.center : ownCenter;
  let t7;
  if ($[15] !== aspect || $[16] !== center || $[17] !== nat || $[18] !== zoom) {
    t7 = nat ? areaOf(nat[0], nat[1], aspect, zoom, center[0], center[1]) : null;
    $[15] = aspect;
    $[16] = center;
    $[17] = nat;
    $[18] = zoom;
    $[19] = t7;
  } else {
    t7 = $[19];
  }
  const area = t7;
  let t8;
  if ($[20] !== area || $[21] !== aspect || $[22] !== maxZoom || $[23] !== props) {
    t8 = (n, z, cx, cy) => {
      const zz = clamp(Math.round(z * 1e3) / 1e3, 1, maxZoom);
      const a = areaOf(n[0], n[1], aspect, zz, cx, cy);
      const c = [(a.x + a.width / 2) / n[0], (a.y + a.height / 2) / n[1]];
      setZoom(zz);
      setCenter(c);
      const w = whole(a);
      const was = area && whole(area);
      if (props.onCropChange && !(was && w.x === was.x && w.y === was.y && w.width === was.width && w.height === was.height)) {
        props.onCropChange(w);
      }
    };
    $[20] = area;
    $[21] = aspect;
    $[22] = maxZoom;
    $[23] = props;
    $[24] = t8;
  } else {
    t8 = $[24];
  }
  const go = t8;
  const zoomOut = React.useRef(null);
  const zoomIn = React.useRef(null);
  const pressed = React.useRef(null);
  let t10;
  let t9;
  if ($[25] !== maxZoom || $[26] !== zoom) {
    t9 = () => {
      const p = pressed.current;
      pressed.current = null;
      if (p === "in" && zoom >= maxZoom) {
        zoomOut.current?.focus();
      } else {
        if (p === "out" && zoom <= 1) {
          zoomIn.current?.focus();
        }
      }
    };
    t10 = [zoom, maxZoom];
    $[25] = maxZoom;
    $[26] = zoom;
    $[27] = t10;
    $[28] = t9;
  } else {
    t10 = $[27];
    t9 = $[28];
  }
  React.useEffect(t9, t10);
  let t11;
  if ($[29] !== area || $[30] !== aspect || $[31] !== go || $[32] !== maxZoom || $[33] !== nat) {
    t11 = (z_0, t122, t132) => {
      const fx = t122 === void 0 ? 0.5 : t122;
      const fy = t132 === void 0 ? 0.5 : t132;
      if (!nat || !area) {
        return;
      }
      const px = area.x + fx * area.width;
      const py = area.y + fy * area.height;
      const b = areaOf(nat[0], nat[1], aspect, clamp(z_0, 1, maxZoom), 0.5, 0.5);
      go(nat, z_0, (px - fx * b.width + b.width / 2) / nat[0], (py - fy * b.height + b.height / 2) / nat[1]);
    };
    $[29] = area;
    $[30] = aspect;
    $[31] = go;
    $[32] = maxZoom;
    $[33] = nat;
    $[34] = t11;
  } else {
    t11 = $[34];
  }
  const zoomTo = t11;
  const read = React.useRef(null);
  let t12;
  if ($[35] !== aspect || $[36] !== first || $[37] !== gen || $[38] !== go || $[39] !== maxZoom || $[40] !== props.crop || $[41] !== props.defaultCrop) {
    t12 = (i) => {
      if (read.current === gen) {
        return;
      }
      read.current = gen;
      if (!i.naturalWidth || !i.naturalHeight) {
        setFailed(true);
        return;
      }
      const n_0 = [i.naturalWidth, i.naturalHeight];
      setNat(n_0);
      setFailed(false);
      const at = props.crop || (gen === 0 ? props.defaultCrop : null);
      if (at) {
        const v = viewOf(n_0[0], n_0[1], aspect, maxZoom, at);
        go(n_0, v.zoom, v.center[0], v.center[1]);
      } else {
        go(n_0, first, 0.5, 0.5);
      }
    };
    $[35] = aspect;
    $[36] = first;
    $[37] = gen;
    $[38] = go;
    $[39] = maxZoom;
    $[40] = props.crop;
    $[41] = props.defaultCrop;
    $[42] = t12;
  } else {
    t12 = $[42];
  }
  const loaded = t12;
  let t13;
  if ($[43] !== loaded) {
    t13 = (i_0) => {
      if (i_0 && i_0.complete && i_0.naturalWidth) {
        loaded(i_0);
      }
    };
    $[43] = loaded;
    $[44] = t13;
  } else {
    t13 = $[44];
  }
  const imgRef = t13;
  const live = !disabled && !!area;
  const off = disabled;
  let t14;
  if ($[45] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t14 = /* @__PURE__ */ new Map();
    $[45] = t14;
  } else {
    t14 = $[45];
  }
  const pointers = React.useRef(t14);
  const start = React.useRef(null);
  const pinch = React.useRef(null);
  const [dragOn, setDragging] = React.useState(null);
  const dragging = dragOn === gen && !disabled;
  let t15;
  if ($[46] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t15 = () => {
      pointers.current.clear();
      start.current = null;
      pinch.current = null;
    };
    $[46] = t15;
  } else {
    t15 = $[46];
  }
  let t16;
  if ($[47] !== disabled || $[48] !== gen) {
    t16 = [gen, disabled];
    $[47] = disabled;
    $[48] = gen;
    $[49] = t16;
  } else {
    t16 = $[49];
  }
  React.useEffect(t15, t16);
  let t17;
  if ($[50] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t17 = () => {
      const [p_0, q] = [...pointers.current.values()];
      return p_0 && q ? Math.hypot(p_0.x - q.x, p_0.y - q.y) : 0;
    };
    $[50] = t17;
  } else {
    t17 = $[50];
  }
  const spread = t17;
  let t18;
  if ($[51] !== center || $[52] !== gen || $[53] !== live || $[54] !== zoom) {
    t18 = (e) => {
      if (!live || e.pointerType === "mouse" && e.button !== 0) {
        return;
      }
      e.preventDefault();
      moveFocus(e.currentTarget, {
        preventScroll: true
      });
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
      pointers.current.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
      });
      start.current = {
        x: e.clientX,
        y: e.clientY,
        cx: center[0],
        cy: center[1],
        moved: pointers.current.size > 1
      };
      pinch.current = pointers.current.size === 2 ? {
        d: spread(),
        z: zoom
      } : null;
      setDragging(gen);
    };
    $[51] = center;
    $[52] = gen;
    $[53] = live;
    $[54] = zoom;
    $[55] = t18;
  } else {
    t18 = $[55];
  }
  const onDown = t18;
  let t19;
  if ($[56] !== area || $[57] !== go || $[58] !== live || $[59] !== nat || $[60] !== zoom || $[61] !== zoomTo) {
    t19 = (e_0) => {
      const s = start.current;
      if (!s || !live || !nat || !area || !pointers.current.has(e_0.pointerId)) {
        return;
      }
      pointers.current.set(e_0.pointerId, {
        x: e_0.clientX,
        y: e_0.clientY
      });
      const b_0 = e_0.currentTarget.getBoundingClientRect();
      if (pinch.current && pinch.current.d) {
        const ps = [...pointers.current.values()];
        const mx = ps.reduce(_temp, 0) / ps.length;
        const my = ps.reduce(_temp2, 0) / ps.length;
        zoomTo(pinch.current.z * spread() / pinch.current.d, (mx - b_0.left) / b_0.width, (my - b_0.top) / b_0.height);
        return;
      }
      if (!s.moved && Math.hypot(e_0.clientX - s.x, e_0.clientY - s.y) < TAP) {
        return;
      }
      s.moved = true;
      go(nat, zoom, s.cx - (e_0.clientX - s.x) * area.width / b_0.width / nat[0], s.cy - (e_0.clientY - s.y) * area.height / b_0.height / nat[1]);
    };
    $[56] = area;
    $[57] = go;
    $[58] = live;
    $[59] = nat;
    $[60] = zoom;
    $[61] = zoomTo;
    $[62] = t19;
  } else {
    t19 = $[62];
  }
  const onMove = t19;
  let t20;
  if ($[63] !== area || $[64] !== center || $[65] !== go || $[66] !== live || $[67] !== nat || $[68] !== zoom) {
    t20 = (e_1) => {
      const s_0 = start.current;
      if (live && e_1.type === "pointerup" && s_0 && !s_0.moved && pointers.current.size === 1 && nat && area) {
        const b_1 = e_1.currentTarget.getBoundingClientRect();
        go(nat, zoom, (area.x + (e_1.clientX - b_1.left) / b_1.width * area.width) / nat[0], (area.y + (e_1.clientY - b_1.top) / b_1.height * area.height) / nat[1]);
      }
      pointers.current.delete(e_1.pointerId);
      pinch.current = null;
      const left = [...pointers.current.values()][0];
      start.current = left ? {
        x: left.x,
        y: left.y,
        cx: center[0],
        cy: center[1],
        moved: true
      } : null;
      if (!left) {
        setDragging(null);
      }
    };
    $[63] = area;
    $[64] = center;
    $[65] = go;
    $[66] = live;
    $[67] = nat;
    $[68] = zoom;
    $[69] = t20;
  } else {
    t20 = $[69];
  }
  const onUp = t20;
  let t21;
  if ($[70] !== area || $[71] !== center || $[72] !== go || $[73] !== live || $[74] !== nat || $[75] !== zoom || $[76] !== zoomTo) {
    t21 = (e_2) => {
      if (!live || !nat || !area || e_2.defaultPrevented || isComposing(e_2) || e_2.altKey || e_2.ctrlKey || e_2.metaKey) {
        return;
      }
      const k = e_2.key;
      const f = e_2.shiftKey ? 0.5 : 0.1;
      const dx = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0;
      const dy = k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0;
      if (dx || dy) {
        e_2.preventDefault();
        go(nat, zoom, center[0] - dx * f * area.width / nat[0], center[1] - dy * f * area.height / nat[1]);
      } else {
        if (k === "+" || k === "=") {
          e_2.preventDefault();
          zoomTo(zoom + STEP);
        } else {
          if (k === "-" || k === "_") {
            e_2.preventDefault();
            zoomTo(zoom - STEP);
          }
        }
      }
    };
    $[70] = area;
    $[71] = center;
    $[72] = go;
    $[73] = live;
    $[74] = nat;
    $[75] = zoom;
    $[76] = zoomTo;
    $[77] = t21;
  } else {
    t21 = $[77];
  }
  const onKey = t21;
  const saidAspect = React.useRef(aspect);
  let t22;
  if ($[78] !== area || $[79] !== aspect || $[80] !== props) {
    t22 = () => {
      if (saidAspect.current === aspect) {
        return;
      }
      saidAspect.current = aspect;
      if (area && props.onCropChange) {
        props.onCropChange(whole(area));
      }
    };
    $[78] = area;
    $[79] = aspect;
    $[80] = props;
    $[81] = t22;
  } else {
    t22 = $[81];
  }
  React.useEffect(t22);
  let t23;
  if ($[82] !== live || $[83] !== zoom || $[84] !== zoomTo) {
    t23 = () => {
      const f_0 = frame.current;
      if (!f_0 || !live) {
        return;
      }
      const wheel = (e_3) => {
        if (!e_3.ctrlKey) {
          return;
        }
        e_3.preventDefault();
        const b_2 = f_0.getBoundingClientRect();
        zoomTo(zoom * Math.exp(-e_3.deltaY / 100), (e_3.clientX - b_2.left) / b_2.width, (e_3.clientY - b_2.top) / b_2.height);
      };
      f_0.addEventListener("wheel", wheel, {
        passive: false
      });
      return () => f_0.removeEventListener("wheel", wheel);
    };
    $[82] = live;
    $[83] = zoom;
    $[84] = zoomTo;
    $[85] = t23;
  } else {
    t23 = $[85];
  }
  React.useEffect(t23);
  const pct = _temp3;
  let t24;
  if ($[86] !== area || $[87] !== nat) {
    t24 = nat && area ? {
      width: pct(nat[0] / area.width),
      height: pct(nat[1] / area.height),
      left: pct(-area.x / area.width),
      top: pct(-area.y / area.height)
    } : void 0;
    $[86] = area;
    $[87] = nat;
    $[88] = t24;
  } else {
    t24 = $[88];
  }
  const imgStyle = t24;
  let t25;
  if ($[89] !== fieldLabel || $[90] !== props) {
    t25 = props["aria-labelledby"] || (ariaName(props["aria-label"]) ? void 0 : fieldLabel);
    $[89] = fieldLabel;
    $[90] = props;
    $[91] = t25;
  } else {
    t25 = $[91];
  }
  const labelledBy = t25;
  const restyle = useServerStyles();
  let t26;
  if ($[92] !== nameRef || $[93] !== restyle) {
    t26 = (n_2) => {
      root.current = n_2;
      delegateFocus(n_2, () => frame.current);
      nameRef(n_2);
      restyle(n_2);
    };
    $[92] = nameRef;
    $[93] = restyle;
    $[94] = t26;
  } else {
    t26 = $[94];
  }
  const mergedRef = useMergedRef(ref, t26);
  const percent = _temp4;
  const t27 = disabled && "srp-image-cropper--disabled";
  let t28;
  if ($[95] !== props.className || $[96] !== t27) {
    t28 = cn("srp-image-cropper", t27, props.className);
    $[95] = props.className;
    $[96] = t27;
    $[97] = t28;
  } else {
    t28 = $[97];
  }
  const t29 = disabled ? "" : void 0;
  const t30 = props.style;
  const t31 = String(aspect);
  let t32;
  if ($[98] !== props.style || $[99] !== t31) {
    t32 = {
      ...t30,
      "--srp-image-cropper-aspect": t31
    };
    $[98] = props.style;
    $[99] = t31;
    $[100] = t32;
  } else {
    t32 = $[100];
  }
  const t33 = t32;
  const t34 = props.shape === "circle" || props.shape === "round" ? "round" : "rect";
  const t35 = failed ? "error" : area ? "ready" : "loading";
  const t36 = dragging || void 0;
  const t37 = live ? 0 : void 0;
  const t38 = live ? "application" : void 0;
  const t39 = live ? L.cropArea : void 0;
  const t40 = live ? base + "-how" : void 0;
  let t41;
  if ($[101] !== loaded) {
    t41 = (e_4) => loaded(e_4.currentTarget);
    $[101] = loaded;
    $[102] = t41;
  } else {
    t41 = $[102];
  }
  let t42;
  if ($[103] !== L.cropFailed || $[104] !== gen) {
    t42 = () => {
      read.current = gen;
      setFailed(true);
      announce(L.cropFailed);
    };
    $[103] = L.cropFailed;
    $[104] = gen;
    $[105] = t42;
  } else {
    t42 = $[105];
  }
  let t43;
  if ($[106] !== imgRef || $[107] !== imgStyle || $[108] !== props.crossOrigin || $[109] !== props.src || $[110] !== t41 || $[111] !== t42) {
    t43 = /* @__PURE__ */ React.createElement("img", { ref: imgRef, key: props.src, className: "srp-image-cropper__img", src: props.src, alt: "", draggable: false, crossOrigin: props.crossOrigin, style: imgStyle, onLoad: t41, onError: t42 });
    $[106] = imgRef;
    $[107] = imgStyle;
    $[108] = props.crossOrigin;
    $[109] = props.src;
    $[110] = t41;
    $[111] = t42;
    $[112] = t43;
  } else {
    t43 = $[112];
  }
  let t44;
  if ($[113] !== L.cropFailed || $[114] !== failed) {
    t44 = failed ? /* @__PURE__ */ React.createElement("span", { className: "srp-image-cropper__fallback" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.BrokenImage }), L.cropFailed) : null;
    $[113] = L.cropFailed;
    $[114] = failed;
    $[115] = t44;
  } else {
    t44 = $[115];
  }
  let t45;
  let t46;
  if ($[116] === /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel")) {
    t45 = /* @__PURE__ */ React.createElement("span", { className: "srp-image-cropper__mask", "aria-hidden": "true" });
    t46 = /* @__PURE__ */ React.createElement("span", { className: "srp-image-cropper__grid", "aria-hidden": "true" });
    $[116] = t45;
    $[117] = t46;
  } else {
    t45 = $[116];
    t46 = $[117];
  }
  let t47;
  if ($[118] !== onDown || $[119] !== onKey || $[120] !== onMove || $[121] !== onUp || $[122] !== t34 || $[123] !== t35 || $[124] !== t36 || $[125] !== t37 || $[126] !== t38 || $[127] !== t39 || $[128] !== t40 || $[129] !== t43 || $[130] !== t44) {
    t47 = /* @__PURE__ */ React.createElement("div", { ref: frame, className: "srp-image-cropper__frame", "data-shape": t34, "data-state": t35, "data-dragging": t36, tabIndex: t37, role: t38, "aria-label": t39, "aria-describedby": t40, onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onKeyDown: onKey }, t43, t44, t45, t46);
    $[118] = onDown;
    $[119] = onKey;
    $[120] = onMove;
    $[121] = onUp;
    $[122] = t34;
    $[123] = t35;
    $[124] = t36;
    $[125] = t37;
    $[126] = t38;
    $[127] = t39;
    $[128] = t40;
    $[129] = t43;
    $[130] = t44;
    $[131] = t47;
  } else {
    t47 = $[131];
  }
  const t48 = base + "-how";
  let t49;
  if ($[132] !== L.cropHint || $[133] !== t48) {
    t49 = /* @__PURE__ */ React.createElement("span", { id: t48, hidden: true }, L.cropHint);
    $[132] = L.cropHint;
    $[133] = t48;
    $[134] = t49;
  } else {
    t49 = $[134];
  }
  let t50;
  if ($[135] !== L.cropZoom || $[136] !== L.cropZoomIn || $[137] !== L.cropZoomOut || $[138] !== failed || $[139] !== maxZoom || $[140] !== off || $[141] !== zoom || $[142] !== zoomTo) {
    t50 = failed ? null : /* @__PURE__ */ React.createElement("div", { className: "srp-image-cropper__zoom" }, /* @__PURE__ */ React.createElement(IconButton, { icon: icons.Remove, label: L.cropZoomOut, size: "sm", ref: zoomOut, disabled: off || zoom <= 1, onClick: () => {
      pressed.current = "out";
      zoomTo(zoom - STEP);
    } }), /* @__PURE__ */ React.createElement(Slider, { className: "srp-image-cropper__slider", size: "sm", "aria-label": L.cropZoom, min: 1, max: maxZoom, step: 0.01, largeStep: 10, value: zoom, disabled: off || maxZoom <= 1, formatValue: percent, onValueChange: (z_2) => zoomTo(z_2) }), /* @__PURE__ */ React.createElement(IconButton, { icon: icons.Add, label: L.cropZoomIn, size: "sm", ref: zoomIn, disabled: off || zoom >= maxZoom, onClick: () => {
      pressed.current = "in";
      zoomTo(zoom + STEP);
    } }));
    $[135] = L.cropZoom;
    $[136] = L.cropZoomIn;
    $[137] = L.cropZoomOut;
    $[138] = failed;
    $[139] = maxZoom;
    $[140] = off;
    $[141] = zoom;
    $[142] = zoomTo;
    $[143] = t50;
  } else {
    t50 = $[143];
  }
  let t51;
  if ($[144] !== t47 || $[145] !== t49 || $[146] !== t50) {
    t51 = /* @__PURE__ */ React.createElement(FieldContext.Provider, { value: null }, t47, t49, t50);
    $[144] = t47;
    $[145] = t49;
    $[146] = t50;
    $[147] = t51;
  } else {
    t51 = $[147];
  }
  let t52;
  if ($[148] !== labelledBy || $[149] !== mergedRef || $[150] !== rest || $[151] !== t28 || $[152] !== t29 || $[153] !== t33 || $[154] !== t51) {
    t52 = /* @__PURE__ */ React.createElement("div", { ...rest, ref: mergedRef, role: "group", "aria-labelledby": labelledBy, className: t28, "data-disabled": t29, "data-component": "image-cropper", style: t33 }, t51);
    $[148] = labelledBy;
    $[149] = mergedRef;
    $[150] = rest;
    $[151] = t28;
    $[152] = t29;
    $[153] = t33;
    $[154] = t51;
    $[155] = t52;
  } else {
    t52 = $[155];
  }
  return t52;
}
function _temp4(z_1) {
  return Math.round(z_1 * 100) + "%";
}
function _temp3(n_1) {
  return n_1 * 100 + "%";
}
function _temp2(t_0, p_2) {
  return t_0 + p_2.y;
}
function _temp(t, p_1) {
  return t + p_1.x;
}
var ImageCropper = /* @__PURE__ */ named("ImageCropper", ImageCropperRender);
export {
  ImageCropper,
  cropImage
};
//# sourceMappingURL=ImageCropper.js.map
