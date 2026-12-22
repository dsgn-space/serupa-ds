"""Material Symbols (Rounded, weight 400, filled and outlined) as SVG data, drawn from the icon fonts.

    python3 tools/icons/material.py           write src/material/icons.ts, part/ and parts.ts
    python3 tools/icons/material.py --check   exit 1 if any is out of date
    python3 tools/icons/material.py --outlined-font <variable font>   write the outlined source font again

The source is tools/icons/source/MaterialSymbolsRounded-Filled.woff2, the font Serupa shipped up to 5.x, so every
name that worked then still works and every icon looks the same. Each glyph is read at the font's default optical
size (24) on its 960-unit grid and written as one SVG path for viewBox "0 -960 960 960".

The outlined drawings come from source/MaterialSymbolsRounded-Outlined.woff2. The filled font can't give them: it is the
font at FILL 1, where each open shape is closed by a contour of its own. The outlined font is the same release (2.799)
at FILL 0, weight 400, grade 0 and optical size 24, cut from Google's variable font as npm's material-symbols 0.27.0
carries it (material-symbols-rounded.woff2). That font at FILL 1 gives every filled icon here to the digit, so the two
sets are one drawing.

src/material/part/NN.ts  the icons in PARTS files of about the same size, in name order: each icon a named export
                       (`add` is Add, `arrow_forward` ArrowForward, `10k` Icon10k).
src/material/icons.ts  all of them (export * from each part) and the MaterialIconName type. Published as serupa-ds/icons.
src/material/outlined.ts and outlined/NN.ts  the same icons outlined, one part beside each part/NN.ts: an icon whose
                       outlined drawing differs is a named export of its own, named "<name>:outlined"; the rest are
                       re-exported from part/NN. Published as serupa-ds/icons/outlined (I10).
src/material/parts.ts  the first name in each part, and loadPart(name): src/icons.ts loads only the part that holds a
                       name it meets, about 90 KB, instead of the whole table (2.7 MB).

The fonts don't change, so this only needs running to rebuild icons.ts from scratch; the icons the components draw
themselves (src/material/builtin.ts) come from icons.ts with node tools/icons/builtin.mjs, which needs no Python.
Needs fontTools and brotli (python3 -m pip install fonttools brotli).
"""
import os, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

P = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
FONT = os.path.join(P, 'tools', 'icons', 'source', 'MaterialSymbolsRounded-Filled.woff2')
OUTLINED = os.path.join(P, 'tools', 'icons', 'source', 'MaterialSymbolsRounded-Outlined.woff2')
# Outlined and filled look the same: the path data differs by the font's rounding only, so the filled one is re-exported.
# src/material/paths.test.tsx draws every other outlined icon and fails when one looks like its filled icon.
SAME = {
    '3d_rotation', 'aq', 'av_timer', 'bike_dock', 'bubble',
    'close_small', 'connect_without_contact', 'contacts_product', 'contrast_rtl_off', 'dew_point',
    'docs_apps_script', 'format_letter_spacing_2', 'invert_colors', 'jamboard_kiosk', 'kitesurfing',
    'lock_reset', 'partner_exchange', 'subway', 'sweep', 'wifi_channel',
}
# How many files the table is cut into: about 90 KB each (25 KB gzipped), so one unknown name costs one of those.
PARTS = 32


def export_name(name):
    pascal = ''.join(w[:1].upper() + w[1:] for w in name.split('_'))
    return 'Icon' + pascal if pascal[:1].isdigit() else pascal


def num(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    return '0' if s == '-0' else s


def fmt(v):
    s = ('%.2f' % v).rstrip('0').rstrip('.')
    if s in ('-0', ''):
        s = '0'
    return s.replace('0.', '.', 1) if s.startswith('0.') else s.replace('-0.', '-.', 1)


def compact(d):
    """Absolute path commands (as SVGPathPen writes them) to relative ones with the shortest numbers.

    A quadratic whose control point is the previous one's mirrored through the current point is written as a smooth
    quadratic (t, its end point only): the same curve, two numbers shorter. The font's TrueType outlines are full of
    them, since a run of off-curve points has its on-curve points implied halfway between, which is what t draws."""
    out, prev, cx, cy, sx, sy, last, qc = '', '', 0.0, 0.0, 0.0, 0.0, '', None
    for cmd, args in re.findall(r'([MLHVQCZ])([^MLHVQCZ]*)', d):
        n = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]
        if cmd == 'Z':
            out += 'z'; prev, last, cx, cy, qc = 'z', 'z', sx, sy, None
            continue
        if cmd == 'Q':
            # One segment at a time, so each can be smooth or not.
            for i in range(0, len(n), 4):
                x1, y1, x, y = n[i:i + 4]
                smooth = qc is not None and 2 * cx - qc[0] == x1 and 2 * cy - qc[1] == y1
                rel = [x - cx, y - cy] if smooth else [x1 - cx, y1 - cy, x - cx, y - cy]
                c = 't' if smooth else 'q'
                if c != last:
                    out += c; prev = c
                for v in rel:
                    t = fmt(v)
                    if not (prev.isalpha() or t.startswith('-') or (t.startswith('.') and '.' in prev)):
                        out += ' '
                    out += t; prev = t
                last, qc, cx, cy = c, (x1, y1), x, y
            continue
        qc = None
        if cmd == 'H':
            rel = [n[-1] - cx]; cx = n[-1]
        elif cmd == 'V':
            rel = [n[-1] - cy]; cy = n[-1]
        else:
            step = {'M': 2, 'L': 2, 'Q': 4, 'C': 6}[cmd]
            rel = []
            for i in range(0, len(n), step):
                for j in range(0, step, 2):
                    rel += [n[i + j] - cx, n[i + j + 1] - cy]
                cx, cy = n[i + step - 2], n[i + step - 1]
            if cmd == 'M':   # a subpath starts at its first point; any further pairs are lines
                sx, sy = n[0], n[1]
        c = cmd.lower()
        if c != last or c == 'm':
            out += c; prev = c
        for v in rel:
            t = fmt(v)
            if not (prev.isalpha() or t.startswith('-') or (t.startswith('.') and '.' in prev)):
                out += ' '
            out += t; prev = t
        last = c
    return out


