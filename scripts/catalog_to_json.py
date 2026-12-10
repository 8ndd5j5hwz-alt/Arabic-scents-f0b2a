"""Convert the ARABIC SCENTS catalogue spreadsheet into data/catalog/catalog.json.

Usage: python3 -I scripts/catalog_to_json.py data/catalog/arabic-scents-catalog.xlsx data/catalog/catalog.json
Only cleaning is applied (display names without size/concentration suffixes, notes grouped by layer).
Nothing is invented: prices are absent from the sheet and stay empty.
"""
import json
import re
import sys

import openpyxl

BRANDS = {
    "عساف": {"slug": "assaf", "nameEn": "Assaf", "nameAr": "عساف", "website": "https://assaf.ae"},
    "لافيرن": {"slug": "laverne", "nameEn": "Laverne", "nameAr": "لافيرن", "website": "https://laverne.com"},
    "إبراق": {"slug": "ibraq", "nameEn": "Ibraq", "nameAr": "إبراق", "website": "https://saudi.ibraqperfumes.com"},
    "الماجد للعود": {"slug": "almajed-oud", "nameEn": "Almajed Oud", "nameAr": "الماجد للعود", "website": "https://sa.almajed4oud.com"},
}
LAYER = {"المقدمة": "top", "القلب": "heart", "القاعدة": "base", "—": "key"}
CONC_EN = [
    (r"extrait\s*de\s*parfum", "Extrait de Parfum"),
    (r"\bedp\b|eau\s*de\s*parfum", "Eau de Parfum"),
    (r"\bedt\b", "Eau de Toilette"),
    (r"\bperfum\b|\bperfume\b", "Parfum"),
]


def title(s):
    small = {"and", "of", "de", "la", "le", "al", "du"}
    words = s.split()
    out = []
    for i, w in enumerate(words):
        lw = w.lower()
        if i and lw in small:
            out.append(lw)
        elif re.fullmatch(r"[ivx]+", lw) and len(lw) <= 3 and lw not in {"vi"}:
            out.append(w.upper())
        else:
            out.append(lw[:1].upper() + lw[1:])
    return " ".join(out)


def clean_en(raw):
    s = raw.replace("\xa0", " ").strip()
    size = None
    m = re.search(r"(\d{2,3})\s*ml\b", s, re.I)
    if m:
        size = int(m.group(1))
    conc = None
    for pat, label in CONC_EN:
        if re.search(pat, s, re.I):
            conc = label
            break
    line = None
    m2 = re.search(r"\bfrom\s+(.+?\s+collection)\b", s, re.I)
    if m2:
        line = title(m2.group(1))
        s = s[: m2.start()] + s[m2.end():]
    s = re.sub(r"gift set.*$", "Gift Set", s, flags=re.I)
    s = re.sub(r"\b\d{2,3}\s*ml\b", "", s, flags=re.I)
    s = re.sub(r"extrait\s*de\s*parfum|\bedp\b|\bedt\b|\bperfum\b|\bperfume\b|eau\s*de\s*parfum", "", s, flags=re.I)
    s = re.sub(r"^\s*edp\s+", "", s, flags=re.I)
    s = re.sub(r"\s*-\s*$", "", s.strip())
    s = re.sub(r"\s{2,}", " ", s).strip(" -")
    s = re.sub(r"vip\b", " VIP", title(s), flags=re.I).replace("  ", " ")
    return s, size, conc, line


# Corrections where the sheet's Arabic cell does not hold a usable Arabic name.
AR_OVERRIDES = {
    56: ("التوباكو البرازيلي", None),  # sheet cell reads "إبراق | IBRAQ"
}
LINE_AR = {"Lady Collection": "مجموعة ليدي"}


