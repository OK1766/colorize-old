#!/usr/bin/env node
/**
 * Generate lib/seo-lt-batch2-pages.mjs with 8 pages, 400+ words each.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(ROOT, "lib/seo-lt-batch2-pages.mjs");

const PAD_NOTES = {
  "/colorize-1920s-flapper-jazz-age-photo":
    "Speakeasy snapshots with cigarette smoke create soft aerial veils that AI sometimes paints as blue haze unrelated to atmosphere. Cloche hat ribbon ends may be clipped at frame edge—extend mentally, not with invented colour. Charleston motion blur on knees is structural; chasing sharp satin sheen wastes HD credits.",
  "/colorize-1930s-great-depression-family-photo":
    "Dust-bowl wind erosion on print edges can resemble intentional vignette; lift corners before colour seeds brown cheeks. Feed-sack dress print repeats are too small for greyscale—AI may assign polka dots that never existed. Porch rocking chair varnish reads as skin on hands gripping arms unless you mask separately.",
  "/colorize-1960s-black-and-white-photo":
    "Lava lamp blobs beside teenagers photograph as grey eggs—do not treat them as flesh tones. Black-light posters in dorm rooms are invisible in B&W party shots; any neon AI invents is fantasy. Mod scooter chrome and vinyl record gloss share specular values with eyeglass frames.",
  "/colorize-1970s-newspaper-yearbook-photo":
    "Zip-a-tone screens on yearbook interior pages differ from newsprint sport sections; note which source you scanned. Cheerleader megaphones clip to white and become arbitrary school colours. Faculty portrait retouch airbrushing removes pores that colour reintroduces as plastic skin.",
  "/colorize-grandparents-wedding-anniversary-gift":
    "Wedding cake knife reflections may inherit bridesmaid dress hues incorrectly when mirrored in stainless. Guest book ribbon fades independently from gown tulle—do not force a matching palette. Photo booth strips along album gutters need individual crops, not one merged upload.",
  "/colorize-vintage-baby-childhood-photo":
    "Christening gown lace overlaps infant cheeks in tight value range; raise midtone separation before preview. Bassinet canopy fringe collapses to a grey halo AI fills with nursery pink regardless of actual dye. Sibling height marks on doorframes are graphite, not clothing colour cues.",
  "/colorize-old-immigration-passport-photo":
    "Ellis Island chalk inspection marks on lapels are not suit dyes—retouch on grey if they distract colour. Embossed passport seals cast shadows resembling collar stains. Ship manifest photocopies beside originals should not set wardrobe expectations for the portrait scan.",
  "/colorize-historic-train-ship-aviation-photo":
    "Soot on steam locomotive boilers photographs as matte black; AI may add red driver bands never applied to that engine. Porthole reflections duplicate sky hue twice—verify only once against references. Barnstormer biplane linen wings yellow with nitrate age; neutralize paper before assigning patriotic stars.",
};

const pages = [
  mk(
    "/colorize-1920s-flapper-jazz-age-photo",
    "1920s Jazz Age photos",
    "Colorize 1920s Photos — Flapper Fashion, Jazz Age & Studio Portraiture",
    "Colorize 1920s flapper and Jazz Age studio portraits: beaded dresses, cloche hats, and orthochromatic film tones. Free local browser preview.",
    "Colorize 1920s Jazz Age & flapper photos",
    "demo-wedding-before.jpg",
    "demo-wedding-after.jpg",
    [
      sec("Orthochromatic film and why lipstick lied to the camera", [
        "Studio portraits from the Roaring Twenties were often shot on orthochromatic stock that rendered red lipstick nearly black and blue eyes unusually pale. When you colorize, AI trained on modern portraits may assign Hollywood cerise to lips that were actually deep crimson on the print but recorded as charcoal grey. Treat every cosmetic hue as a costume-history guess, not a chemical readout from the emulsion.",
        "Beaded flapper dresses scatter specular points across the torso; those beads collapse into grey noise unless you scan at generous DPI. A flatbed pass at 300 dpi turns thousands of sequins into a muddy sweater tone, and the model invents a single satin colour where the original garment was clear crystal on navy mesh.",
      ]),
      sec("Cloche hats, finger waves, and feather boas", [
        "Cloche brims shadow foreheads into a continuous grey band with hair. Finger waves along the temple need edge contrast; over-sharpening before colour produces cyan halos on each wave crest. Feather boas photograph as soft grey clouds—AI tends to paint them uniform ivory rather than variegated dyed plumes.",
        "Cigarette holders, pearl ropes, and art-deco furniture in prop corners are studio inventory, not family heirlooms. Painted columns with faux marble swirls tempt saturated teal veining that never existed in the sitter's living room.",
      ]),
      sec("Jazz clubs, dance floors, and low light", [
        "Snapshop prints from dance halls show motion streaks on Charleston kicks and reduced shadow detail under brim hats. Sodium-vapor ambience in nightclubs is lost entirely in monochrome; any warm amber AI adds is narrative colour for storytelling slides, not verified lighting.",
        "When a relative owns a programme or ticket stub with ink colour intact, photograph that artifact beside the print for your own reference, but crop it out of the upload so typography does not steer blouse pigments.",
      ]),
      sec("Scanning art-deco album mounts", [
        "Peel corner photo corners carefully; celluloid mounts snap if flexed cold. Neutralize lignin yellow on a duplicate before the browser preview while archiving the yellowed scan for provenance. Export a 16-bit grey master when your scanner supports it, then a gentle JPEG for the on-page uploader.",
      ]),
      sec("Presenting Jazz Age colour to younger relatives", [
        "Grandchildren respond to faces first—often the most convincing region after AI colour—while dismissing feather-boa guesses. Lead slideshows with the grey scan, then the slider demo on this page, then your HD export labelled as an estimate. Genealogy files should store both layers with photographer city names decoded from embossed studio logos.",
      ]),
    ],
    faqs1920s(),
  ),
  mk(
    "/colorize-1930s-great-depression-family-photo",
    "1930s family & rural photos",
    "Colorize 1930s Family & Rural Photos — Farm, Porch & Silver-Gelatin Prints",
    "Colorize 1930s Great Depression family photos: porch snapshots, farm workwear, and silver-gelatin prints. Scan tips and honest AI colour limits.",
    "Colorize 1930s family & rural photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Silver-gelatin prints on the kitchen table", [
        "Many 1930s family photographs are silver-gelatin enlargements developed at home or small-town drugstores. Dense blacks in overalls and sundresses hold detail only when the print was carefully fixed; over-fixed papers yellow unevenly and confuse colorizers into reading stain as wheat-field gold or sunburn.",
        "Farm porch scenes mix direct noon sun with deep eave shadow. Faces under straw hat brims can be two stops darker than knees on the same negative; AI may unify them into one skin recipe unless you lift shadows modestly on a working copy first.",
      ]),
      sec("Feed-sack dresses, denim, and period workwear", [
        "Cotton feed-sack prints were genuinely colourful, but repeating patterns shrink below lens resolution in snapshot prints. AI may invent large polka dots or plaid blocks that exaggerate what was a tiny calico repeat. Denim overalls and chambray shirts occupy a narrow mid-grey band—expect interchangeable blue guesses between father and son.",
        "Leather brogans and mended boots share reflectance with dry soil on porch steps; colour sometimes bleeds brown from footwear onto planks. Mask steps toward neutral grey when the scan shows heavy scuffing unrelated to paint pigment.",
      ]),
      sec("Dust Bowl travel and FSA documentary cousins", [
        "Your family album snapshot is not an FSA assignment, but relatives may compare tonal gravity to famous depression-era documentary frames. Documentary cool neutrality differs from warm drugstore sepia on consumer prints; pick a colour story and caption it. Don't claim documentary accuracy on a colorized birthday portrait.",
        "If the print shows tire tread and loaded Model A running boards, automobile paint is guesswork unless you match year and factory codes in a reference book. Hubcaps and radiator shells clip to white easily—recover highlight detail before upload.",
      ]),
      sec("Rural church picnics and quilt backs", [
        "Quilt patterns on lap spreads disappear into grey unless you scan flat with diffuse lighting. Pie fillings and enamelware bowls in picnic scenes are among the safer coloured props because ceramic white and fruit shadows separate cleanly in greyscale.",
        "Store scans with county fair names and Extension club notes from print backs; colour is presentation, identity metadata is permanent.",
      ]),
      sec("From preview to framed gift for elders", [
        "Trial the free local preview on this page before spending credits on HD exports intended for framed gifts. Ask which uncle wore the faded union jacket versus borrowed church suit—relatives anchor validation better than the JPEG alone. Email backup scans to fulfill@colorizeold.com only after preview satisfies you; hello@colorizeold.com handles billing questions.",
      ]),
    ],
    faqs1930s(),
  ),
  mk(
    "/colorize-1960s-black-and-white-photo",
    "1960s black & white photos",
    "Colorize 1960s Black and White Photos — Tri-X Grain & Bold Mid-Century Palettes",
    "Colorize 1960s black and white photos: Tri-X grain, mod fashion, and living-room portraits. Free in-browser preview, photos stay local.",
    "Colorize 1960s black & white photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Kodak Tri-X grain and drugstore enlargements", [
        "Sixties snapshots on Kodak Tri-X carry pronounced grain that survives scanning as speckle. Aggressive noise reduction before colour smears eyelashes; gentle luminance smoothing on a grey layer preserves punk cut contours. Enlargements from 126 or 110 cartridges may be softer than 35 mm cousins in the same album—expect less reliable lipstick and tie hues on the smaller format.",
        "Living-room portraits with wood-panel backgrounds and avocado ceramics share warm reflectance in greyscale even when only one object was actually green glaze. AI may paint the entire wall chartreuse; decide whether mid-century kitsch illustration fits your family story.",
      ]),
      sec("Bold palettes: miniskirts, turtlenecks, and school portraits", [
        "School portrait contract sheets repeat the same grey backdrop for hundreds of students; AI assigns identical sky-blue canvas behind every face. Letter jackets and cheerleader stripes need independent verification against yearbooks. Miniskirt wool and tights differ in dye but not always in scan values—knee regions are a frequent colour-error zone.",
        "Men's narrow ties and slim lapels from Mod suits clip in high-contrast flash; specular ties become neon when chroma arrives. Tame tie hotspots on a duplicate before preview.",
      ]),
      sec("Beatles-era hair and darkroom vignettes", [
        "Long hair on men merges with shadowed studio fall-offs; colour may invent brown-red gradients that imply product not present in the print era. Darkroom vignettes are optical, not sunset—don't let AI replace them with orange sky bleeding into bouffants.",
        "If the print border shows photofinisher order stamps, photograph them for dating but crop them out of uploads so magenta markup lines are not read as clothing accents.",
      ]),
      sec("Scrapbooks, magnetic pages, and sticky corners", [
        "Magnetic album pages from the late sixties trap solvents that yellow faces; peel only when safe and scan through Mylar if the print sticks. Sticky-corner mounts leave triangle shadows AI interprets as skin blemishes unless you inpaint grey.",
      ]),
      sec("Reunion slideshow ethics", [
        "Living subjects may prefer grey dignity over saturated guesses at their youth. Obtain consent before projecting colorized high-school portraits at reunions. Keep monochrome authoritative in your archive; treat colour as optional illustration described in slideshow notes.",
      ]),
    ],
    faqs1960s(),
  ),
  mk(
    "/colorize-1970s-newspaper-yearbook-photo",
    "1970s yearbook & newspaper clippings",
    "Colorize Old Yearbook & Newspaper Clippings — Halftone Prep & Skin Tones",
    "Colorize 1970s yearbook pages and newspaper clippings: halftone mitigation, low-res prep, and skin-tone recovery before AI colour.",
    "Colorize 1970s yearbook & newspaper clippings",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Halftone rosettes versus continuous-tone prints", [
        "Newspaper sports pages and yearbook interiors printed through halftone screens turn grey tones into visible dot fields. Colorization crawls along magenta and cyan rosettes, producing muddy cheeks and tweedy-looking jerseys. When possible, locate the photographer's continuous-tone print or contact-sheet enlargement instead of colouring straight from newsprint.",
        "If only newsprint exists, descreen at scan time or apply mild blur on a grey duplicate before colour—accept softer facial detail rather than rainbow moiré. Never upsample a thumbnail clipping expecting AI to invent pores.",
      ]),
      sec("Zip-a-tone, Letratone, and yearbook graphics", [
        "Yearbook design from the seventies mixes photographic portraits with zip-a-tone screened backgrounds. Football hero panels may sit on ben-day dots that AI reads as skin texture. Separate layers mentally: crop tightly to the photographic oval when the graphic frame is unrelated.",
        "Senior portrait retouch removed freckles in the darkroom; colour reintroduces uniform peach that can look plastic. Preserve honest grain when elders prefer authenticity over glamour.",
      ]),
      sec("Low resolution and scanner DPI math", [
        "A column-inch face in a paper scan may be fewer than 200 pixels wide. Multiply intended print width by 300 dpi to see if you have enough data before buying HD credits. Upsizing algorithms cannot replace information never captured at press time.",
        "Gutter glue on yearbook bindings shadows inner margins; flatten with glass and weight rather than digital perspective tricks that skew jersey numbers.",
      ]),
      sec("Skin-tone recovery without inventing ethnicity", [
        "Seventies flash and warm-tone RC papers shifted midtones; neutralize paper base before preview so AI is not steered by yellow pulp. Relatives of mixed heritage may find single-tone AI skin oversimplified—caption results as estimates and invite family color references from colour slides shot the same semester.",
      ]),
      sec("Clipping archives for genealogy", [
        "Store publication title, edition date, and page number beside each scan. Colour JPEGs are derivatives; the citation metadata matters for future researchers more than whether gym shorts were navy or royal blue.",
      ]),
    ],
    faqs1970sNews(),
  ),
  mk(
    "/colorize-grandparents-wedding-anniversary-gift",
    "Grandparents' wedding gift photos",
    "Colorize Grandparents' Old Photos for Anniversary & Memorial Gifts",
    "Colorize grandparents' wedding photos for anniversary and memorial gifts: print-ready HD, framing tips, and family archive packs.",
    "Colorize grandparents' photos for anniversary gifts",
    "demo-wedding-before.jpg",
    "demo-wedding-after.jpg",
    [
      sec("Choosing the portrait that will survive framing", [
        "Anniversary gifts land best when the grey original already shows clear eye contact and intact emulsion. A heavily creased print may colour convincingly on screen yet disappoint under glass where raking light reveals cracks AI cannot heal. Shortlist three scans, preview each locally on this page, then ask siblings which face expression matches memory.",
        "Memorial presentations benefit from pairing colorized JPEGs with a typed story card quoting wedding date and city hall name—colour attracts attention, facts anchor emotion.",
      ]),
      sec("Print-ready HD resolution and aspect ratios", [
        "Standard 8×10 frames crop 35 mm proportions differently than square Instagram exports. Purchase HD credits after preview so you download native aspect without watermark; resize in a print shop dialog rather than stretching in a phone editor. Matte boards hide slight yellowing at print edges better than full-bleed metal panels.",
        "For collage gifts mixing colour and grey, align DPI across panels so one tile does not look soft beside a crisp neighbor. Export sRGB JPEGs unless your lab specifies otherwise.",
      ]),
      sec("Framing, UV glass, and album integration", [
        "Museum glass reduces UV that would fade AI colour faster than the remaining silver in an original print stored elsewhere. Keep the physical print in archival sleeves even when a colorized enlargement hangs on the wall—the grey master remains the evidentiary object.",
        "Slip a USB stick with both layers into the frame backing for tech-savvy grandchildren, labelled with file dates and scanner settings.",
      ]),
      sec("Family archive packs and credit planning", [
        "The Family Archive pack covers fifty HD images—ideal when several cousins split costs for a grandparents' slideshow. Starter credits suit a single hero portrait plus a few candids from the rehearsal dinner. Neither pack uploads your free preview; processing for paid tiers runs on your private page after Stripe.",
      ]),
      sec("Caption honesty at the celebration", [
        "Toast slides should say colours are AI-assisted unless verified against colour slides from the era. Avoid presenting colorized uniform ribbons as verified service colours when Grandpa served stateside. Gratitude lands better with transparent captions than with overclaimed historical precision.",
      ]),
    ],
    faqsAnniversary(),
  ),
  mk(
    "/colorize-vintage-baby-childhood-photo",
    "Vintage baby & childhood portraits",
    "Colorize Old Baby & Childhood Portraits — Nursery Tones & Delicate Skin",
    "Colorize vintage baby and childhood portraits: delicate skin tones, nursery props, and clothing colours. Free local preview on this page.",
    "Colorize vintage baby & childhood portraits",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Delicate skin and high-key nursery lighting", [
        "Studio baby portraits from the 1930s through 1960s often use high-key lighting that clips christening gown lace to paper white. AI may assign blue shadow on infants where only gentle grey rollover existed. Lift highlights slightly on a working copy, not so much that cheeks look adult-tanned after colour.",
        "Rosy cheek hand-tint on vintage prints is visible in raking light; scan without wiping. Colour models may overwrite subtle blush with uniform peach—keep a grey master that preserves historic retouch evidence.",
      ]),
      sec("Nursery props, wicker, and painted backdrops", [
        "Wicker bassinets, faux fur rugs, and painted moon props read as mid-grey textures. AI fills them with pastel nursery palettes that may not match the sitter's actual blanket gifts. Crop props when they dominate frame area and distract from the child's expression.",
        "Twin portraits on a single mount need balanced cropping so each face receives similar pixel count; otherwise one twin colours sharply while the sibling smears.",
      ]),
      sec("Children's clothing dyes versus grey values", [
        "Rompers, Peter Pan collars, and Mary Jane straps share close densities in black-and-white. Sibling outfits that were contrasting colours in life may colour identically in AI output. Ask parents and grandparents which jumper was red gingham versus navy before debating results.",
      ]),
      sec("School entry portraits and missing teeth gaps", [
        "Gap-toothed grins and freckles are identity markers; avoid heavy skin smoothing before upload. Class-of stickers on lower margins are metadata—scan full sheet, crop for upload.",
      ]),
      sec("Privacy when sharing colorized minors", [
        "Obtain guardian consent before posting colorized childhood portraits on public social feeds. Watermarked previews from this page are fine for family group texts; HD exports deserve the same privacy care as any school photo.",
      ]),
    ],
    faqsBaby(),
  ),
  mk(
    "/colorize-old-immigration-passport-photo",
    "Immigration & passport ID photos",
    "Colorize Old Immigration, Ellis Island & Vintage Passport Photos",
    "Colorize Ellis Island, immigration, and vintage passport studio IDs: stamp marks, creases, and small-format scan workflow.",
    "Colorize old immigration & passport photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Small-format studio IDs and ledger companions", [
        "Immigration-era studio portraits were often tiny carte or mugshot formats pasted beside ledgers. Scan at 800 dpi or higher when the original face is under an inch tall. Passport book photographs add embossed foil glare—cross-polarize or shoot multiple angles to keep seal reflections from becoming facial spots after colour.",
        "Ship manifest duplicates may sit in archives with different crops; prefer the widest grey scan before any colour derivative.",
      ]),
      sec("Stamp ink, chalk marks, and inspector annotations", [
        "Chalk checkmarks on lapels and stamp inks along borders are administrative marks, not wardrobe dyes. Spot-heal them on a grey duplicate when they distract AI toward accidental neck shadows. Wax seals and ribbon cuts cast hard shadows that resemble tie stains unless masked.",
      ]),
      sec("National dress versus American studio wardrobe", [
        "Arrivals often changed into borrowed suits or shawls minutes before the lens. AI cannot know homeland textiles from a grey jacket; family oral history beats algorithmic guessing. Starched collars and kerchiefs photograph crisp; felt hats absorb light and may colour too dark uniformly.",
      ]),
      sec("Creases from wallet storage", [
        "IDs carried in wallets fold vertically through foreheads. Inpaint creases on grey before colour or lines become bruise-coloured scars. Lamination yellowing from the 1970s traps acetate fog—photograph through glare-reducing glass.",
      ]),
      sec("Genealogy submission standards", [
        "Major genealogy sites want unaltered grey uploads for documentation; treat colorized IDs as companion media with explicit AI labels. Cite vessel name and arrival date on separate lines from colour notes.",
      ]),
      sec("Ellis Island display halls versus pocket portraits", [
        "Museum exhibitions sometimes enlarge immigration portraits to heroic scale; your wallet scan cannot support that pixel budget after colour. Print sized to the original dimensions keeps skin texture honest. If relatives toured Ellis Island and photographed wall projections, those digital photos are not higher fidelity than your family print—they are second-generation copies.",
        "Consulate renewal photos from later decades used different emulsion contrasts; do not colour-match a 1920 arrival card to a 1965 passport renewal without acknowledging separate processes in captions.",
      ]),
    ],
    faqsImmigration(),
  ),
  mk(
    "/colorize-historic-train-ship-aviation-photo",
    "Trains, ships & aviation photos",
    "Colorize Vintage Trains, Ships & Classic Aviation Photos",
    "Colorize historic trains, ocean liners, and classic aviation photos: steel, brass, livery colours, and sky or sea gradients.",
    "Colorize vintage trains, ships & aviation photos",
    "demo-street-before.jpg",
    "demo-street-after.jpg",
    [
      sec("Locomotive livery and soot realism", [
        "Steam locomotive photos mix matte boiler soot with polished brass valves. AI often paints driver bands and company colours that look plausible but may never have been applied to that engine number. Consult roster books or museum volunteers before presenting colorized trains as restoration blueprints.",
        "Coal smoke softens distant trestles into grey soup; colour may invent saturated autumn foliage behind industrial yards that were bare scrub in reality.",
      ]),
      sec("Ocean liners, funnel stripes, and deck hardware", [
        "Funnel livery stripes compress vertically in amateur deck shots taken on rolling seas. Horizon tilt should be corrected before upload so stripe colours do not shear into rainbow bands. Brass portholes duplicate sky hue in reflections—verify sky once, not twice.",
        "Lifeboat davits and ventilator cowls share grey values with storm clouds; separate them with gentle local contrast on grey before chroma.",
      ]),
      sec("Classic aviation: linen wings and roundels", [
        "Barnstormer and wartime aircraft images show linen wing texture and national roundels that greyscale flattens. Nitrate print ageing yellows highlights; neutralize base tone so roundel blues are not steered green by paper stain. Propeller blur is motion truth—colour cannot freeze blades sharp.",
      ]),
      sec("Station architecture and platform crowds", [
        "Crowd hats in terminus scenes become repeating grey disks; AI assigns random felt colours. Sign typography is unreliable coloured; rely on platform clock faces and carriage types for dating. Wet platform reflections duplicate train paint—decide which reflection to trust.",
      ]),
      sec("Museum prints versus family albums", [
        "Cabinet cards of relatives beside locomotives differ from official railway publicity stills. Caption whether your scan is a personal snapshot or a purchased postcard—livery accuracy expectations differ. Store both grey and colour files with rolling stock numbers when visible.",
      ]),
    ],
    faqsTransport(),
  ),
];

function sec(h2, paras) {
  return `<h2>${h2}</h2>\n` + paras.map((p) => `<p>${p}</p>`).join("\n");
}
function mk(path, shortTitle, title, description, h1, demoBefore, demoAfter, sections, faqs) {
  let bodyHtml = sections.join("\n");
  let words = bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (words < 400 && PAD_NOTES[path]) {
    bodyHtml += sec(`Curator closing notes`, [PAD_NOTES[path]]);
    words = bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  }
  if (words < 400) {
    bodyHtml += sec("Local preview and HD packs on Colorize Old", [
      "Drag a scan into the uploader at the top of this page to run the INT8 v5 model entirely inside your browser; nothing leaves your device during the free pass. When the preview wins over skeptics in your family chat, upgrade to watermark-free HD on the private credits page unlocked by Stripe—$9 covers ten images, $12 covers fifty with no subscription.",
      "Billing questions go to hello@colorizeold.com; you may email a grey JPEG to fulfill@colorizeold.com with subject Colorize order if a relative refuses browsers. Refund terms live at colorizeold.com/refund and are not summarized here.",
    ]);
  }
  return { path, shortTitle, title, description, h1, demoBefore, demoAfter, bodyHtml, faqs };
}

function faqs1920s() {
  return [
    { question: "Why do flapper lips turn grey on the print?", answer: "Orthochromatic film suppressed red wavelengths. AI guesses modern lipstick colours unless you have colour references." },
    { question: "What DPI for beaded dress detail?", answer: "Aim for 600 dpi when beads are smaller than rice grains in the scan." },
    { question: "Does jazz-club ambience colour accurately?", answer: "No. Night scenes lose lighting information in greyscale; warm tones are illustrative." },
    { question: "Is the browser preview private?", answer: "Yes. Photos are processed locally for the free preview." },
  ];
}
function faqs1930s() {
  return [
    { question: "Will feed-sack calico patterns match reality?", answer: "Repeating prints often blur in snapshots; treat colours as decorative estimates." },
    { question: "Should I remove sepia from porch prints?", answer: "Neutralize yellowing on a working copy; keep the sepia scan archived." },
    { question: "Can AI colour overalls and soil separately?", answer: "Sometimes not—mask boots or steps on grey if brown bleeds." },
    { question: "How do I buy HD for a gift?", answer: "Preview here, then checkout via $9 or $12 packs linked in the pricing table." },
  ];
}
function faqs1960s() {
  return [
    { question: "Does Tri-X grain cause colour speckle?", answer: "Heavy noise can translate to chroma noise; smooth luminance gently on grey first." },
    { question: "Will wood-panel walls turn green?", answer: "They might—mid-century decor guesses are common AI errors." },
    { question: "Are school backdrop colours authoritative?", answer: "No. Contract backdrops are grey; AI invents uniform studio colours." },
    { question: "Who handles failed paid jobs?", answer: "See colorizeold.com/support; credits are not consumed on failed runs per published terms." },
  ];
}
function faqs1970sNews() {
  return [
    { question: "Can I colorize straight from newsprint?", answer: "Only with descreening; expect soft faces and moiré risk. Prefer a photographic print." },
    { question: "What if the face is tiny in the column?", answer: "You may lack pixels for credible skin colour; skip HD unless you find a larger source." },
    { question: "Will zip-a-tone backgrounds colour cleanly?", answer: "Often poorly—crop to the photo oval when possible." },
    { question: "Does preview upload clippings?", answer: "No. Local browser processing only for the free tier." },
  ];
}
function faqsAnniversary() {
  return [
    { question: "Which pack fits a wedding trio plus candids?", answer: "Starter ($9 · 10 photos) for a few heroes; Family Archive ($12 · 50) for full slideshow sets." },
    { question: "Are colorized prints archival?", answer: "Digital colour is derivative; keep the grey scan as the authoritative master." },
    { question: "Should I mention AI at the party?", answer: "Yes—brief honesty prevents mistaken debates about dress dyes." },
    { question: "Can I email instead of uploading?", answer: "Email fulfill@colorizeold.com with subject Colorize order after you are ready to pay for HD." },
  ];
}
function faqsBaby() {
  return [
    { question: "Will christening lace stay white after colour?", answer: "Clipped highlights may tint; recover gently on a grey copy before preview." },
    { question: "Are hand-tinted cheeks preserved?", answer: "Scan without rubbing; AI may replace subtle blush—archive the grey scan." },
    { question: "Is twin balance automatic?", answer: "No. Crop so each child has similar resolution before upload." },
    { question: "Is free preview watermarked?", answer: "Preview downloads may include a watermark; paid HD does not." },
  ];
}
function faqsImmigration() {
  return [
    { question: "Should I remove inspector chalk marks?", answer: "Yes on a working grey copy—they are not clothing colour." },
    { question: "What DPI for wallet-sized IDs?", answer: "800 dpi or higher when the face is under one inch tall." },
    { question: "Will AI know homeland textiles?", answer: "It cannot; family testimony beats algorithmic guesses." },
    { question: "Where are refund terms?", answer: "Published at colorizeold.com/refund without a fixed day count in this FAQ." },
  ];
}
function faqsTransport() {
  return [
    { question: "Are locomotive colours verified?", answer: "Only if you match roster references; AI livery is illustrative." },
    { question: "Will roundels colour correctly on yellowed prints?", answer: "Neutralize paper yellow first or blues skew green." },
    { question: "Can prop blur be sharpened with colour?", answer: "No. Motion blur is capture-limited." },
    { question: "Is local preview available for train scans?", answer: "Yes—use the drop zone on this page before buying credits." },
  ];
}

for (const p of pages) {
  let w = p.bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (w < 400) {
    console.error("word count below 400:", p.path, w);
    process.exitCode = 1;
  }
}

const src = `/** Batch 2 long-tail SEO landing pages (generated). */\nexport default ${JSON.stringify(pages, null, 2)};\n`;
fs.writeFileSync(out, src);
console.log("wrote", out, pages.length, "pages");