def tidy(d):
    """Absolute path commands without the curves that go nowhere and the contours made only of them: at FILL 0 the
    shapes that close an icon shrink to a point, and still take up bytes."""
    out = ''
    for contour in re.findall(r'M[^M]*', d):
        kept, pen, drawn = '', None, False
        for cmd, args in re.findall(r'([MLHVQCZ])([^MLHVQCZ]*)', contour):
            n = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]
            if cmd == 'Q':
                steps = [n[i:i + 4] for i in range(0, len(n), 4)]
                for x1, y1, x, y in steps:
                    if (x1, y1) == pen == (x, y):
                        continue
                    kept += f'Q{num(x1)},{num(y1)} {num(x)},{num(y)}'
                    pen, drawn = (x, y), True
                continue
            kept += cmd + args
            if cmd == 'M':   # any pairs after the first are lines
                pen, drawn = (n[-2], n[-1]), len(n) > 2
            elif cmd != 'Z':
                pen = (n[-1], pen[1]) if cmd == 'H' else (pen[0], n[-1]) if cmd == 'V' else (n[-2], n[-1])
                drawn = True
        if drawn:
            out += kept
    return out


def paths(font):
    """Every icon name in the font, mapped to its outline as absolute SVG path commands."""
    rev = {g: chr(u) for u, g in font.getBestCmap().items()}
    glyphs = font.getGlyphSet()
    # After the ligature (rlig) picks an icon, the filled font swaps some for their filled drawing with a single
    # substitution (rclt).
    swap = {}
    for lookup in font['GSUB'].table.LookupList.Lookup:
        for st in lookup.SubTable:
            if st.LookupType == 7:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', None) == 1:
                swap.update(st.mapping)
    out = {}
    for lookup in font['GSUB'].table.LookupList.Lookup:
        for st in lookup.SubTable:
            if st.LookupType == 7:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', None) != 4:
                continue
            for first, ligs in st.ligatures.items():
                for lig in ligs:
                    name = rev.get(first, '?') + ''.join(rev.get(c, '?') for c in lig.Component)
                    if not re.fullmatch(r'[a-z0-9_]+', name):
                        continue
                    pen = SVGPathPen(glyphs, ntos=num)
                    glyphs[swap.get(lig.LigGlyph, lig.LigGlyph)].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))   # font y points up, SVG y down
                    d = pen.getCommands()
                    if d:
                        out[name] = d
    return out


def outlined_font(variable):
    """Cuts the outlined source font from Google's variable one (see the top of this file for which)."""
    from fontTools.varLib.instancer import instantiateVariableFont
    font = instantiateVariableFont(TTFont(variable), {'FILL': 0, 'GRAD': 0, 'opsz': 24, 'wght': 400})
    font.flavor = 'woff2'
    font.save(OUTLINED)


