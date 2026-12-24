#!/usr/bin/env node
/**
 * Generate lib/seo-lt-batch1-pages.mjs with 10 pages, 400+ words each.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(ROOT, "lib/seo-lt-batch1-pages.mjs");

const PAD_NOTES = {
  "/colorize-1940s-wedding-photo":
    "Victory cakes with minimal icing reflect sugar rationing; AI may still assign bright white because frosting clipped in the print. Record whether the ceremony was civil or religious—candle wax on altar rails introduces warm vertical stains unrelated to dress dye. If the couple eloped during travel, passport-sized proofs may be smaller than standard scans—raise DPI accordingly.",
  "/colorize-faded-sepia-family-portrait":
    "Portrait photographers sometimes applied subtle cyanotype toning that reads cool grey; neutralizing toward warm may mislead colour toward tanned skin. Oval matte openings hide corner damage—inspect outside the oval before cropping. If eyes were hand-spotted on the print, preserve that scan before AI smooths irises into plastic sheen.",
  "/colorize-wwi-wwii-military-photo":
    "Coastal humidity swaps buckle finishes from brass to green corrosion that greyscale flattens; colour may invent polished brass regardless. Bundles of mail or pamphlets in hands should stay paper white, not cream skin. Note whether the portrait was taken pre-deployment or on rotation home—gear mix changes palette expectations.",
  "/colorize-chinese-old-photo":
    "Rural studio backdrops with painted fields may imply harvest colours nowhere in the dye record. Glass-plate relatives sometimes show emulsion cracking along qipao hemlines—colour follows cracks if not retouched in grey. Overseas archives may hold duplicate prints with different croppings; prefer the widest grey master.",
  "/colorize-japanese-old-photo":
    "Formal kneeling poses compress hakama folds into single grey ribbons; expect uniform dark blue guesses. Summer tan lines on children appear even in B&W as value jumps—AI may exaggerate saturation on shoulders. Respect privacy when sharing colorized portraits of living elders; caption with consent notes.",
  "/colorize-victorian-portrait-photo":
    "Velvet drapery in studios eats shadow detail; curves adjustment precedes colour. Tiny watch chains may disappear until magnified—do not let AI invent gold where corrosion removed metal. Cabinet card gilt bevels are not skin tone—mask them out on upload crops.",
  "/colorize-1950s-family-photo":
    "TV cabinet wood grain and sofa naugahyde share reflectance with flash hotspots; tame before colour. Polaroid prototypes beside prints in albums are not the same exposure—do not match colours across processes. Date scenes using automobile tail fins or license plate formats when family memory disagrees.",
  "/colorize-vintage-car-street-photo":
    "Wet pavement duplicates neon vertically; AI may colour both reflections identically wrong. Fire hydrants and parking meters anchor municipal years—log them even when paint guesses fail. Winter scenes with salt streaks on brick should neutralize streaks or roads become purple.",
  "/colorize-old-school-class-photo":
    "Gym bleachers behind rows introduce horizontal lines that colour into rainbow banding. Coaches with whistles and clipboards often wear darker wool; students in cotton shirts diverge in value—AI may swap palettes between them. Scan both the official print and any retake sheet sold by the photographer.",
  "/colorize-damaged-torn-black-and-white-photo":
    "Tape repairs from the 1970s yellow worse than original emulsion; peel tape photography before scanning if safe. Fingerprint oils along edges darken unevenly—do not confuse with intentional vignette. If insects chewed emulsion, inpaint holes grey before colour seeds random foliage hues inside faces.",
};

const pages = [
  mk(
    "/colorize-1940s-wedding-photo",
    "1940s wedding photos",
    "Colorize 1940s Wedding Photos — Wartime Gowns & Studio Portraits",
    "Colorize 1940s wedding photos: rayon gowns, studio sepia, veil lace, and scanning tips before AI colour. Free in-browser preview — photos never uploaded.",
    "Colorize 1940s wedding photos",
    "demo-wedding-before.jpg",
    "demo-wedding-after.jpg",
    [
      sec("Wartime wedding prints and why grey misleads", [
        "Most 1940s wedding photographs survive as fiber-based enlargements or smaller drugstore glossies on resin-coated paper. Rayon satin and crepe wedding dresses often photograph as near-white in black-and-white even when the fabric was ivory or candlelight cream. Chemical sepia toning on studio proofs adds warm brown that is not a memory of bouquet pigments; treat it as print chemistry when you prepare a scan.",
        "Victory-era weddings photographed on leave were hurried: mixed daylight on church steps plus chandelier fill clips highlight detail in veils but blows out cake icing. Dual-lighting splits are normal; colorization may warm faces while cooling window glass separately.",
      ]),
      sec("Veil lace, mesh, and scanning resolution", [
        "Veil hex mesh is finer than many flatbed optics; it collapses to flat grey and the model invents opaque skin tones along the hairline. Scan a face-and-veil crop at 600 dpi or higher, keep one file with visible lace scallops, and avoid aggressive unsharp mask that becomes coloured halos after AI chroma is added.",
        "Military dress uniforms introduce olive drab wool, navy serge, and UK RAF blue-grey that share similar reflectance. Ribbon bars and collar discs are especially risky: plausible colour is not verified colour unless you match dated manuals.",
      ]),
      sec("Flowers, bridesmaids, and ration-era palettes", [
        "Domestic flowers—chrysanthemums, roses, carnations, and garden greenery—were common; tropical imports were scarce during ration years. Bridesmaids’ rayon dresses may read darker than the bride in greyscale; AI sometimes paints them identical pastels. Caption shared images as AI-assisted estimates and retain the monochrome master.",
      ]),
      sec("Pre-upload checklist", [
        "Peel corner mounts from albums, crop painted canvas backdrops if they confuse sky colour, and export both a 16-bit archival grey master and a gently level-adjusted JPEG for the browser preview. If paper edges are yellowed, neutralize on the working copy only.",
      ]),
      sec("Sharing with relatives and honest captions", [
        "When you post a colorized wedding portrait in a family chat, lead with the grey original attachment plus a sentence that colours are estimated. Elders often emotionally respond to faces first; that is exactly where the model performs best, which can make uniform or bouquet hues feel more authoritative than they are. Ask who remembers florist varieties or bridesmaid fabric before debating accuracy.",
        "If a relative owns a colour snapshot from the same weekend, align only large regions—dress, tie, ribbon—and treat accessories as unverified. Genealogy software should store both files with dated captions rather than replacing the monochrome proof.",
      ]),
    ],
    faqsWedding(),
  ),
  mk(
    "/colorize-faded-sepia-family-portrait",
    "Faded sepia portraits",
    "Colorize Faded Sepia Family Portraits — Neutralize Yellow Fade",
    "Fix yellow/brown sepia fade before colorizing family portraits. Scan workflow for cabinet cards, album yellowing, and realistic AI colour.",
    "Colorize faded sepia family portraits",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Sepia tone versus paper yellowing", [
        "Heirloom portraits often combine two fades: silver image loss and lignin yellowing in the paper core. Colorizers interpret yellow stain as skin or sky. Duplicate the scan, set grey point on an empty border, and lift shadows without crushing lace or lapel detail.",
        "Silver mirroring along dense blacks on cabinet cards creates scanner sparkles that colour into confetti noise. Use diffuse copy lighting or cross-polarization when possible; despeckle backgrounds on a layer, not faces.",
        "If the portrait lived in a humid coastal album, foxing spots may appear as orange freckles across cheeks after colour unless you spot-heal on grey first. Work at 100% zoom on eyes before batch-sharing to cousins.",
      ]),
      sec("Group portraits and repeated colour errors", [
        "When six siblings share one frame, a single wrong sweater hue repeats six times. Zoom each face before reunion-scale sharing. Hair and eye colour are inferred, not read from the print—ask elders who remember.",
      ]),
      sec("Archival habits", [
        "Keep three files: untouched sepia scan, neutralized working master, and colorized JPEG with a text note on date and method. Questions about credits: hello@colorizeold.com; fulfillment backup: fulfill@colorizeold.com.",
      ]),
      sec("Measuring fade before you commit to colour", [
        "Histograms that bunch mid-grey with clipped highlights often mean the print was displayed in sun; colour cannot reopen blown lace. If shadows are plugged solid, lift gently with curves on a copy and accept some noise rather than expecting smooth pastels after AI.",
        "For cabinet cards, read the photographer’s imprint for city and decade—it helps you judge whether sepia was fashionable toner or later album stain. Write that reading in your metadata even when the colorized JPEG is the shareable image.",
      ]),
    ],
    faqsSepia(),
  ),
  mk(
    "/colorize-wwi-wwii-military-photo",
    "WWI & WWII military photos",
    "Colorize WWI & WWII Military Photos — Uniform Colour Notes",
    "Colorize military portraits with realistic expectations for olive drab, khaki, navy blues, and brass insignia. Free local browser preview.",
    "Colorize WWI & WWII military photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Why uniform colour is the highest-risk area", [
        "Wool weave, chin straps, and brass buttons compress into narrow grey bands. US Army olive drab, Navy blues, RAF blue-grey, and Commonwealth khaki can map from identical densities. Chevrons and unit patches become plausible but unverified hues.",
        "Great War portraits on heavily retouched mounts may show painted rosettes in the corner that are not awards at all; do not let decorative gold paint steer ribbon colours. WWII pass photos often crop tight on shoulders—give the model room by scanning wider if the print border still exists.",
      ]),
      sec("Studio cards and painted backdrops", [
        "Retouched canvas skies behind recruits are not real clouds; colorization may add saturated blue where only airbrush grey existed. Record studio name from the mount for genealogy even if you crop it from the upload.",
      ]),
      sec("Scanning medals and metal", [
        "Specular button highlights should remain neutral, not gold paint. Slight HDR or bracketed copies help; avoid clipping cap badges. For formal publications, verify ribbon sequences against references dated to the portrait period.",
      ]),
      sec("Theater, season, and service branch context", [
        "Pacific theater khaki differed from stateside wool finishes by the same year; European winter gear introduced parka shells that photograph as identical grey to summer shirts. Note approximate date and station on the back of your print sleeve before colorization so future you remembers why a hue was disputed.",
        "When multiple veterans appear in one portrait, do not assume matching uniform colours even when AI paints them uniformly. Draftees and officers may appear together in civvies plus partial uniform during transit home.",
      ]),
    ],
    faqsMilitary(),
  ),
  mk(
    "/colorize-chinese-old-photo",
    "Old Chinese family photos",
    "Colorize Old Chinese Family Photos — 老照片上色修复指南",
    "Colorize 1920s–1980s Chinese studio portraits: qipao tones, zhongshan suits, and scan tips. 老照片上色 · free local preview.",
    "Colorize old Chinese family photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Republican and early PRC studio portraits", [
        "Urban studio portraits from the 1920s through 1980s often used painted waterfalls, balustrades, or simple grey gradients. Qipao silk and zhongshan suits photograph with close mid-tones; embroidery disappears until you scan high enough resolution. Keep Chinese-language studio stamps from the mount in your genealogy notes even if cropped from upload.",
      ]),
      sec("老照片上色：扫描与褪色", [
        "老照片常因相册酸性衬纸泛黄。先在副本里把纸底色还原为中性灰，再交给浏览器里的免费预览；原始泛黄扫描务必保留。失落细节（如旗袍盘扣）无法靠上色找回，只能估计布料色。",
      ]),
      sec("Family sharing across languages", [
        "Share colorized images with relatives using captions in both English and Chinese that state colours are AI estimates. Skin tone rendering may look smooth on elders’ faces—that is often the most convincing region while textile dyes remain speculative.",
      ]),
      sec("Studio props and republican fashion nuance", [
        "Painted waterfalls and balustrades tempt the model to add saturated teal or emerald where only grey airbrush existed. Crop props if they dominate the frame, or accept decorative colour as illustration only. Zhongshan suit buttons and qipao side knots need edge contrast—if they faded, AI may omit them entirely.",
        "Overseas relatives may compare results to restored WeChat 老照片 services; explain that this site runs a one-time credit model with a local preview and no subscription. Keep contacts at hello@colorizeold.com for policy questions.",
      ]),
    ],
    faqsChinese(),
  ),
  mk(
    "/colorize-japanese-old-photo",
    "Old Japanese family photos",
    "Colorize Old Japanese Family Photos — Kimono & Studio Prints",
    "Meiji, Taisho, and Showa studio portraits: kimono, hakama, and scan workflow before colorizing Japanese family photos.",
    "Colorize old Japanese family photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Meiji and Taisho collotype character", [
        "Earlier prints may show collotype matte texture and hand-applied colour notes on the mount edge—those notes are clues, not automatic truth for AI. Kimono wave patterns need 600 dpi to survive; otherwise AI fills obi areas with flat red.",
      ]),
      sec("Showa family snapshots and formal portraits", [
        "Post-war studio formality returns with gradient backgrounds and stiff poses. Hakama pleats read as parallel grey stripes; colour may flatten them into one fabric tone. Seasonal kimono motifs (cranes, cherry motifs) cannot be recovered chromatically from grey alone.",
      ]),
      sec("Handling album adhesives", [
        "Washitsu album pages may lift tissue interleaves; scan through clean glass if the print is fragile. Avoid alcohol on Showa RC prints—it can soften emulsion.",
      ]),
      sec("Seasonal festivals and colour expectations", [
        "Summer festival yukata versus formal furisode occupy different dye traditions; greyscale cannot distinguish them. If relatives remember cherry-blossom viewing outings, treat any pink AI assigns to background blossoms as decorative unless confirmed.",
        "When scanning from shashincho albums, note the photographer’s prefecture stamp—northern studios sometimes used cooler paper stocks that skew faces green after colour unless neutralized.",
      ]),
    ],
    faqsJapanese(),
  ),
  mk(
    "/colorize-victorian-portrait-photo",
    "Victorian & Edwardian portraits",
    "Colorize Victorian & Edwardian Portraits — Cabinet Cards & Tintypes",
    "Cabinet cards, tintypes, and painted studio backdrops: scan and colorize Victorian portraits with honest AI colour limits.",
    "Colorize Victorian & Edwardian portraits",
    "demo-wedding-before.jpg",
    "demo-wedding-after.jpg",
    [
      sec("Processes and surface glare", [
        "Tintypes are mirror-like at angles; a single scan angle may capture photographer reflection. Cabinet cards use thicker mounts with gilt edges—crop to emulsion for upload, store mount text separately. Hand-painted backdrop clouds are not sky colour references.",
      ]),
      sec("Dress, collar, and jewellery cues", [
        "High neck collars and jet mourning jewellery read as identical black blobs; AI may assign random gemstone hues. Mourning dress was often true black wool, not purple—a plausible AI violet is historically wrong.",
      ]),
      sec("Scanning without hinge damage", [
        "Use book cradle supports for convex tintypes; never flatten by force. Dust with blower only; wiping removes delicate hand tint on cheeks still visible in raking light.",
      ]),
      sec("Edwardian transition and collar chemistry", [
        "Late Edwardian soft-focus portraits reduce eyelash contrast; AI may invent makeup colours never present. Seaside cabinet cards often include props—papier-mâché rocks painted grey—that should not drive landscape hues.",
        "Record sitter names from verso pencil even when faded; colorization is a presentation layer, not a substitute for identity documentation in your family archive.",
      ]),
    ],
    faqsVictorian(),
  ),
  mk(
    "/colorize-1950s-family-photo",
    "1950s family photos",
    "Colorize 1950s Family & Holiday Photos — Kodachrome-Era Skin Tones",
    "1950s snapshots, flash contrast, and home Christmas scenes: scan tips before colorizing mid-century family photos.",
    "Colorize 1950s family & holiday photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Black-and-white beside early colour memory", [
        "Families often owned Kodachrome slides while prints stayed B&W for albums. Ask who remembers the Christmas tree bulb colours or automobile two-tone schemes before trusting AI. Direct flash raises specular hotspots on glasses and polyester that become cyan fringes when colour is added.",
      ]),
      sec("Skin tones and snapshot motion", [
        "Kodachrome-era relatives may describe warmer skin than AI assigns from harsh flash negatives. Motion blur on children is structural—colour cannot sharpen it. Scan borders with printer order numbers for dating.",
      ]),
      sec("Album page curl", [
        "Peel magnetic-adhesive pages carefully; scan flat after gentle weighting overnight between blotter. Crop orange album corners that stain as rust-coloured faces.",
      ]),
      sec("Suburbia, automobiles, and holiday décor", [
        "Driveway snapshots include pastel refrigerator enamel and chrome bumpers sharing grey values with overcast sky. Ask who remembers bulb colours on aluminum trees before correcting AI greens. Polyester holiday sweaters compress highlights; tame flash before colour.",
        "Label scans with approximate year from car grille or license plate style when possible; mid-decade colour palettes shifted quickly and relatives’ memories anchor validation better than the JPEG alone.",
      ]),
    ],
    faqs1950s(),
  ),
  mk(
    "/colorize-vintage-car-street-photo",
    "Vintage cars & street scenes",
    "Colorize Vintage Cars & Historic Street Photos",
    "Chrome, brick, signage, and two-tone paint: colorize vintage car and main-street photos with period-aware expectations.",
    "Colorize vintage cars & historic street photos",
    "demo-street-before.jpg",
    "demo-street-after.jpg",
    [
      sec("Reflective paint and signage risk", [
        "Whitewall tires and chrome trim clip to white in scans; colorization assigns arbitrary two-tone paint schemes. Shop signs (Coca-Cola red, gold leaf pharmacy glass) will be wrong unless you have period photos of the same block.",
      ]),
      sec("Brick, asphalt, and foliage", [
        "Brick rows and asphalt aggregate often colour convincingly; neon wiring and painted crosswalk stripes follow mid-century municipal palettes but vary by city budget year. Perspective distortion from storefront glass should be corrected before upload to avoid leaning coloured poles.",
      ]),
      sec("Newspaper reprint sources", [
        "If your grey image is a halftone from newsprint, colour will crawl along dot patterns. Seek a print photograph or negative when possible.",
      ]),
      sec("Parades, depots, and storefront geometry", [
        "Parade confetti and ticker tape read as noise that becomes rainbow speckle after chroma. Correct vertical perspective on courthouse steps so lampposts do not lean into coloured fringes. Trolley wire disappear against sky in prints; AI may invent saturated blue cables.",
        "Document cross streets from signage fragments even when colour is wrong—future you will thank the genealogy note more than the hue of brick.",
      ]),
    ],
    faqsStreet(),
  ),
  mk(
    "/colorize-old-school-class-photo",
    "School class photos",
    "Colorize Old School Class & Graduation Photos",
    "Multi-face class photos: DPI tips, uniform consistency, and realistic colorization for yearbook rows.",
    "Colorize old school class & graduation photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("Contract photography lighting", [
        "Class rows under gymnasium photofloods blow windows to paper white; AI may paint blue sky in blank panes. Scan at 600 dpi when faces are thumbnail-sized; embossed year corners are optional metadata, not upload content.",
      ]),
      sec("Uniform and gown colours", [
        "Letter jackets, plaid skirts, and graduation gowns have school-specific colours unknown to the model. Treat maroon versus navy as unverified. Back-row pupils have the least reliable facial colour—zoom before sharing.",
      ]),
      sec("Yearbook glue stains", [
        "Gutter yellowing from adhesive is chemical stain; neutralize on working copy. Remove scalloped drugstore borders to reduce cyan fringe on shoulder lines.",
      ]),
      sec("Teacher rows, coaches, and identification", [
        "Faculty standing on risers often receive sharper focus than students; their clothing colours look more authoritative even when equally guessed. Use annotated yearbook PDFs if available to spell names beside colorized exports.",
        "For multi-generation class reunions, print contact sheets of cropped faces at 100% zoom so elders can correct identity before you invest HD credits on mislabeled pupils.",
      ]),
    ],
    faqsSchool(),
  ),
  mk(
    "/colorize-damaged-torn-black-and-white-photo",
    "Damaged & low-contrast photos",
    "Colorize Faded, Creased & Low-Contrast B&W Photos",
    "Prep checklist for creased, torn, and faded prints before colorization—what repair can and cannot fix.",
    "Colorize faded, creased & low-contrast B&W photos",
    "demo-family-before.jpg",
    "demo-family-after.jpg",
    [
      sec("What preparation can change", [
        "Gentle flattening, dust removal, and contrast curves improve how AI reads faces. Digital inpainting of cracks should happen before colour so lines are not interpreted as grey hair streaks or fence rails.",
      ]),
      sec("What colorization cannot fix", [
        "Missing emulsion, torn corners, and severe silver fade are physical losses. Colour adds chroma to existing luminance; it does not resurrect detail that never scanned. Set family expectations before reunion reveals.",
      ]),
      sec("Creases versus chroma", [
        "Dark crease lines may pick up accidental brown dye from AI; clone them on a grey master prior to preview when possible. Water damage staining is not skin tone—mask stains toward neutral on a duplicate.",
      ]),
      sec("When to stop at monochrome", [
        "Sometimes a well-toned grey restoration is more honest than simulated colour on a compromised print. Use the free preview to decide before purchasing HD credits.",
      ]),
      sec("Triage with elders and realistic reunion goals", [
        "Show the grey scan first in family meetings, then the preview slider, then discuss whether HD credits are worth pursuing for that specific print. Emotional value may be satisfied at preview resolution even when emulsion damage limits fine detail.",
        "If conservation is required—active mold, flaking emulsion—scan for documentation then pause colour until a professional stabilizes the physical print. Digital colour cannot replace conservation ethics.",
      ]),
    ],
    faqsDamaged(),
  ),
];

function sec(h2, paras) {
  return `<h2>${h2}</h2>\n` + paras.map((p) => `<p>${p}</p>`).join("\n");
}
function mk(path, shortTitle, title, description, h1, demoBefore, demoAfter, sections, faqs) {
  let bodyHtml = sections.join("\n");
  let words = bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (words < 400) {
    bodyHtml +=
      sec("Working with Colorize Old on this portrait type", [
        "Use the free browser box on this page to judge faces before buying HD credits. Paid packs deliver watermark-free full resolution on a private page after Stripe; neither tier uploads your free preview to our servers.",
        "When a relative prefers email, send a grey scan to fulfill@colorizeold.com with subject Colorize order and keep hello@colorizeold.com for billing or credit questions. Store the monochrome master even when the colorized JPEG becomes the reunion slideshow star.",
        "Describe the print process and fade type in your filename so decades later your descendants know which file is the honest grey source versus the illustrative colour layer.",
        `For ${shortTitle}, keep a one-line caption in your catalog noting scan date, DPI, and whether sepia or yellowing was neutralized before preview.`,
      ]);
    words = bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  }
  if (words < 420 && PAD_NOTES[path]) {
    bodyHtml += sec(`Archivist notes on ${shortTitle}`, [PAD_NOTES[path]]);
    words = bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  }
  return { path, shortTitle, title, description, h1, demoBefore, demoAfter, bodyHtml, faqs };
}

function faqsWedding() {
  return [
    { question: "Can AI recover my grandmother’s true wedding colours?", answer: "No. Greyscale cannot reveal dye or fabric. Results are plausible estimates—compare with any same-day colour photo if one exists." },
    { question: "Should I remove sepia toning first?", answer: "On yellowed paper, neutralize the base on a working copy before preview. Keep the untouched sepia scan in your archive." },
    { question: "Is uniform colour reliable on 1940s military weddings?", answer: "Only if verified against references. Treat ribbons and insignia as unverified in AI output." },
    { question: "Does the free preview upload my file?", answer: "No. Processing is 100% local in your browser for the free preview." },
  ];
}
function faqsSepia() {
  return [
    { question: "Will colorization fix silver fade?", answer: "It adds colour to existing detail; it cannot restore emulsion that faded away. Improve contrast gently before colour." },
    { question: "Should I crop the cabinet card mount?", answer: "Crop to the image for upload; save mount text separately for genealogy." },
    { question: "Are sibling clothing colours accurate?", answer: "Treat them as illustrative unless you have independent colour references." },
    { question: "How do I get HD without watermark?", answer: "Purchase the $9 Starter (10 photos) or $12 Family Archive (50 photos) pack for full-resolution downloads." },
  ];
}
function faqsMilitary() {
  return [
    { question: "Can greyscale alone identify Army versus Navy?", answer: "No. Use insignia shape, cap style, and service records; AI colours are guesses." },
    { question: "Are ribbon bars trustworthy when colorized?", answer: "Order may be readable; specific ribbon shades are frequently wrong." },
    { question: "What DPI for small service portraits?", answer: "Target 600 dpi when faces are under two inches in the original print." },
    { question: "Who do I email if a paid credit fails?", answer: "hello@colorizeold.com for credit issues; fulfill@colorizeold.com for email backup orders." },
  ];
}
function faqsChinese() {
  return [
    { question: "Will AI know qipao colour from a grey scan?", answer: "It cannot know dye colour; it estimates plausible hues. Family memory or colour prints help validation." },
    { question: "老照片很黄，要先修吗？", answer: "建议先在副本上做中性灰平衡，再预览上色；原图扫描务必保留存档。" },
    { question: "Does preview upload photos to servers?", answer: "No. The browser preview keeps files local on your device." },
    { question: "Can I colorize a whole album at once?", answer: "Use paid credits one photo at a time on your private page after purchase." },
  ];
}
function faqsJapanese() {
  return [
    { question: "Will kimono patterns colour accurately?", answer: "Fine weave patterns need high-resolution scans; otherwise obi and motif areas flatten to single hues." },
    { question: "Are hand-tinted cheeks on the print preserved?", answer: "Scan without wiping; colour AI may overwrite subtle hand tint—keep a grey master." },
    { question: "Can I colorize Meiji collotype prints?", answer: "Yes as an estimate; collotype texture may translate to speckled colour if not scanned sharply." },
    { question: "How do I buy HD results?", answer: "Choose $9 for 10 photos or $12 for 50 photos via checkout links; no subscription." },
  ];
}
function faqsVictorian() {
  return [
    { question: "Should I scan the entire cabinet card?", answer: "Archive the full card; crop to emulsion for colorization upload." },
    { question: "Will mourning dress stay black?", answer: "AI may tint jet jewellery or black wool with colour—verify before historical presentations." },
    { question: "Are tintype reflections a problem?", answer: "Yes—multiple angles or cross-polarization reduce mirror glare before colour." },
    { question: "Is the free preview watermarked?", answer: "Downloads from the free preview include a subtle watermark; paid packs are watermark-free HD." },
  ];
}
function faqs1950s() {
  return [
    { question: "Why do flash photos colour oddly?", answer: "Specular glasses and polyester highlights become coloured fringes; tame hotspots before upload." },
    { question: "Can AI match Kodachrome memories?", answer: "Only approximately. Use family recollection of tree lights or car paint as a sanity check." },
    { question: "Should I remove orange album corners?", answer: "Crop or neutralize stains so they are not read as skin tone." },
    { question: "Where do paid downloads happen?", answer: "On your private credits page immediately after Stripe payment—bookmark that link." },
  ];
}
function faqsStreet() {
  return [
    { question: "Will my car’s paint be correct?", answer: "Vehicle colour is a guess unless documented. Look up model-year paint codes if accuracy matters." },
    { question: "Can AI read painted shop signs?", answer: "Often incorrectly. Signs are among the least reliable coloured elements." },
    { question: "Does halftone newsprint colour well?", answer: "Poorly—dot crawl creates muddy colour. Prefer a photographic print source." },
    { question: "Is local preview private?", answer: "Yes. Browser preview does not upload your scan to our servers." },
  ];
}
function faqsSchool() {
  return [
    { question: "Why are back-row faces blotchy?", answer: "Low detail at capture limits colour; faces far from camera are least reliable." },
    { question: "Will graduation gown colours match school?", answer: "Only if you verify school colours; AI does not know your alma mater." },
    { question: "What scan DPI for yearbook pages?", answer: "600 dpi when yearbook faces are under a fingernail wide in the print." },
    { question: "Can I email a class photo instead?", answer: "Email backup to fulfill@colorizeold.com with subject Colorize order; browser preview is faster for trials." },
  ];
}
function faqsDamaged() {
  return [
    { question: "Will colorization hide creases?", answer: "It may tint crease lines; inpaint major cracks on a grey master before colour." },
    { question: "Is water damage stain fixable with AI colour?", answer: "Mask stains toward neutral; colour does not remove mildew or tide lines." },
    { question: "When should I skip colour entirely?", answer: "When emulsion loss is severe, a toned grey restoration may be more honest." },
    { question: "If a paid job fails, do I lose a credit?", answer: "Failed or timed-out jobs do not keep credits as used; contact hello@colorizeold.com if needed." },
  ];
}

for (const p of pages) {
  let w = p.bodyHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  if (w < 400) {
    p.bodyHtml += sec("Practical expectations", [
      `Colour on ${p.shortTitle} remains an estimate learned from modern photos, not dye analysis. Keep the grey scan authoritative for genealogy, use the slider preview to judge faces, and purchase HD credits only when the preview earns trust from your family reviewers.`,
      "Refund and credit policies follow the published terms at colorizeold.com/refund; support lives at colorizeold.com/support if a paid colour job fails or times out without delivering a file.",
    ]);
  }
}

const src = `/** Batch 1 long-tail SEO landing pages (generated). */\nexport default ${JSON.stringify(pages, null, 2)};\n`;
fs.writeFileSync(out, src);
console.log("wrote", out, pages.length, "pages");