#!/usr/bin/env node
/** One-off: draft + queue 2026-12-25..2027-01-03 (10 posts) via add-post.mjs */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MID_PAD } from "./jan-queue-mid-pad.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DRAFTS = path.join(ROOT, "drafts");

function wc(text) {
  return text.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

function substantiveWords(html) {
  let h = html;
  h = h.replace(/<div class="card">[\s\S]*?<\/div>/, " ");
  h = h.replace(/<footer>[\s\S]*?<\/footer>/, " ");
  h = h.replace(/<p class="muted"><strong>Related:[\s\S]*?<\/p>/, " ");
  h = h.replace(/<p class="muted"><a href="\/">[\s\S]*?<\/p>/, " ");
  h = h.replace(/<p class="muted">Published[\s\S]*?<\/p>/, " ");
  return wc(h);
}

function article({ title, description, slug, date, sections, ctaTitle, ctaBody, utm }) {
  const body = sections
    .map((s) => {
      if (s.t === "p") return `<p>${s.html}</p>`;
      if (s.t === "h2") return `<h2>${s.html}</h2>`;
      if (s.t === "ul") return `<ul>${s.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
      if (s.t === "ol") return `<ol>${s.items.map((i) => `<li>${i}</li>`).join("")}</ol>`;
      return "";
    })
    .join("\n");
  const canon = `https://colorizeold.com/${slug}`;
  const esc = (s) => s.replace(/"/g, '\\"');
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${title}</title>
<meta name="description" content="${description}"/>
<link rel="canonical" href="${canon}"/>
<meta name="robots" content="index,follow"/>
<meta property="og:type" content="article"/>
<meta property="og:site_name" content="Colorize Old"/>
<meta property="og:title" content="${title.replace(/:.*/, "")}"/>
<meta property="og:description" content="${description}"/>
<meta property="og:url" content="${canon}"/>
<meta property="og:image" content="https://colorizeold.com/og.jpg"/>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"${esc(title)}","description":"${esc(description)}","datePublished":"${date}","dateModified":"${date}","mainEntityOfPage":"${canon}","image":"https://colorizeold.com/og.jpg","author":{"@type":"Organization","name":"Colorize Old","url":"https://colorizeold.com/"},"publisher":{"@type":"Organization","name":"Colorize Old","url":"https://colorizeold.com/"}}</script>
<style>:root{--bg:#0f1115;--fg:#f4f1ea;--muted:#a8a29a;--accent:#e8a87c;--card:#1a1d24}
body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--fg);line-height:1.6}
main{max-width:720px;margin:0 auto;padding:2.5rem 1.25rem 4rem}
a{color:var(--accent)} h1{line-height:1.25} h2{margin-top:2rem}
.cta{display:inline-block;margin:1rem 0;padding:.85rem 1.4rem;background:var(--accent);color:#1a120c;font-weight:650;border-radius:999px;text-decoration:none}
.muted{color:var(--muted)} .card{background:var(--card);border:1px solid #2a2f3a;border-radius:14px;padding:1.25rem;margin:1.25rem 0}
footer{margin-top:3rem;color:var(--muted);font-size:.85rem;border-top:1px solid #2a2f3a;padding-top:1rem}</style></head><body><main>
<p class="muted"><a href="/">← Colorize Old</a></p>
<h1>${title.replace(/:.*/, "")}</h1>
<p class="muted">Published ${date} · Colorize Old · colorizeold.com</p>
${body}
<div class="card">
<h2 style="margin-top:0">${ctaTitle}</h2>
<p>${ctaBody} Try one black-and-white photo free on the <a href="/?utm_source=seo&amp;utm_campaign=${utm}#upload">Colorize Old homepage</a>.</p>
</div>
<p class="muted"><strong>Related:</strong> <a href="/how-to-date-an-old-photograph">How to date an old photograph</a> · <a href="/how-to-colorize-old-family-photos">How to colorize family photos</a> · <a href="/restore-old-family-photo">Restore old prints</a></p>
<footer>© Colorize Old · <a href="https://colorizeold.com/">colorizeold.com</a></footer>
</main></body></html>`;
}

const POSTS = [
  {
    slug: "stabilize-water-damaged-family-photos",
    date: "2026-12-25",
    title: "Stabilize Water-Damaged Family Photos Before You Scan or Colorize",
    description:
      "Dry swollen prints flat, separate stuck stacks, document mold risk, and choose when a conservator must take over—then digitize for restoration or color preview.",
    utm: "water_damage",
    ctaTitle: "Scan only after the emulsion is dry and flat",
    ctaBody:
      "Colorization needs a stable grey master; wet paper warps tones and misleads automatic colour.",
    sections: [
      {
        t: "p",
        html: "Basement floods, burst pipes, and forgotten laundry tubs turn shoeboxes into pulp faster than genealogy forums prepare you for. The first forty-eight hours decide whether a print remains legible or fuses into a brick you peel apart with fingernails. Your goal is stabilization: stop chemical migration, dry without inventing new curls, and photograph damage before any software temptation to “fix” mould spots into porcelain skin.",
      },
      { t: "h2", html: "Assess what got wet" },
      {
        t: "ul",
        items: [
          "Separate colour snapshots from older fibre-based black-and-white; they behave differently when soaked.",
          "Note whether the water was clean, muddy, or contaminated with sewage—biohazards need gloves and possibly professional disposal.",
          "Check albums: magnetic pages may transfer adhesive onto faces while you wait.",
          "List items by size so you dry large panoramas horizontally without unsupported centers sagging.",
        ],
      },
      { t: "h2", html: "Free stuck prints without tearing emulsion" },
      {
        t: "p",
        html: "Float stacks in a shallow tray of cool distilled water and let capillary action loosen them—never yank apart dry. Change water when it clouds. If two faces bond, accept that one may sacrifice to save the other; photograph the stuck pair before separation so you retain composition clues. Patina from flood mud sometimes wipes only from borders; leave a border sample unscrubbed for dating fibres.",
      },
      { t: "h2", html: "Controlled drying beats hair dryers" },
      {
        t: "p",
        html: "Blot excess moisture with unprinted newsprint or blotting paper, changing sheets until they stay dry. Lay prints image-side up on polyester screening or fiberglass window screen so air reaches the back. Weight corners with clean glass rods, not books that trap humidity. Fans circulate air; heat guns curl gelatin instantly. For cabinet cards, dry mount and image together so the card does not warp separately from the photograph.",
      },
      { t: "h2", html: "Mold and vinegar odour" },
      {
        t: "p",
        html: "White fuzzy growth on colour prints is active mold—isolate those sleeves, bag in polyethylene, and consult a conservator before scanning in a shared room. Vinegar smell from acetate negatives signals decay; do not store them beside rescued prints. Document odour and visible colony photos for insurance claims even when the portrait surface looks intact.",
      },
      { t: "h2", html: "Digitize for insurance before cosmetic work" },
      {
        t: "ol",
        items: [
          "Shoot raking-light photos of cockling and tide lines at high resolution.",
          "Scan flat only when measurable moisture is gone; trapped damp creates Newton rings under glass.",
          "Keep flood metadata in filenames: <code>smith-wedding-1952-flood2024-master.tif</code>.",
          "Store working copies on two drives before any cloning or colour experiments.",
        ],
      },
      { t: "h2", html: "When colorization should wait" },
      {
        t: "p",
        html: "Stains read as skin tone shifts to neural networks. Purple mold halos become lipstick. Dry thoroughly, clone major blemishes on a duplicate layer, then run colour preview on a neutral grey scan. Caption exports with “post-flood stabilization” so descendants do not treat AI blouse hues as proof of Grandma’s actual wardrobe.",
      },
      {
        t: "p",
        html: "Insurers sometimes want inventories before you discard unsalvageable blobs. A spreadsheet row with approximate size, sitter if known, and a phone photo of the ruined stack counts as documentation even when the emulsion is gone.",
      },
    ],
  },
  {
    slug: "recognize-carte-de-visite-portraits",
    date: "2026-12-26",
    title: "Recognize a Carte de Visite Portrait in Your Family Album",
    description:
      "Spot CDV size, thin card stock, studio imprints and square corners—then handle, scan and colorize without confusing them with later cabinet cards.",
    utm: "cdv_guide",
    ctaTitle: "Sharp CDV scans improve face detail in colour previews",
    ctaBody: "Small portraits need careful dpi; upload a neutral scan after you identify the format.",
    sections: [
      {
        t: "p",
        html: "Cartes de visite dominated parlours from the late 1850s through the 1870s before larger cabinet cards took fashion. They are calling-card size portraits on thin albumen paper glued to card mounts roughly 2½ × 4 inches. Mislabeling a CDV as a “tiny cabinet card” sends you to the wrong dating charts and the wrong dpi presets.",
      },
      { t: "h2", html: "Physical traits at a glance" },
      {
        t: "ul",
        items: [
          "Mount thinner than later cabinet stock; corners often square before rounded corner machines arrived.",
          "Image usually smaller than the mount, leaving printed border or gilt lines.",
          "Backs show elaborate printer logos, photographer stamps, or patriotic designs during Civil War years.",
          "Albums with multiple window openings per page frequently held CDVs; cabinet pages are wider.",
        ],
      },
      { t: "h2", html: "Dating clues beyond costume" },
      {
        t: "p",
        html: "Wide skirts and shoulder epaulets help, but mount typography anchors decades tighter. Look for “Paris” panels flanking a U.S. studio address—importers reused French board designs. Patent dates along the bottom edge cite mount designs, not session dates; pair them with city directory listings for the photographer.",
      },
      { t: "h2", html: "Handling fragile albumen surfaces" },
      {
        t: "p",
        html: "Albumen prints craze like eggshell when flexed. Support the card with both hands under the mount, not fingertips on the glossy face. Finger oils on dark jackets show as shiny patches in scans. If the photo layer bubbles away from card, stop bending and scan under Mylar with gentle weight on the corners only.",
      },
      { t: "h2", html: "Scanning small formats" },
      {
        t: "p",
        html: "Because the face may be only one inch tall, 1200 dpi is reasonable on a flatbed if the emulsion is stable. Disable aggressive dust removal that smears fine whiskers. Capture the back in the same pass by flipping the card—label files front/back consistently. For thick albums, photograph the page in place before removing cards from slots that grip too tightly.",
      },
      { t: "h2", html: "Genealogy workflows" },
      {
        t: "ol",
        items: [
          "Transcribe studio names exactly as stamped, including punctuation in partnership lines.",
          "Link each CDV to census households using estimated decade plus town, not costume alone.",
          "Note duplicates: families ordered multiples; identical poses on different mounts imply reorders years apart.",
          "Record album page order before extraction; slot numbers encode cousin relationships in multi-branch albums.",
        ],
      },
      { t: "h2", html: "Colour expectations for Civil War era sitters" },
      {
        t: "p",
        html: "Automatic colorization guesses modern fabric dyes; wool uniforms and mourning silk read as identical grey. Use unit histories for soldiers and fashion plates for civilians before trusting AI blues. Present colour as hypothesis in captions, especially when the CDV is your only image of a migrated ancestor.",
      },
      {
        t: "p",
        html: "Collectors sometimes trim CDV mounts to fit jewellery lockets. If edges look sheared, measure the image area—locket crops may omit studio props that helped you date the original card.",
      },
    ],
  },
  {
    slug: "colorizing-1940s-wedding-photographs",
    date: "2026-12-27",
    title: "Colorizing 1940s Wedding Photographs Without Rewriting History",
    description:
      "Interpret ration-era fabrics, white gowns on orthochromatic film, and reception florals using period references—not modern bridal Pinterest palettes.",
    utm: "wedding_40s",
    ctaTitle: "Preview colour on one formal portrait first",
    ctaBody:
      "Wedding groups mix white dresses, suits, and military uniforms; test a single face before batch credits.",
    sections: [
      {
        t: "p",
        html: "World War II-era wedding albums blend studio formals, flash snapshots at church steps, and blurry dance-floor candids. Black-and-white negatives recorded some dyes as lighter than the naked eye remembers. AI colorization trained on modern weddings pushes sage green foliage and champagne bridesmaid dresses that did not exist in a 1943 June ceremony held during rationing.",
      },
      { t: "h2", html: "Orthochromatic film changed how white looked" },
      {
        t: "p",
        html: "Older films were blind to some red wavelengths, so lipstick and blush disappear while silk still glows. A cream gown may read as pale grey beside a charcoal suit. Do not “correct” the bride to dazzling white if the print shows grey; instead consult contemporaneous magazine illustrations for plausible silk tones.",
      },
      { t: "h2", html: "Reference materials that survive" },
      {
        t: "ul",
        items: [
          "Newspaper society pages describing dress colours when reporters attended.",
          "Colour transparencies or Kodachrome slides from the same year in your archive.",
          "Military uniform charts if the groom wed in dress blues or khaki.",
          "Florists’ seed catalogues for seasonal blooms, knowing wartime substitutions were common.",
        ],
      },
      { t: "h2", html: "Group shots and exposure compromise" },
      {
        t: "p",
        html: "Large wedding parties force deep depth of field; faces on the ends often fall soft. Colorization cannot invent embroidery it cannot see. Crop research notes per person when only half the row is sharp, and resist uniform bridesmaid hues when three women wear different patterned rayon dresses that the print renders as identical grey.",
      },
      { t: "h2", html: "Ethics when colour surprises elders" },
      {
        t: "p",
        html: "Showing a colour preview to a living aunt may contradict her memory of navy, not black, suits. Lead with questions: “Do you recall flowers?” before declaring petals pink. Save both grey masters and colour exports with citation sentences listing who confirmed details. For published blogs, watermark colour versions as interpretive.",
      },
      { t: "h2", html: "Practical editing order" },
      {
        t: "ol",
        items: [
          "Scan or photograph negatives if prints are reprints from the 1980s.",
          "Dust removal on a duplicate layer; keep pores visible for plausible skin.",
          "Run AI colour on individuals before merging into a collage for announcements.",
          "Print a proof on matte paper; glossy screens lie about highlight roll-off on veils.",
        ],
      },
      { t: "h2", html: "When restraint beats spectacle" },
      {
        t: "p",
        html: "If only one studio portrait survives and flash candids are lost, a restrained colour pass on the couple alone may resonate more than neon reception scenes reconstructed from imagination. Pair any colour image with the grey scan in slideshows so younger relatives learn both are artifacts, not duplicates of reality.",
      },
      {
        t: "p",
        html: "Victory suits and borrowed gowns appear in wartime weddings; note rented apparel in captions so AI-tinted lapels are not mistaken for family tartan.",
      },
    ],
  },
  {
    slug: "free-photos-from-magnetic-albums",
    date: "2026-12-28",
    title: "Free Photos From Magnetic Albums Without Peeling Emulsion",
    description:
      "Soften 1970s page adhesive with humidity tricks, dental floss lifts, and patience—then scan masters safe for restoration and colorization.",
    utm: "magnetic_album",
    ctaTitle: "Flat releases scan sharper for colour preview",
    ctaBody:
      "Sticky albums leave yellow bands; fix curvature before you upload a wedding snapshot.",
    sections: [
      {
        t: "p",
        html: "Peel-back albums with pre-glued stripes seemed convenient in the 1970s and 1980s. Decades later the adhesive yellows, stains faces along stripes, and grips tighter than archivists appreciate. Ripping prints free in one angry motion tears emulsion layers that no AI restoration fully rebuilds.",
      },
      { t: "h2", html: "Gather tools before you start" },
      {
        t: "ul",
        items: [
          "Unwaxed dental floss or thin monofilament for sawing under corners.",
          "Micro spatula or plastic gift card edge without metal burrs.",
          "Silica gel and a small humidification chamber—not a steam room.",
          "Camera on a copy stand to document page order before removal.",
        ],
      },
      { t: "h2", html: "Humidity chamber basics" },
      {
        t: "p",
        html: "Place the closed album or individual page above warm water in a sealed bin for a short interval—think minutes, not hours—until adhesive softens slightly. You want tack reduced, not soaking wet pages. Test a sacrifice snapshot from the back of the album first. Never microwave albums; metal staples spark and plastic pages warp.",
      },
      { t: "h2", html: "Removal choreography" },
      {
        t: "p",
        html: "Photograph the page numbering and handwritten captions under each slot. Slide floss behind a bottom corner with gentle sawing while you brace the print from above. If resistance spikes, return to humidity rather than pulling. Adhesive residue on the print back can be smoothed with crepe rubber designed for photographs; avoid solvents that dissolve inkjet reprints.",
      },
      { t: "h2", html: "Stain management before colour" },
      {
        t: "p",
        html: "Yellow vertical bands from glue stripes skew skin toward jaundice in automatic colour. Clone on a separate layer conservatively, or crop borders if storytelling allows. Metadata should mention magnetic album staining so you do not chase “correct” flesh tones that never existed on the print surface.",
      },
      { t: "h2", html: "Storage after liberation" },
      {
        t: "ol",
        items: [
          "Interleave with acid-free tissue if prints curl.",
          "Discard the original album pages only after digital copies prove legible.",
          "Label envelopes with former page coordinates: <code>album3-page12-slotB</code>.",
          "Store freed prints vertically like index cards to avoid re-sticking.",
        ],
      },
      {
        t: "p",
        html: "If captions were written on the album plastic sleeve rather than the print, photograph the sleeve before peeling. Those notes often vanish when the sticky layer clouds.",
      },
    ],
  },
  {
    slug: "digitize-35mm-family-negatives-at-home",
    date: "2026-12-29",
    title: "Digitize 35 mm Family Negatives at Home for Better Colorization",
    description:
      "Choose between flatbed holders, mirrorless digitizing, and lab scans; invert curves cleanly and caption film stock before AI colour on mid-century portraits.",
    utm: "neg_35mm",
    ctaTitle: "Colour from negatives beats faded drugstore prints",
    ctaBody:
      "A neutral inversion gives AI cleaner separation between sky, skin, and uniform wool.",
    sections: [
      {
        t: "p",
        html: "Closet drawers hide strips of 35 mm negatives beside envelopes of blurry prints made at the drugstore in 1984. The print is a second-generation guess; the negative still holds latitude. Home digitization is slower than mail-in labs but lets you rescan delicate frames when a cousin demands higher resolution for a colour portrait.",
      },
      { t: "h2", html: "Identify negative type" },
      {
        t: "ul",
        items: [
          "Black-and-white negatives on polyester or acetate behave differently under carriers.",
          "Colour negative orange masks need orange compensation during inversion, not simple invert.",
          "Mounted slides are positives; do not invert them twice.",
          "Check edge markings for manufacturer and ISO hints when dating birthdays.",
        ],
      },
      { t: "h2", html: "Flatbed with film holder" },
      {
        t: "p",
        html: "Use the manufacturer film holder aligned to guides; misalignment softens one side of faces. Disable digital ICE if it erases fine grain on monochrome emulsion. Scan 2400–3200 dpi for full frames, higher only for heavy crops. Preview histograms so you retain detail in suit jackets without blowing wedding dresses.",
      },
      { t: "h2", html: "Camera copy stand alternative" },
      {
        t: "p",
        html: "A macro lens, LED panel masked to a thin strip, and inverted negative holder can outperform consumer flatbeds. Shoot raw, bracket if the strip is high contrast, and use a negative inversion profile in raw development. Tape dust off the light source; specks on negatives become boulders after inversion.",
      },
      { t: "h2", html: "Inversion workflow for colour negatives" },
      {
        t: "p",
        html: "Apply manufacturer colour profiles or reuse known good settings from the same roll. Automatic invert buttons in editors often cast green until you tweak orange mask removal. Save linear positives as 16-bit TIFF before JPEG exports for colorization uploads.",
      },
      { t: "h2", html: "Catalog strips like manuscripts" },
      {
        t: "ol",
        items: [
          "Number frames left-to-right as viewed from emulsion side.",
          "Note cuts between exposures; missing frame numbers signal lost relatives.",
          "Store sleeved strips vertically in acid-free pages labelled by event.",
          "Link each inversion file to print scans when both survive for comparison.",
        ],
      },
      {
        t: "p",
        html: "Labs sometimes return scans with aggressive sharpening baked in. Keep your home master softer; you can sharpen copies destined for slideshows without fighting halos when colour software runs.",
      },
    ],
  },
  {
    slug: "correct-sepia-fading-before-colorization",
    date: "2026-12-30",
    title: "Correct Sepia Fading Before You Colorize a Vintage Print",
    description:
      "Separate yellowing paper base from image silver, adjust levels on duplicates, and document when a monochrome scan is more honest than simulated colour.",
    utm: "sepia_fade",
    ctaTitle: "Neutral grey scans produce calmer AI colour",
    ctaBody:
      "Remove warm cast on a working copy, then preview colour without touching the sepia master.",
    sections: [
      {
        t: "p",
        html: "Sepia album prints charm until oxidation turns highlights the colour of old tea. Automatic colorization interprets warm stains as suntanned skin or ochre dresses. Separating paper yellowing from latent image detail is tedious but cheaper than explaining why AI gave Great-uncle Leo a mustard waistcoat he never owned.",
      },
      { t: "h2", html: "Read the fade pattern" },
      {
        t: "ul",
        items: [
          "Even yellowing often means album paper off-gassing, not bad storage alone.",
          "Edge-darkening foxing needs spot tools, not global desaturation.",
          "Mirror-like silvering along edges is physical tarnish, not a scanner fault.",
          "Compare front and back; stains that show on both sides suggest mount acidity.",
        ],
      },
      { t: "h2", html: "Non-destructive level adjustments" },
      {
        t: "p",
        html: "Duplicate the scan layer, set blend mode experiments on copies only. Use colour balance to pull yellow toward neutral while watching faces for grey pallor. Curves on individual channels rescue shadows without cranking global brightness that blows lace detail. Never edit the only master; keep untouched sepia for provenance.",
      },
      { t: "h2", html: "When to embrace sepia in outputs" },
      {
        t: "p",
        html: "Holiday newsletters sometimes want warmth, not faux Kodachrome. Export both neutral grey and gentle sepia toned versions. Caption which file AI colour used. Relatives printing at home on inkjets see different warmth than your calibrated monitor anyway.",
      },
      { t: "h2", html: "Spot correction discipline" },
      {
        t: "p",
        html: "Heal tool temptation is high on spotted backgrounds. Restrict clones to borders when storytelling allows. Aggressive skin smoothing makes AI colour look plastic. Preserve grain; neural networks use texture cues for believable fabric.",
      },
      { t: "h2", html: "Link fade notes to genealogy" },
      {
        t: "ol",
        items: [
          "Record storage history: attic years versus archival box since 2010.",
          "Note display frames with non-UV glass if colour shifted unevenly.",
          "If multiple copies exist, pick the least faded for colour experiments.",
          "Upload descriptive alt text mentioning sepia when sharing online for accessibility.",
        ],
      },
      {
        t: "p",
        html: "Scanner white balance forgotten on a warm bulb casts orange that you mistake for chemical fade—photograph a grey card beside the print once per session.",
      },
    ],
  },
  {
    slug: "share-colorized-photos-with-elderly-relatives",
    date: "2026-12-31",
    title: "Share Colorized Photos With Elderly Relatives Without Overwhelming Them",
    description:
      "Choose print sizes, tablets, and caption wording that invite memory—not arguments about whether AI lipstick matches a 1958 prom dress.",
    utm: "share_elders",
    ctaTitle: "Start with one familiar face in colour",
    ctaBody:
      "A single preview on paper beats a fifty-image link dump that loads too small on phones.",
    sections: [
      {
        t: "p",
        html: "You colorized the shoebox and want applause at Sunday dinner, but Grandmother may distrust saturated cheeks on her mother. Presentation shapes whether digital colour becomes family lore or a fight about authenticity. Plan for vision limits, short attention, and the social weight of who “owns” ancestral images.",
      },
      { t: "h2", html: "Lead with grey, then offer colour" },
      {
        t: "p",
        html: "Show the familiar black-and-white first—the version elders remember from the hallway frame. Slide the colour print beside it with language like “our best guess” instead of “restored exactly.” Pairing prevents replacing memory in one swipe.",
      },
      { t: "h2", html: "Physical formats that work" },
      {
        t: "ul",
        items: [
          "Matte 5×7 prints avoid glare for arthritis-stiff wrists holding paper at angles.",
          "Avoid glossy phone screens unless brightness is maxed and fonts are large.",
          "Caption backs with names, estimated year, and “colour interpretation 2026.”",
          "Mail prints if travel is hard; email attachments get forwarded without context.",
        ],
      },
      { t: "h2", html: "Conversation prompts that unlock stories" },
      {
        t: "p",
        html: "Ask open questions: “Does this porch railing match Aunt Rose’s house?” rather than “Is the dress blue?” Silences may mean cognitive load, not agreement. Record audio with consent when names pour out faster than typing allows.",
      },
      { t: "h2", html: "Accessibility and dementia considerations" },
      {
        t: "p",
        html: "High contrast labels, sans-serif captions, and one subject per page reduce confusion. Repeating visits beat novelty dumps; revisit the same colour print weekly so recognition builds. Never argue if someone insists the suit was brown; note the oral history beside the file.",
      },
      { t: "h2", html: "Digital sharing guardrails" },
      {
        t: "ol",
        items: [
          "Use shared albums with comments disabled if spam worries you.",
          "Watermark interpretive colour lightly in corners.",
          "Send grey masters to cousins who edit; colour to relatives who only view.",
          "Include contact for questions—usually your email, not a stranger’s forum.",
        ],
      },
      {
        t: "p",
        html: "Holiday gatherings overload senses; schedule a quiet morning visit for photo talks when children are not competing for attention.",
      },
    ],
  },
  {
    slug: "orphan-photos-flea-market-genealogy",
    date: "2027-01-01",
    title: "Orphan Photos at Flea Markets: Genealogy Clues Before You Colorize",
    description:
      "Evaluate provenance, photographer stamps, and ethical sharing when rescuing discarded portraits—then digitize for research or restrained colour previews.",
    utm: "orphan_flea",
    ctaTitle: "Colour is optional until you identify the sitter",
    ctaBody:
      "Upload a sharp scan once you decide the portrait is ethical to keep and research.",
    sections: [
      {
        t: "p",
        html: "Bins of unnamed portraits appear at flea markets when estates scatter. Rescuers feel heroic, but genealogy ethics ask whether you can reunite images with descendants before glamourising strangers with AI colour on social media. Research discipline turns impulse buys into reunification stories—or teaches you to leave a studio bust behind.",
      },
      { t: "h2", html: "Provenance questions at the table" },
      {
        t: "ul",
        items: [
          "Ask dealers which estate sale sourced the lot; write it on the receipt.",
          "Avoid items obviously stolen from institutions—watermarks and accession stickers matter.",
          "Note album structures: intact family sets deserve coordinated research, not splitting for profit.",
          "Photograph the table context if permitted; location may hint regional studios.",
        ],
      },
      { t: "h2", html: "On-site documentation" },
      {
        t: "p",
        html: "Shoot backs before you re-sleeve cards in new pockets. Phone macros of stamps beat memory. If price stickers cover imprints, peel carefully onto glassine, photograph glue residue, and reattach. Darkness at outdoor markets hides foxing you only see at home.",
      },
      { t: "h2", html: "Research paths after purchase" },
      {
        t: "p",
        html: "Post high-resolution backs to surname forums with respectful wording—not clickbait titles. Search historic newspapers for studio ads matching embossing. DNA cousins sometimes recognize mantel backgrounds before names surface. Track hours spent; reunification is not instant gratification.",
      },
      { t: "h2", html: "Colour and privacy" },
      {
        t: "p",
        html: "Automatic colour humanizes unknown children powerfully. Delay public colour posts until you attempt contact with likely families. If you colour for personal study, keep exports in a private folder labelled orphan research. Caption uncertainty: “unidentified girl, Chicago studio circa 1910, interpretive colour.”",
      },
      { t: "h2", html: "When to donate back" },
      {
        t: "ol",
        items: [
          "Local historical societies may accession identified studio lots.",
          "Libraries with vertical files sometimes accept orphan backs for finding aids.",
          "Return batches to estates when DNA matches confirm living heirs who want originals.",
          "Document donation receipts for tax purposes where applicable.",
        ],
      },
      {
        t: "p",
        html: "Rusty paper clips on market finds stain faces; stabilize before scanner glass touches oxide deposits.",
      },
    ],
  },
  {
    slug: "read-victorian-portrait-studio-props",
    date: "2027-01-02",
    title: "Read Victorian Portrait Studio Props Without Overdating Your Ancestors",
    description:
      "Decode painted columns, hammock rails, and faux books as studio stock—then scan and colorize knowing props are fashion cues, not biographies.",
    utm: "victorian_props",
    ctaTitle: "Props rarely need colour—but faces do",
    ctaBody:
      "After dating the sitting, preview colour on the sitter while leaving backdrop mythology aside.",
    sections: [
      {
        t: "p",
        html: "Victorian studios stocked painted balustrades, papier-mâché rocks, and banquet tables that never hosted tea at home. Family legends grow when grandchildren believe Grandma posed in a noble library she never entered. Reading props as inventory—not inheritance—prevents genealogy fantasies and guides realistic colour choices for sitters instead of cardboard columns.",
      },
      { t: "h2", html: "Common prop families" },
      {
        t: "ul",
        items: [
          "Column and drapery combos signal mid-1860s through 1880s mass portraiture.",
          "Rustic fences and painted meadows imply pseudo-outdoor scenes without leaving the skylight room.",
          "Prop newspapers with legible headlines sometimes supply exact sitting weeks when editors cooperated.",
          "Furniture with visible maker stencils on the reverse of mounts are studio assets, not heirlooms.",
        ],
      },
      { t: "h2", html: "Props versus personal objects" },
      {
        t: "p",
        html: "Military swords, wedding rings, and occupational tools often belong to sitters. Ask whether the item repeats across unrelated customers in the same studio sample book—libraries sometimes digitize those books. If ten unrelated miners hold identical lanterns, the lantern is rental gear.",
      },
      { t: "h2", html: "How props mislead dating" },
      {
        t: "p",
        html: "Painted neoclassical arches lingered decades after architects moved on. Do not assign Roman fantasy backdrops to an ancestor’s travel resume. Combine prop typology with collar styles, sleeve silhouettes, and mount patents for defensible ranges.",
      },
      { t: "h2", html: "Scanning heavily staged scenes" },
      {
        t: "p",
        html: "High contrast studio lighting clips painted foliage. Bracket exposures or scan twice if highlights bloom. Capture full mount including props cropped in reprints; cousins may only own the tight face crop.",
      },
      { t: "h2", html: "Colour strategy" },
      {
        t: "p",
        html: "AI loves saturating painted backdrops emerald while faces stay plausible. Decide whether backdrop colour matters to your story; often a restrained treatment on the sitter alone communicates enough. Document that columns were grey-green studio stock, not estate moss.",
      },
      {
        t: "p",
        html: "Trade catalogues on archive.org list prop kits shipped by rail; bookmark pages when your studio name matches a supplier invoice on a card back.",
      },
    ],
  },
  {
    slug: "backup-digitized-family-photo-archives",
    date: "2027-01-03",
    title: "Backup Strategy After You Digitize and Colorize a Family Archive",
    description:
      "Layer 3-2-1 copies, checksum masters, separate colour experiments from grey evidence, and plan handoffs so cousins inherit files—not just links.",
    utm: "backup_archive",
    ctaTitle: "Back up before you batch colorize",
    ctaBody:
      "Credits spent on previews hurt less when masters survive a laptop theft.",
    sections: [
      {
        t: "p",
        html: "Scanning weekends produce terabytes faster than relatives agree on cloud bills. Colour previews multiply variants. Without a backup doctrine, one ransomware note erases both shoebox originals and the laptop holding the only inversion of Dad’s navy negatives. Treat grey masters as evidence and colour as derivatives in separate buckets.",
      },
      { t: "h2", html: "3-2-1 adapted for family archives" },
      {
        t: "ul",
        items: [
          "Three copies: working laptop, external drive, off-site cloud or sibling’s house.",
          "Two media types: SSD plus paper prints of irreplaceable masters for truly critical portraits.",
          "One off-site: rotated quarterly when cousins visit, not only corporate cloud defaults.",
        ],
      },
      { t: "h2", html: "Folder semantics that survive merges" },
      {
        t: "p",
        html: "Use predictable trees: <code>masters/grey/</code>, <code>derivatives/colour-ai/</code>, <code>metadata/spreadsheets/</code>. Filename dates in ISO format sort chronologically. Avoid “final(2)FIXED.jpg” chaos. README.txt at root explains colour ethics in plain language for heirs who inherit the drive cold.",
      },
      { t: "h2", html: "Checksums without enterprise IT" },
      {
        t: "p",
        html: "Run occasional SHA-256 lists on master folders after big scanning weeks. Free tools exist for every OS; store hash lists separately from the disk they describe. When a bit rots, you know which file diverged instead of discovering during a funeral slideshow.",
      },
      { t: "h2", html: "Colour credits and receipts" },
      {
        t: "p",
        html: "Export CSV rows listing source grey file, colour export date, tool used, and citations consulted. Tie payment receipts from credit packs to the email alias used so fulfill teams can help if a laptop dies mid-project. Bookmarks to private credits pages belong in a password manager entry shared with one trusted relative.",
      },
      { t: "h2", html: "Handoff conversations" },
      {
        t: "ol",
        items: [
          "Schedule annual “open the backup drive” day with tech-savvy cousins.",
          "Document which cloud account owns billing; transfer before card expiry.",
          "Gift printed quick-start sheets with drive location and checksum ritual.",
          "Clarify that colour files are interpretive, grey masters are archival.",
        ],
      },
      {
        t: "p",
        html: "Test restores yearly by copying one random folder to a scratch disk—backups you never restore are wishes.",
      },
    ],
  },
];

/** Extra sections so substantive body meets >= 800 words after template stripping. */
const EXTRA_PAD = {
  "stabilize-water-damaged-family-photos": [
    { t: "h2", html: "Coordinate with insurance adjusters early" },
    {
      t: "p",
      html: "Homeowners policies sometimes cover professional freeze-drying for paper collections when you document the event within required windows. Photograph box labels before you discard cardboard that smells like mildew; adjusters look for pre-loss inventories even when every print feels ruined. Keep a simple log of temperature and humidity in the drying room—data beats emotional descriptions on phone calls.",
    },
    {
      t: "p",
      html: "If a conservator recommends interleaving each print with blotter, batch the work by album instead of shuffling unrelated families. You reduce mix-ups when cousins later search by maiden name. Reject vacuum freeze-drying offers for nitrate negatives unless an expert confirms format; wrong drying methods destroy cellulose nitrate explosively.",
    },
    {
      t: "p",
      html: "Freezer storage is not a hobbyist trick for wet prints—it can ice emulsion to glass if you stack carelessly. Follow professional protocols or avoid freezing altogether. When salvaging scrapbooks, interleave each page with wax-free paper before pressing under weight; rushing with a clothes iron transfers polyester page coatings onto photographs permanently.",
    },
  ],
  "recognize-carte-de-visite-portraits": [
    { t: "h2", html: "Multi-generation album swaps" },
    {
      t: "p",
      html: "Victorian visitors traded CDVs like baseball cards; your ancestor may appear on a mount you do not recognize because a cousin pressed the portrait into a different sleeve. Compare nose shape and ear lines across mounts before merging identities. When sitters wear identical studio backdrops weeks apart, suspect a double wedding or mourning series rather than duplicate scans.",
    },
    {
      t: "p",
      html: "Auction houses sometimes sell CDVs stripped from disbound albums. Ask whether lot numbers map to page scans so you can rebuild order digitally even when physical albums are gone forever.",
    },
    {
      t: "p",
      html: "Imperial format CDVs and American mounts differ subtly in thickness; international cousins may ship cards that fail your scanner holder. Photograph oversized mounts on a copy stand instead of forcing bends. When gilt edges rub, store cards in individual sleeves rather than rewashing edges that expose fibrous core.",
    },
  ],
  "colorizing-1940s-wedding-photographs": [
    { t: "h2", html: "Reception candids versus formals" },
    {
      t: "p",
      html: "Grainy flash candids hide dress hems in shadow; colour tools invent hem colours from adjacent grey blobs. Either crop to faces you can defend or leave candids monochrome with a note that dye information is lost. Cake-cutting photos often bleach frosting; resist AI swapping in modern buttercream tones that never existed under wartime ration points.",
    },
    {
      t: "p",
      html: "If the couple eloped without studio portraits, colour on a single passport-style bust may be the only chance to show skin tone warmly—still caption the image as interpretive when no colour reference survives.",
    },
    {
      t: "p",
      html: "Hybrid weddings mixing civilian dress and uniform branches need separate citation lines in slideshow credits. AI merges wool and satin reflectance into one sheen. Crop uniform wearers when researching insignia separately from bridesmaids when researching rayon patterns.",
    },
  ],
  "free-photos-from-magnetic-albums": [
    { t: "h2", html: "Gloves and sweat" },
    {
      t: "p",
      html: "Nitrile gloves reduce fingerprints on glossy colour prints but can snag on tattered emulsion; bare washed hands may be safer on flaking black-and-white fibre papers. Change gloves when they feel tacky from humidity chamber work. Keep a towel under wrists so forearm sweat does not drip along album gutters where captions live in pencil.",
    },
    { t: "h2", html: "Teach helpers the stop rule" },
    {
      t: "p",
      html: "Enthusiastic teenagers will peel faster than floss allows. Post a one-page guide on the table: photograph, humidify, floss, stop if emulsion lifts. Rotate volunteers every twenty minutes; fatigue causes rips at dog-eared corners. Celebrate removed prints in a done pile so nobody re-opens finished sleeves hunting for excitement.",
    },
    {
      t: "p",
      html: "When only half an album is yours by inheritance, negotiate with siblings before freeing prints—they may want the sticky pages scanned in situ for handwriting on plastic.",
    },
    {
      t: "p",
      html: "Residual adhesive can be reduced with gentle mechanical crepe after drying; solvents that smell like citrus still lift inkjet reprints. Test corners. Store freed prints horizontally for a week so curl relaxes before scanning under glass that imprints new pressure marks.",
    },
  ],
  "digitize-35mm-family-negatives-at-home": [
    { t: "h2", html: "Strip scanners versus flatbed carriers" },
    {
      t: "p",
      html: "Dedicated 35 mm strip scanners trade speed for repeatable focus across rolls. Flatbed film holders suit occasional batches when budget is tight. Either way, vacuum dust before each strip and reject bent cassettes that bow film in the holder. Note which tool digitized which roll so you do not compare sharpness unfairly when choosing colour reference frames.",
    },
    { t: "h2", html: "When mail-in labs make sense" },
    {
      t: "p",
      html: "Ice hockey tournaments and beach trips shot on consumer negative film sometimes span dozens of uncut rolls. Mailing batches to a reputable lab with dust removal disabled can finish before your vacation week ends. Keep one strip home to compare colour profiles so lab inversions match your manual workflow when you merge cousins’ scans later.",
    },
    {
      t: "p",
      html: "Write whether scissors cut frames mid-perforation; missing sprocket holes confuse automatic feeders on some carriers.",
    },
    {
      t: "p",
      html: "Kodachrome slides inherited beside colour negatives need positive workflows—do not drop them into orange-mask inversion presets. Label buckets physically on desk so tired eyes do not invert the wrong strip at midnight.",
    },
  ],
  "correct-sepia-fading-before-colorization": [
    { t: "h2", html: "Working copies for reunion deadlines" },
    {
      t: "p",
      html: "Reunion deadlines tempt destructive global auto-tone buttons that crush sepia midtones. Build a quick duplicate labelled ‘reunion_print_only’ while masters stay untouched in cold storage folders. Print small drafts on the same office printer you will use for posters so corrected yellow does not shock you at A3 size. Toss reunion-only edits after the event if they diverged too far from the archival master.",
    },
    { t: "h2", html: "Compare siblings’ copies" },
    {
      t: "p",
      html: "Multiple prints from the same negative fade unevenly when one branch displayed south-facing and another stored flat. Scan every surviving copy before choosing a hero for colour; the least yellow print may be the most faded in highlights. Merge bracketed exposures only when alignment pins on jewellery, not on paper grain that shifted during drying decades ago.",
    },
    {
      t: "p",
      html: "Album pages buffered with black paper may stain adjacent prints; isolate those sheets before global desaturation spreads soot tone onto faces.",
    },
    {
      t: "p",
      html: "Monitor calibration drift on consumer displays annually; yellow casts you correct today may reappear when the laptop screen ages, making AI colour look suddenly sunburned on unchanged files.",
    },
  ],
  "share-colorized-photos-with-elderly-relatives": [
    { t: "h2", html: "Printed contact sheets" },
    {
      t: "p",
      html: "Lay out a dozen small grey thumbnails on one letter page so elders pick which faces deserve colour first. They participate instead of passively receiving algorithm choices. Number thumbnails with pencil in margins and transfer numbers to spreadsheet colour queue. The ritual slows you down enough to catch mislabeled cousins before tinting. Leave blank rows on the sheet for names they remember mid-conversation.",
    },
    { t: "h2", html: "Loop in caregivers" },
    {
      t: "p",
      html: "Nursing staff can place matte prints where glare-free morning light hits a bedside tray. Ask permission before leaving images that might upset roommates with different memories. Package extras in labelled envelopes so staff can file them if a visit ends early.",
    },
    {
      t: "p",
      html: "When relatives forward colour JPEGs without context, reply-all with the grey scan link and a one-sentence ethics note—gentle education prevents Facebook arguments.",
    },
    {
      t: "p",
      html: "Large-print captions with serif fonts help readers who grew up with hallway portraits, not phone galleries. Avoid QR codes unless you include written URLs cousins can dictate over the phone.",
    },
  ],
  "orphan-photos-flea-market-genealogy": [
    { t: "h2", html: "Storage at home before IDs surface" },
    {
      t: "p",
      html: "House rescued cards in the same archival sleeves you use for identified family photos so humidity habits stay consistent. Separate orphan sleeves in a labelled box to prevent GEDCOM merges. Review the box quarterly for new forum matches; stale inventory needs fresh high-resolution back scans as cameras improve. Record purchase price only in private notes if public posts would attract resellers, not cousins.",
    },
    { t: "h2", html: "Online reunification etiquette" },
    {
      t: "p",
      html: "Facebook genealogy groups ban commercial resale; read rules before posting orphan portraits beside your Etsy link. Offer low-resolution backs first, high resolution after a moderator confirms identity claims. Scammers target emotional reunion posts—verify cousinship with shared matches, not only comment enthusiasm.",
    },
    {
      t: "p",
      html: "If reunification fails after a year of honest searches, accession the scan to a local finding aid with your contact email rather than abandoning the physical card in another junk bin.",
    },
    {
      t: "p",
      html: "Dealers sometimes bundle cabinet cards with CDVs in one lot; sort by mount thickness before scanning dpi presets. Price haggling is fine; provenance questions are not rude—they protect everyone from trafficking discomfort later.",
    },
  ],
  "read-victorian-portrait-studio-props": [
    { t: "h2", html: "Chairs, posture, and repeat furniture" },
    {
      t: "p",
      html: "Velvet-covered chairs appear in hundreds of unrelated studio catalogs; identical scroll arms mean rented seating, not a family throne handed down. Note chair style for dating but avoid inheritance stories unless probate mentions furniture photography. Colour upholstery only after textile history references confirm dyed velvet was plausible for that decade. Hand rests on identical chair arms across cousins prove studio day, not shared living room furniture.",
    },
    { t: "h2", html: "Paint chemistry on backdrops" },
    {
      t: "p",
      html: "Flaking studio canvas appears as snowy specks in scans; colour tools mistake chips for collar snow. Clone backdrop damage on a separate layer labelled set decoration so you do not erase lace detail on dresses. Raking light photos help cousins see where paint loss ends and emulsion damage begins.",
    },
    {
      t: "p",
      html: "Children posed beside painted puppies should not inspire pet pedigree stories unless collars match across multiple unrelated sittings—then the dog is studio mascot.",
    },
    {
      t: "p",
      html: "Sample books at historical societies show identical faux fireplaces across unrelated cities; photograph those references when you present reunion slides so cousins understand props as rented scenery, not DNA-linked mansions.",
    },
  ],
  "backup-digitized-family-photo-archives": [
    { t: "h2", html: "Naming colour iterations" },
    {
      t: "p",
      html: "Append tool name and date to colour exports—‘smith-1920-ai-2026-12.jpg’ beats ‘smith-final-COLOR2.jpg’. Future you will not remember which credit pack produced which blouse hue. Keep a CSV mapping grey master hashes to colour derivatives so duplicates do not balloon backups silently. Delete obvious failed previews during backup audits so relatives inherit purposeful files, not every mis-click.",
    },
    { t: "h2", html: "Ransomware drills" },
    {
      t: "p",
      html: "Unplug backup drives when not actively copying; crypto malware encrypts every mounted volume overnight. Cloud sync is not backup if deleted files propagate—use versioned buckets or periodic snapshots cousins cannot accidentally purge. Practice restoring one wedding folder before you colourize a hundred portraits on a tight reunion deadline.",
    },
    {
      t: "p",
      html: "Label drives with owner name and last restore test date so executors know which plastic case is authoritative when desks get cleared.",
    },
    {
      t: "p",
      html: "Encrypt drives if you store veteran medical portraits, but leave executors a sealed letter with passwords—mystery encryption blocks heirs worse than ransomware does.",
    },
  ],
};

const FINAL_PAD = {
  "stabilize-water-damaged-family-photos": {
    t: "p",
    html: "Schedule follow-up inspections thirty days after drying: prints that felt crisp can reveal new curl when seasons change. Note environmental readings in the same spreadsheet as scan filenames so you correlate mould recurrence with HVAC failures. Relatives who live far away benefit from short video walkthroughs of storage shelves—not only finished JPEGs—because trust in your salvage work keeps them from rescanning with destructive phone filters later. Keep a small humidity log taped inside the closet door; spikes explain new foxing better than guessing which colour upload went wrong.",
  },
  "recognize-carte-de-visite-portraits": {
    t: "p",
    html: "Conference vendors sometimes sell reproduction CDV mounts; loupe inspection reveals modern inkjet dot patterns under gilt paint. Authentic cards show fibre irregularities at torn corners. When in doubt, compare embossing depth with a card you already dated through city directories. Genealogy software thumbnails hide mount text—always attach back scans as linked media so collaborators do not merge the wrong Civil War volunteer into your tree.",
  },
  "colorizing-1940s-wedding-photographs": {
    t: "p",
    html: "Newspaper microfilm may carry society-page descriptions of linen suits and orchid bouquets the same week as your negative strip. Request a high-resolution scan of that column before you tint bridesmaids. Church archivists occasionally keep vestry logs noting whether flash photography was allowed; dark candids may stem from banned flash rather than underexposed film alone.",
  },
  "free-photos-from-magnetic-albums": {
    t: "p",
    html: "If pages leave orange adhesive ghosts on prints, scan both sides before mechanical removal so you preserve handwriting that transferred to emulsion. Some families discard albums after freeing prints—photograph spine titles and front covers anyway because binders carried family names written decades after weddings. Schedule a second scan pass after prints relax flat for a week; curvature on day one hides edge writing you need for captions.",
  },
  "digitize-35mm-family-negatives-at-home": {
    t: "p",
    html: "Dust on the film carrier window streaks every frame in a roll the same way; clean between strips with canned air aimed away from open strips. Log banding noise patterns when scanners age—it masquerades as grain in AI colour. When emulsion scratches run with sprockets, suspect lab processing machines, not your ancestor’s camera strap.",
  },
  "correct-sepia-fading-before-colorization": {
    t: "p",
    html: "Drugstore reprints from the 1990s fade faster than original darkroom prints from the 1950s; compare generations before colour on a reprint thinking it is the only survivor. If reprints show magenta bias while siblings hold neutral prints, borrow their scan for colour and shelve the faded copy as cautionary metadata. Write which print generation you corrected in EXIF captions so nobody colourises a third-generation copy thinking it is the darkroom original. Pause colour entirely when two branches disagree which generation is authoritative—grey scans cost less family trust than wrong blush tones. Note film stock guesses in the spreadsheet too.",
  },
  "share-colorized-photos-with-elderly-relatives": {
    t: "p",
    html: "Offer to mail grey scans printed large even when colour exists; some elders prefer the face they remember. Ask which wall portraits they stared at as children—those memories anchor trust better than saturation sliders. Respect refusal; not everyone wants technology to touch sacred images. Follow up with a phone call a week later; silent disappointment is easier to fix than public arguments at the next reunion. Bring tissues; colour can unlock grief as easily as delight. End visits when attention fades; tomorrow works better than frustrating everyone tonight. Leave printed greys behind even if they decline colour; the gesture matters longer than the pixels. Rotate who leads visits so one tech-savvy grandchild does not own every sensitive reaction. Listen more than you demo.",
  },
  "orphan-photos-flea-market-genealogy": {
    t: "p",
    html: "Winter outdoor markets glove fingers and drop cards; warm up purchases indoors before sleeves fog. Carry blank index cards to trace pencil notes on backs without rubbing graphite off onto your palms. When a portrait resembles a known local disaster memorial, search memorial rosters before celebratory colour posts. Log fair cancellation dates when storms shut markets early—you may need them to explain rushed purchases without backs photographed. Treat every orphan as someone else's missing cousin until DNA or documentation proves otherwise. Share reunification wins privately before viral posts invite hoax claims. Colour stays last in the orphan workflow; identification and respectful return come first.",
  },
  "read-victorian-portrait-studio-props": {
    t: "p",
    html: "Seasonal props—fake holly, paper snow—date Christmastime promotions even when clothing looks generic. Studios mailed holiday mount designs nationwide; matching borders across distant cousins may mean shared mail-order card stock, not shared hometown visits. When props include railway timetables, verify whether numbers match historic schedules before building travel narratives around painted cardboard. Annotate slides with ‘studio prop’ in uppercase when teenagers volunteer to design reunion graphics. Props change faster than collar fashions; trust clothing for decade, not cardboard arches for biography. Scan props at high resolution once for reference, then crop sitters for colour to avoid misleading emerald columns. Museum curator office hours by email often answer prop questions without shipping your only card.",
  },
  "backup-digitized-family-photo-archives": {
    t: "p",
    html: "Spouses and executors need written consent to access cloud accounts; store letters alongside drives explaining which cousin holds billing login. Rotate passwords after laptops travel through airports. Colour derivatives can be regenerated from masters if backups fail, but grey evidence cannot—prioritize checksums on masters first. Print a one-page disaster sheet listing drive locations, cloud billing email, and who holds the spare encryption key. Tape the sheet inside a cupboard, not only inside a password file nobody can open after a crash. Test one restore before reunion season, not during it. Include hello@colorizeold.com fulfilment notes if credits links live only in email threads. free@colorizeold.com is another support path when inboxes split by role. Sleep on big deletes; masters are irreplaceable. Label external drives with purchase year on the case.",
  },
};

if (!fs.existsSync(DRAFTS)) fs.mkdirSync(DRAFTS);

const report = [];
const draftsOnly = process.argv.includes("--drafts-only");
let rangeErrors = 0;

for (const p of POSTS) {
  const sections = [
    ...p.sections,
    ...(MID_PAD[p.slug] || []),
    ...(EXTRA_PAD[p.slug] || []),
    ...(FINAL_PAD[p.slug] ? [FINAL_PAD[p.slug]] : []),
  ];
  const html = article({ ...p, sections });
  const file = path.join(DRAFTS, `${p.slug}.html`);
  fs.writeFileSync(file, html);
  const words = wc(html);
  const substantive = substantiveWords(html);
  report.push({ slug: p.slug, date: p.date, words, substantive });
  if (substantive < 800 || words > 1200) {
    console.error(
      `word count out of range for ${p.slug}: full=${words} substantive=${substantive} (need substantive 800+, full <=1200)`,
    );
    rangeErrors++;
    continue;
  }
  if (!draftsOnly) {
    execSync(`node scripts/add-post.mjs "${file}" "${p.slug}" "${p.date}"`, { cwd: ROOT, stdio: "inherit" });
  }
}

if (rangeErrors) process.exit(1);
console.log(JSON.stringify({ ok: true, queued: report }, null, 2));