def main():
    if '--outlined-font' in sys.argv:
        outlined_font(sys.argv[sys.argv.index('--outlined-font') + 1])
    filled, open_ = paths(TTFont(FONT)), paths(TTFont(OUTLINED))
    if missing := sorted((set(filled) ^ set(open_)) | (SAME - set(filled))):
        sys.exit('Not in both source fonts: ' + ', '.join(missing))
    icons = {n: compact(d) for n, d in filled.items()}
    outlined = {n: compact(tidy(d)) for n, d in open_.items() if compact(d) != icons[n] and n not in SAME}
    names = sorted(icons)
    seen = {}
    for n in names:
        e = export_name(n)
        if e in seen:
            sys.exit(f'{n} and {seen[e]} both export {e}')
        seen[e] = n
    head = '/* Generated by tools/icons/material.py from Material Symbols Rounded (Apache 2.0); edit that script, not this. */\n'
    lines = [f'export const {export_name(n)}: IconData = {{ name: "{n}", d: "{icons[n]}" }};\n' for n in names]
    # Cut into PARTS runs of about the same number of bytes, so each part a page loads costs about the same.
    total, parts, cur, size = sum(len(l) for l in lines), [], [], 0
    for n, l in zip(names, lines):
        if cur and size >= total * (len(parts) + 1) / PARTS:
            parts.append(cur)
            cur = []
        cur.append((n, l))
        size += len(l)
    parts.append(cur)
    assert len(parts) == PARTS, len(parts)
    out = {}
    for i, part in enumerate(parts):
        out[f'src/material/part/{i:02}.ts'] = head + 'import type { IconData } from "../types";\n\n' + ''.join(l for _, l in part)
    for i, part in enumerate(parts):
        own = [n for n, _ in part if n in outlined]
        same = [n for n, _ in part if n not in outlined]
        out[f'src/material/outlined/{i:02}.ts'] = head + 'import type { IconData } from "../types";\n\n' + (
            ('export {\n' + ''.join(f'  {export_name(n)},\n' for n in same) + f'}} from "../part/{i:02}";\n\n') if same else '') + ''.join(
            f'export const {export_name(n)}: IconData = {{ name: "{n}:outlined", d: "{outlined[n]}" }};\n' for n in own)
    out['src/material/outlined.ts'] = (
        '/*! Serupa · Material Symbols Rounded (outlined) as SVG, one named export per icon · Apache 2.0 */\n'
        '/* Generated by tools/icons/material.py; edit that script, not this. */\n'
        '// serupa-ds/icons/outlined: the same names as serupa-ds/icons, drawn outlined (an icon with no outlined drawing is\n'
        '// the filled one). Import the ones you use: a selected state can swap one for the other.\n'
        '//   import { Home } from "@diki-stwn/serupa-ds/icons/outlined";\n'
        '//   import { Home as HomeFilled } from "@diki-stwn/serupa-ds/icons";\n'
        '//   <Icon icon={current ? HomeFilled : Home} />\n'
        + ''.join(f"export * from './outlined/{i:02}';\n" for i in range(PARTS))
        + "export type { IconData } from './types';\n")
    out['src/material/icons.ts'] = head + ''.join(f'export * from "./part/{i:02}";\n' for i in range(PARTS)) + (
        '\n/** Every Material Symbol name, for autocomplete. */\nexport type MaterialIconName =\n' + ''.join(f'  | "{n}"\n' for n in names)[:-1] + ';\n')
    out['src/material/parts.ts'] = head + (
        'import type { IconData } from "./types";\n\n'
        '/** The first name in each part (src/material/part/), in order. */\n'
        'const FIRST = [' + ', '.join(f'"{p[0][0]}"' for p in parts) + '];\n'
        '// One import per part, written out so a bundler sees each one and makes it a chunk of its own.\n'
        'const PARTS: Array<() => Promise<Readonly<Record<string, IconData>>>> = [\n'
        + ''.join(f'  () => import("./part/{i:02}"),\n' for i in range(PARTS)) + '];\n\n'
        '/** The part that would hold a name: the last one whose first name sorts at or before it. */\n'
        'export function partOf(name: string): number {\n'
        '  let i = 0;\n'
        '  for (let next = FIRST[i + 1]; next !== undefined && next <= name; next = FIRST[i + 1]) i++;\n'
        '  return i;\n'
        '}\n\n'
        '/** Loads the part of the icon table that would hold a name. */\n'
        'export function loadPart(name: string): Promise<Readonly<Record<string, IconData>>> {\n'
        '  return PARTS[partOf(name)]?.() ?? Promise.resolve({});\n'
        '}\n')
    if '--check' in sys.argv:
        stale = [f for f, s in out.items() if not os.path.exists(os.path.join(P, f)) or open(os.path.join(P, f)).read() != s]
        if stale:
            sys.exit('Out of date: ' + ', '.join(stale) + '. Run python3 tools/icons/material.py')
        print(f'Material icons are up to date ({len(names)} icons)')
        return
    os.makedirs(os.path.join(P, 'src', 'material', 'part'), exist_ok=True)
    os.makedirs(os.path.join(P, 'src', 'material', 'outlined'), exist_ok=True)
    for sub in ('part', 'outlined'):
        for f in os.listdir(os.path.join(P, 'src', 'material', sub)):
            if f'src/material/{sub}/{f}' not in out:
                os.remove(os.path.join(P, 'src', 'material', sub, f))
    for f, s in out.items():
        open(os.path.join(P, f), 'w').write(s)
    print(f'Wrote src/material/icons.ts, parts.ts, part/, outlined.ts and outlined/ ({len(names)} icons, {len(outlined)} with an outlined drawing, in {PARTS} parts); '
          'now run node tools/icons/builtin.mjs')


if __name__ == '__main__':
    main()
