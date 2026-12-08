"""Apply the glossary + social-card change set to index.html and assets/site.css.

Idempotent: each edit is guarded, and the anchors are asserted so a future copy
change fails loudly instead of writing a broken page.
"""
import pathlib

root = pathlib.Path(__file__).resolve().parents[2]
html_p = root / "index.html"
css_p = root / "assets" / "site.css"

NAV_OLD = ('      <a href="#guardrails">Guardrails</a>\n'
           '      <a href="#quickstart">Quickstart</a>')
NAV_NEW = NAV_OLD.replace('<a href="#quickstart">',
                          '<a href="#glossary">Glossary</a>\n      <a href="#quickstart">')

OG_OLD = ('<meta property="og:image" content="https://sabiniano-technology-public.github.io/'
          'FOX-Framework-Public/assets/logo.png">')
OG_NEW = "\n".join([
    '<meta property="og:image" content="https://sabiniano-technology-public.github.io/'
    'FOX-Framework-Public/assets/social-card.png">',
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1280">',
    '<meta property="og:image:height" content="640">',
    '<meta property="og:image:alt" content="FOX \u2014 Focus Orchestration &amp; eXecution. '
    'Plain files in Git: specs, beads, lore, evidence, guardrails.">',
])

MARK = '  <!-- \u2500\u2500 quickstart'
COMMENT = '  <!-- \u2500\u2500 glossary ' + '\u2500' * 54 + ' -->'

TERMS = [
    ("THE_DEN.md", "The den",
     "The rules that rarely change: how work is proposed, claimed, proven and closed. "
     "Every agent reads it before it touches anything."),
    ("tracks/&lt;name&gt;.md", "Track",
     "What the system does <em>today</em>, one file per capability area. A living spec "
     "you can diff \u2014 not a wish list."),
    ("scouts/&lt;slug&gt;/", "Scout",
     "One proposed change: proposal, design and tasks in a folder you can review in full "
     "before a single line of code moves."),
    (".beads/issues.jsonl", "Bead",
     "One task in a dependency-aware graph. Claiming a bead is how two agents avoid "
     "quietly doing the same work twice."),
    ("lore/0001-&lt;slug&gt;.md", "Lore",
     "A numbered decision record. New lore supersedes old lore, so the reason something "
     "changed is readable months later."),
    ("sprints/sprint-NN.md", "Sprint",
     "A timebox with scope and token and USD budgets, so an overrun is a number you "
     "agreed on rather than a surprise."),
    ("evidence/sources.jsonl", "Source",
     "A numbered, tiered provenance record for any claim that could be wrong. "
     "&quot;It works&quot; stops being a valid close reason."),
    ("risk/gaps.jsonl", "Gap",
     "A known exposure with an owner: an unproven assumption, a missing capability, an "
     "open risk nobody has closed."),
    ("sessions/&lt;agent&gt;/&lt;date&gt;.md", "Session",
     "A redacted narrative of what an agent did and why \u2014 the handoff that survives "
     "the context window closing."),
]

cards = []
for path, word, text in TERMS:
    cards.append('        <div class="card reveal">')
    cards.append('          <span class="index">%s</span>' % path)
    cards.append('          <h3>%s</h3>' % word)
    cards.append('          <p>%s</p>' % text)
    cards.append('        </div>')
CARDS = "\n".join(cards)

SECTION = "\n".join([
    COMMENT,
    '  <section id="glossary">',
    '    <div class="wrap">',
    '      <div class="section-head reveal">',
    '        <p class="kicker">Vocabulary</p>',
    '        <h2>Every fox word is a file you can open.</h2>',
    '        <p>The animal names are not decoration: each one has a path, a format and a',
    '        job. Learn nine words and you can read any FOX repo \u2014 including one an agent',
    '        left mid-task.</p>',
    '      </div>',
    '      <div class="grid-3">',
    CARDS,
    '      </div>',
    '      <p class="gloss-note reveal">Also on disk: <code>TRAILS.md</code> (the generated',
    '      status strip), <code>authority/register.jsonl</code> (which repo is canonical for',
    '      a subject) and <code>checkpoints/</code> (the states you can roll back to).</p>',
    '    </div>',
    '  </section>',
    '',
    MARK,
])

html = html_p.read_text(encoding="utf-8")
if 'id="glossary"' in html:
    print("glossary already present; skipping html")
else:
    assert NAV_OLD in html, "nav anchor missing"
    assert OG_OLD in html, "og:image anchor missing"
    assert MARK in html, "quickstart anchor missing"
    html = html.replace(NAV_OLD, NAV_NEW, 1)
    html = html.replace(OG_OLD, OG_NEW, 1)
    html = html.replace(MARK, SECTION, 1)
    html_p.write_text(html, encoding="utf-8")
    print("patched", html_p)

CSS_OLD = ".doc-card:hover h3 { color: var(--accent); }"
CSS_NEW = (CSS_OLD +
           "\n.gloss-note { color: var(--muted); font-size: 15px; margin: 22px 0 0; max-width: 62em; }"
           "\n.gloss-note code { font-family: var(--mono); font-size: 13px; color: var(--accent); }")
css = css_p.read_text(encoding="utf-8")
if ".gloss-note" in css:
    print("css already present; skipping")
else:
    assert CSS_OLD in css, "css anchor missing"
    css_p.write_text(css.replace(CSS_OLD, CSS_NEW, 1), encoding="utf-8")
    print("patched", css_p)
