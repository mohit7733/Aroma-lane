from pathlib import Path
import re
import zipfile
import html as html_lib

docs = Path(__file__).resolve().parent
out_dir = docs / "download"
out_dir.mkdir(exist_ok=True)

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Outfit:wght@400;500;600&display=swap');
:root { --ink:#1c1a17; --muted:#6b655c; --line:#ddd5c8; --bg:#f6f3ee; --accent:#a68456; }
* { box-sizing: border-box; }
body { margin:0; font-family: Outfit, system-ui, sans-serif; color:var(--ink); background:#fff; line-height:1.55; font-size:14px; }
.wrap { max-width:900px; margin:0 auto; padding:40px 28px 64px; }
header.doc { border-bottom:2px solid var(--ink); padding-bottom:18px; margin-bottom:28px; }
header.doc p.brand { font-family:'Cormorant Garamond', Georgia, serif; font-size:28px; letter-spacing:.12em; margin:0; }
header.doc p.meta { color:var(--muted); margin:6px 0 0; font-size:12px; text-transform:uppercase; letter-spacing:.14em; }
h1 { font-family:'Cormorant Garamond', Georgia, serif; font-size:32px; margin:0 0 12px; }
h2 { font-family:'Cormorant Garamond', Georgia, serif; font-size:24px; margin:36px 0 12px; padding-top:8px; border-top:1px solid var(--line); }
h3 { font-size:16px; margin:22px 0 8px; }
ul, ol { padding-left:1.25rem; }
code { background:var(--bg); padding:1px 5px; font-size:12px; }
table { width:100%; border-collapse:collapse; margin:12px 0 20px; font-size:12.5px; }
th, td { border:1px solid var(--line); padding:8px 10px; vertical-align:top; text-align:left; }
th { background:var(--bg); font-weight:600; font-size:11px; text-transform:uppercase; letter-spacing:.06em; }
tr:nth-child(even) td { background:#fcfbf8; }
hr { border:none; border-top:1px solid var(--line); margin:28px 0; }
.note { background:var(--bg); border-left:3px solid var(--accent); padding:10px 14px; margin:16px 0; }
@media print {
  body { font-size:11.5px; }
  .wrap { padding:0; max-width:none; }
  h2 { break-after: avoid; }
  table { break-inside: avoid; }
  a { color:inherit; text-decoration:none; }
  .noprint { display:none !important; }
}
.toolbar { position:sticky; top:0; background:#fff; border-bottom:1px solid var(--line); padding:10px 28px; display:flex; gap:10px; z-index:5; }
.toolbar button, .toolbar a { font:inherit; font-size:13px; padding:8px 14px; border:1px solid var(--ink); background:var(--ink); color:#fff; text-decoration:none; cursor:pointer; }
.toolbar a.secondary { background:#fff; color:var(--ink); }
"""


def inline(text):
    text = html_lib.escape(text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    return text


def md_to_html(md_text, title, subtitle):
    lines = md_text.replace("\r\n", "\n").split("\n")
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("# "):
            i += 1
            continue
        if line.startswith("## "):
            out.append(f"<h2>{inline(line[3:])}</h2>")
            i += 1
            continue
        if line.startswith("### "):
            out.append(f"<h3>{inline(line[4:])}</h3>")
            i += 1
            continue
        if line.strip() == "---":
            out.append("<hr>")
            i += 1
            continue
        if line.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?\s*-+", lines[i + 1]):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                if not re.match(r"^\|?\s*-+", lines[i]):
                    cells = [c.strip() for c in lines[i].strip("|").split("|")]
                    rows.append(cells)
                i += 1
            if rows:
                out.append(
                    "<table><thead><tr>"
                    + "".join(f"<th>{inline(c)}</th>" for c in rows[0])
                    + "</tr></thead><tbody>"
                )
                for r in rows[1:]:
                    out.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
                out.append("</tbody></table>")
            continue
        if re.match(r"^- \[[ xX]\] ", line):
            checked = "checked" if re.match(r"^- \[[xX]\]", line) else ""
            label = re.sub(r"^- \[[ xX]\] ", "", line)
            out.append(
                f'<p><label><input type="checkbox" disabled {checked}> {inline(label)}</label></p>'
            )
            i += 1
            continue
        if line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(f"<li>{inline(lines[i][2:])}</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue
        if re.match(r"^\d+\. ", line):
            items = []
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                items.append(f"<li>{inline(re.sub(r'^\\d+\\. ', '', lines[i]))}</li>")
                i += 1
            out.append("<ol>" + "".join(items) + "</ol>")
            continue
        if line.startswith("```"):
            i += 1
            code = []
            while i < len(lines) and not lines[i].startswith("```"):
                code.append(html_lib.escape(lines[i]))
                i += 1
            i += 1
            out.append('<pre class="note"><code>' + "\n".join(code) + "</code></pre>")
            continue
        if not line.strip():
            i += 1
            continue
        para = [line]
        i += 1
        while (
            i < len(lines)
            and lines[i].strip()
            and not lines[i].startswith("#")
            and not lines[i].startswith("|")
            and not lines[i].startswith("- ")
            and not re.match(r"^\d+\. ", lines[i])
            and lines[i].strip() != "---"
            and not lines[i].startswith("```")
        ):
            para.append(lines[i])
            i += 1
        out.append("<p>" + inline(" ".join(para)) + "</p>")

    body = "\n".join(out)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>{html_lib.escape(title)}</title>
<style>{CSS}</style>
</head>
<body>
<div class="toolbar noprint">
  <button onclick="window.print()">Print / Save as PDF</button>
  <a class="secondary" href="./AROMA-LANE-Client-Guides.zip">Download ZIP</a>
</div>
<div class="wrap">
<header class="doc">
  <p class="brand">AROMA LANE</p>
  <p class="meta">{html_lib.escape(subtitle)}</p>
  <h1>{html_lib.escape(title)}</h1>
</header>
{body}
<p class="note"><em>Tip: use “Print / Save as PDF” above to download a PDF for WhatsApp/email.</em></p>
</div>
</body>
</html>"""


files = [
    (
        "client-admin-data-guide.md",
        "AROMA-LANE-Admin-Data-Guide.html",
        "AROMA-LANE-Admin-Data-Guide.md",
        "Admin data guide (for client fill)",
        "Client handoff · Admin panel",
    ),
    (
        "client-website-guide.md",
        "AROMA-LANE-Website-Guide.html",
        "AROMA-LANE-Website-Guide.md",
        "Website guide (for client review)",
        "Client handoff · Storefront",
    ),
]

zip_members = []
for src, html_name, md_name, title, subtitle in files:
    md = (docs / src).read_text(encoding="utf-8")
    html = md_to_html(md, title, subtitle)
    html_path = out_dir / html_name
    md_path = out_dir / md_name
    html_path.write_text(html, encoding="utf-8")
    md_path.write_text(md, encoding="utf-8")
    zip_members.extend([html_path, md_path])

index = out_dir / "index.html"
index.write_text(
    f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>AROMA LANE Client Guides</title>
<style>{CSS}</style></head>
<body>
<div class="wrap">
<header class="doc"><p class="brand">AROMA LANE</p><p class="meta">Client handoff documents</p>
<h1>Downloadable guides</h1></header>
<ul>
<li><a href="./AROMA-LANE-Admin-Data-Guide.html"><strong>Admin Data Guide</strong></a> — all tabs &amp; input fields</li>
<li><a href="./AROMA-LANE-Website-Guide.html"><strong>Website Guide</strong></a> — storefront explanation</li>
<li><a href="./AROMA-LANE-Client-Guides.zip"><strong>ZIP package</strong></a> — HTML + Markdown</li>
</ul>
<p class="note">Open an HTML file → click <strong>Print / Save as PDF</strong> to get a PDF for the client.</p>
</div></body></html>""",
    encoding="utf-8",
)
zip_members.append(index)

zip_path = out_dir / "AROMA-LANE-Client-Guides.zip"
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for p in zip_members:
        z.write(p, arcname=p.name)

# Also copy zip to Desktop for easy find
desktop_zip = Path.home() / "OneDrive" / "Desktop" / "AROMA-LANE-Client-Guides.zip"
try:
    desktop_zip.write_bytes(zip_path.read_bytes())
    print(f"Desktop copy: {desktop_zip}")
except Exception as e:
    print(f"Desktop copy skipped: {e}")

print("Created:")
for p in sorted(out_dir.iterdir()):
    print(f"  {p.name} ({p.stat().st_size} bytes)")
