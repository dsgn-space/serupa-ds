"use client";

// src/components/Avatar/Avatar.tsx
import { c as _c } from "../../internal/memoCache.js";
import * as React from "react";
import { cn, oneOf, omit } from "../../internal/cn.js";
import { Icon } from "../Icon/Icon.js";
import { named } from "../../internal/component.js";
import { useLocale, useSettings } from "../../internal/provider.js";
import { initials } from "./initials.js";
import * as icons from "../../material/builtin.js";
import { en as words } from "./labels.js";
import { quickArrival } from "../../internal/timing.js";
var OWN = {
  src: 1,
  name: 1,
  alt: 1,
  size: 1,
  shape: 1,
  status: 1,
  statusLabel: 1,
  imgProps: 1,
  className: 1,
  children: 1
};
var AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl"];
var SIZES = AVATAR_SIZES;
var AvatarGroupSize = /* @__PURE__ */ React.createContext(null);
var STATUSES = ["online", "busy", "away", "offline"];
function AvatarRender(t0) {
  const $ = _c(23);
  const {
    ref,
    ...props
  } = t0;
  const rest = omit(props, OWN);
  const size = React.useContext(AvatarGroupSize) || oneOf(SIZES, props.size, "md");
  const square = props.shape === "square";
  const sds = useSettings(words);
  const status = props.status && STATUSES.indexOf(props.status) >= 0 ? props.status : null;
  const [failedSrc, setFailedSrc] = React.useState(null);
  const failed = failedSrc != null && failedSrc === props.src;
  const label = (props.alt != null ? props.alt : rest["aria-label"]?.trim() || props.name || "").trim();
  const said = status ? props.statusLabel || sds.labels.avatarStatus(status) : "";
  const full = label && said ? label + ", " + said : label;
  const showImg = !!props.src && !failed;
  const pic = React.useRef(null);
  const [late, setLate] = React.useState(null);
  React.useEffect(() => {
    const i = pic.current;
    const src = props.src;
    if (!i || !src) {
      return;
    }
    if (i.complete) {
      i.decode().catch(() => {
        if (pic.current === i && i.complete && !i.naturalWidth) {
          setFailedSrc(src);
        }
      });
      return;
    }
    const t = setTimeout(() => {
      if (!i.complete) {
        setLate([src, false]);
      }
    }, quickArrival);
    return () => clearTimeout(t);
  }, [props.src]);
  const t1 = props.name;
  const t2 = useLocale();
  let t3;
  if ($[0] !== props.name || $[1] !== t2) {
    t3 = initials(t1, t2);
    $[0] = props.name;
    $[1] = t2;
    $[2] = t3;
  } else {
    t3 = $[2];
  }
  const text = t3;
  const under = late && late[0] === props.src ? late : null;
  const img = props.imgProps;
  let t4;
  if ($[3] !== text) {
    t4 = text ? /* @__PURE__ */ React.createElement("span", { className: "srp-avatar__initials", "aria-hidden": "true" }, text) : /* @__PURE__ */ React.createElement(Icon, { className: "srp-avatar__icon", icon: icons.Person });
    $[3] = text;
    $[4] = t4;
  } else {
    t4 = $[4];
  }
  const fallback = t4;
  const body = showImg ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("img", { loading: "lazy", decoding: "async", ...img, className: cn("srp-avatar__img", under && "srp-avatar__img--late", under && under[1] && "srp-avatar__img--in", img && img.className), src: props.src, alt: "", ref: pic, onLoad: (e) => {
    if (img && img.onLoad) {
      img.onLoad(e);
    }
    if (under) {
      setLate([under[0], true]);
    }
  }, onAnimationEnd: (e_0) => {
    if (img && img.onAnimationEnd) {
      img.onAnimationEnd(e_0);
    }
    setLate(null);
  }, onError: (e_1) => {
    if (img && img.onError) {
      img.onError(e_1);
    }
    setFailedSrc(props.src);
  } }), under ? fallback : null) : fallback;
  if (full) {
    rest.role = "img";
    rest["aria-label"] = full;
  } else {
    delete rest["aria-label"];
    if (!status) {
      rest["aria-hidden"] = true;
    }
  }
  const t5 = "srp-avatar--" + size;
  const t6 = square && "srp-avatar--square";
  let t7;
  if ($[5] !== props.className || $[6] !== t5 || $[7] !== t6) {
    t7 = cn("srp-avatar", t5, t6, props.className);
    $[5] = props.className;
    $[6] = t5;
    $[7] = t6;
    $[8] = t7;
  } else {
    t7 = $[8];
  }
  const t8 = square ? "square" : "circle";
  let t9;
  if ($[9] !== body) {
    t9 = /* @__PURE__ */ React.createElement("span", { className: "srp-avatar__frame" }, body);
    $[9] = body;
    $[10] = t9;
  } else {
    t9 = $[10];
  }
  let t10;
  if ($[11] !== full || $[12] !== said || $[13] !== status) {
    t10 = status ? /* @__PURE__ */ React.createElement("span", { className: "srp-avatar__status srp-avatar__status--" + status, ...full ? {
      "aria-hidden": true
    } : {
      role: "img",
      "aria-label": said
    } }) : null;
    $[11] = full;
    $[12] = said;
    $[13] = status;
    $[14] = t10;
  } else {
    t10 = $[14];
  }
  let t11;
  if ($[15] !== ref || $[16] !== rest || $[17] !== size || $[18] !== t10 || $[19] !== t7 || $[20] !== t8 || $[21] !== t9) {
    t11 = /* @__PURE__ */ React.createElement("span", { ...rest, ref, className: t7, "data-component": "avatar", "data-size": size, "data-shape": t8 }, t9, t10);
    $[15] = ref;
    $[16] = rest;
    $[17] = size;
    $[18] = t10;
    $[19] = t7;
    $[20] = t8;
    $[21] = t9;
    $[22] = t11;
  } else {
    t11 = $[22];
  }
  return t11;
}
var Avatar = /* @__PURE__ */ named("Avatar", AvatarRender);
export {
  AVATAR_SIZES,
  Avatar,
  AvatarGroupSize,
  initials
};
//# sourceMappingURL=Avatar.js.map