def clean_ar(raw):
    s = raw.replace("\xa0", " ").strip()
    line = None
    m = re.search(r"من\s+(مجموعة\s+[^\d]+?)(?=\s+\d|\s*$)", s)
    if m:
        line = m.group(1).strip()
        s = s[: m.start()] + s[m.end():]
    s = re.sub(r"^عطر\s+", "", s)
    s = re.sub(r"\d{2,3}\s*مل", "", s)
    s = re.sub(r"او\s*دو\s*بارفيوم|اكستريت\s*دي\s*بارفيوم|أو\s*دو\s*بارفان|او دو تواليت|بيرفيوم|برفيوم", "", s)
    s = re.sub(r"بارفيوم", "", s)
    if re.search(r"[\u0600-\u06FF]", s):  # drop Latin echoes such as "بينك ليدي Pink Lady"
        s = re.sub(r"\s*\|?\s*[A-Za-z][A-Za-z\s]*$", "", s)
    s = re.sub(r"\s*-\s*$", "", s.strip())
    s = re.sub(r"\s{2,}", " ", s).strip(" -|")
    return s, line


def split_list(v):
    if not v:
        return []
    return [p.strip() for p in re.split(r"[،,]", str(v)) if p.strip()]


def main(src, dst):
    wb = openpyxl.load_workbook(src, data_only=True)
    cat = list(wb["الكتالوج"].iter_rows(min_row=2, values_only=True))
    notes = list(wb["النوتات"].iter_rows(min_row=2, values_only=True))
    images = list(wb["الصور"].iter_rows(min_row=2, values_only=True))

    by_num = {}
    for n, _b, _ar, _en, note_ar, note_en, layer in notes:
        d = by_num.setdefault(n, {"top": [[], []], "heart": [[], []], "base": [[], []], "key": [[], []], "accordEn": None, "accordAr": None})
        key = LAYER.get(layer, "key")
        ar, en = str(note_ar or ""), str(note_en or "")
        if "—" in ar:  # "sandalwood — woody amber": trailing part is an accord, not a note
            ar, acc_ar = [x.strip() for x in ar.split("—", 1)]
            d["accordAr"] = d["accordAr"] or acc_ar
            parts = [x.strip() for x in en.split(",", 1)]
            en = parts[0]
            if len(parts) > 1:
                d["accordEn"] = d["accordEn"] or title(re.sub(r"\(.*?\)", "", parts[1]).strip())
        if ar:
            d[key][1].append(ar)
            d[key][0].append(title(en) if en else ar)

    imgs = {}
    for n, _b, _p, folder, fname, part in images:
        imgs.setdefault(n, []).append({"file": fname, "folder": folder, "archive": part})

    products = []
    for r in cat:
        (num, brand, name_ar, name_en, kind, _nar, _nen, _top, _heart, _base, desc_ar, desc_en, size, img_src, notes_src, url, _nimg, _files, status, remark) = r[:20]
        if num is None:
            continue
        en, size_from_name, conc, line_en = clean_en(name_en)
        ar, line_ar = clean_ar(name_ar)
        if num in AR_OVERRIDES:
            ar = AR_OVERRIDES[num][0]
        if not re.search(r"[\u0600-\u06FF]", ar):
            ar = en  # no Arabic name in the sheet
        if line_en and not line_ar:
            line_ar = LINE_AR.get(line_en)
        n = by_num.get(num, {})
        products.append(
            {
                "number": num,
                "brand": BRANDS[brand]["slug"],
                "nameEn": en,
                "nameAr": ar,
                "sourceNameEn": name_en.replace("\xa0", " "),
                "sourceNameAr": name_ar,
                "lineEn": line_en,
                "lineAr": line_ar,
                "concentration": conc,
                "sizeMl": size or size_from_name,
                "descriptionEn": desc_en or "",
                "descriptionAr": desc_ar or "",
                "notes": {k: n.get(k, [[], []]) for k in ("top", "heart", "base", "key")},
                "accordEn": n.get("accordEn"),
                "accordAr": n.get("accordAr"),
                "images": imgs.get(num, []),
                "sourceUrl": url,
                "imageSource": img_src,
                "notesSource": notes_src,
                "catalogKind": kind,
                "dataStatus": status,
                "internalNote": remark,
            }
        )
    out = {"brands": list(BRANDS.values()), "products": products}
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f"{len(products)} products → {dst}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
