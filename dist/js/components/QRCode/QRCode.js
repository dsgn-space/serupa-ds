"use client";

// src/components/QRCode/QRCode.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, oneOf, omit } from "../../internal/cn.js";
import { named } from "../../internal/component.js";
import { useSettings } from "../../internal/provider.js";
import { announce } from "../../internal/announce.js";
import { warnOnce } from "../../internal/warn.js";
import { Button } from "../Button/Button.js";
import { Icon } from "../Icon/Icon.js";
import { Loader } from "../Loader/Loader.js";
import * as icons from "../../material/builtin.js";
import { encodeQR } from "./encode.js";
import { en as words } from "./labels.js";
var SIZES = ["sm", "md", "lg"];
var STATUSES = ["active", "loading", "expired", "scanned"];
var QUIET = 4;
function QRCodeRender(t0) {
  const $ = _c(42);
  const {
    ref,
    ...props
  } = t0;
  const sds = useSettings(words);
  const rest = omit(props, {
    value: 1,
    label: 1,
    size: 1,
    level: 1,
    logo: 1,
    status: 1,
    onRefresh: 1,
    className: 1,
    "aria-describedby": 1
  });
  const described = props["aria-describedby"];
  const size = oneOf(SIZES, props.size, "md");
  const status = oneOf(STATUSES, props.status, "active");
  const level = props.level && /^[LMQH]$/.test(props.level) ? props.level : props.logo ? "H" : "M";
  let t1;
  ;
  try {
    let t32;
    if ($[0] !== level || $[1] !== props.value) {
      t32 = draw(encodeQR(props.value, level));
      $[0] = level;
      $[1] = props.value;
      $[2] = t32;
    } else {
      t32 = $[2];
    }
    t1 = t32;
  } catch (t2) {
    const e = t2;
    if (process.env.NODE_ENV !== "production") {
      warnOnce("qr-code-too-long", String(e.message) + ". Shorten it, or link to a page that holds the rest.");
    }
    t1 = null;
  }
  const path = t1;
  const said = React.useRef(null);
  let t3;
  let t4;
  if ($[3] !== sds.labels || $[4] !== status) {
    t3 = () => {
      if (said.current !== null && said.current !== status) {
        if (status === "expired") {
          announce(sds.labels.qrExpired);
        } else {
          if (status === "scanned") {
            announce(sds.labels.qrScanned);
          }
        }
      }
      said.current = status;
    };
    t4 = [status, sds.labels];
    $[3] = sds.labels;
    $[4] = status;
    $[5] = t3;
    $[6] = t4;
  } else {
    t3 = $[5];
    t4 = $[6];
  }
  React.useEffect(t3, t4);
  const n = path ? path.size : 21;
  const keepFocus = _temp;
  const box_0 = n + QUIET * 2;
  const logo = props.logo && path ? Math.round(n * 0.2) | 1 : 0;
  const at = QUIET + (n - logo) / 2;
  const t5 = status === "active" ? void 0 : described;
  const t6 = "srp-qr-code--" + size;
  const t7 = status !== "active" && "srp-qr-code--" + status;
  let t8;
  if ($[7] !== props.className || $[8] !== t6 || $[9] !== t7) {
    t8 = cn("srp-qr-code", t6, t7, props.className);
    $[7] = props.className;
    $[8] = t6;
    $[9] = t7;
    $[10] = t8;
  } else {
    t8 = $[10];
  }
  const t9 = "0 0 " + box_0 + " " + box_0;
  let t10;
  if ($[11] !== described || $[12] !== props.label || $[13] !== status) {
    t10 = status === "active" ? {
      role: "img",
      "aria-label": props.label,
      "aria-describedby": described
    } : {
      role: "none",
      "aria-hidden": true
    };
    $[11] = described;
    $[12] = props.label;
    $[13] = status;
    $[14] = t10;
  } else {
    t10 = $[14];
  }
  let t11;
  if ($[15] !== box_0) {
    t11 = /* @__PURE__ */ React.createElement("rect", { className: "srp-qr-code__light", width: box_0, height: box_0 });
    $[15] = box_0;
    $[16] = t11;
  } else {
    t11 = $[16];
  }
  let t12;
  if ($[17] !== path) {
    t12 = path ? /* @__PURE__ */ React.createElement("path", { className: "srp-qr-code__dark", d: path.d }) : null;
    $[17] = path;
    $[18] = t12;
  } else {
    t12 = $[18];
  }
  let t13;
  if ($[19] !== at || $[20] !== logo || $[21] !== props.logo) {
    t13 = logo ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { className: "srp-qr-code__light", x: at - 0.5, y: at - 0.5, width: logo + 1, height: logo + 1 }), /* @__PURE__ */ React.createElement("image", { href: props.logo, x: at, y: at, width: logo, height: logo, preserveAspectRatio: "xMidYMid meet" })) : null;
    $[19] = at;
    $[20] = logo;
    $[21] = props.logo;
    $[22] = t13;
  } else {
    t13 = $[22];
  }
  let t14;
  if ($[23] !== t10 || $[24] !== t11 || $[25] !== t12 || $[26] !== t13 || $[27] !== t9) {
    t14 = /* @__PURE__ */ React.createElement("svg", { className: "srp-qr-code__code", viewBox: t9, ...t10, shapeRendering: "crispEdges", focusable: "false" }, t11, t12, t13);
    $[23] = t10;
    $[24] = t11;
    $[25] = t12;
    $[26] = t13;
    $[27] = t9;
    $[28] = t14;
  } else {
    t14 = $[28];
  }
  let t15;
  if ($[29] !== props.onRefresh || $[30] !== sds.labels || $[31] !== size || $[32] !== status) {
    t15 = status !== "active" ? /* @__PURE__ */ React.createElement("div", { className: "srp-qr-code__status" }, status === "loading" ? /* @__PURE__ */ React.createElement(Loader, { size: size === "sm" ? "sm" : "md", label: sds.labels.loading }) : null, status === "scanned" ? /* @__PURE__ */ React.createElement("p", { className: "srp-qr-code__message" }, /* @__PURE__ */ React.createElement(Icon, { icon: icons.CheckCircle, className: "srp-qr-code__icon" }), sds.labels.qrScanned) : null, status === "expired" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("p", { className: "srp-qr-code__message" }, sds.labels.qrExpired), props.onRefresh ? /* @__PURE__ */ React.createElement(Button, { ref: keepFocus, size: "sm", variant: "outline", onClick: props.onRefresh }, sds.labels.qrRefresh) : null) : null) : null;
    $[29] = props.onRefresh;
    $[30] = sds.labels;
    $[31] = size;
    $[32] = status;
    $[33] = t15;
  } else {
    t15 = $[33];
  }
  let t16;
  if ($[34] !== ref || $[35] !== rest || $[36] !== status || $[37] !== t14 || $[38] !== t15 || $[39] !== t5 || $[40] !== t8) {
    t16 = /* @__PURE__ */ React.createElement("div", { ...rest, "aria-describedby": t5, ref, className: t8, "data-component": "qr-code", "data-status": status }, t14, t15);
    $[34] = ref;
    $[35] = rest;
    $[36] = status;
    $[37] = t14;
    $[38] = t15;
    $[39] = t5;
    $[40] = t8;
    $[41] = t16;
  } else {
    t16 = $[41];
  }
  return t16;
}
function _temp(b) {
  if (!b) {
    return;
  }
  return () => {
    const box = b.closest(".srp-qr-code");
    if (!box || !b.matches(":focus")) {
      return;
    }
    const made = !box.hasAttribute("tabindex");
    if (made) {
      box.tabIndex = -1;
      box.addEventListener("blur", () => box.removeAttribute("tabindex"), {
        once: true
      });
    }
    queueMicrotask(() => {
      if (box.isConnected) {
        box.focus({
          preventScroll: true
        });
      }
    });
  };
}
var QRCode = /* @__PURE__ */ named("QRCode", QRCodeRender);
function draw(m) {
  let d = "";
  for (let y = 0; y < m.length; y++) {
    const row = m[y];
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      let run = 1;
      while (x + run < row.length && row[x + run]) run++;
      d += "M" + (x + QUIET) + " " + (y + QUIET) + "h" + run + "v1h-" + run + "z";
      x += run - 1;
    }
  }
  return {
    d,
    size: m.length
  };
}
export {
  QRCode
};
//# sourceMappingURL=QRCode.js.map
