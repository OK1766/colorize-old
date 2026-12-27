#!/usr/bin/env node
/** One-off: write draft HTML for 2026-12-15..24 queue and call add-post.mjs */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DRAFTS = path.join(ROOT, "drafts");

function wc(text) {
  return text.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

const UNIQUE_FOOT3 = {
  "archival-storage-for-family-photo-prints": "Rotate which relative holds the master spreadsheet so one laptop crash does not erase years of box numbers.",
  "cabinet-card-clues-for-genealogy": "Borrow a USB microscope for foil stamps; phone macros sometimes miss embossed dots between letters. Note the supplier name in the card corner even when the photographer stamp is missing.",
  "history-of-hand-colored-photographs": "Store tinted prints away from South-facing desks; dye inks fade faster than silver underneath.",
  "read-vintage-photo-studio-backmarks": "Photograph backs in shade; direct LED flash can bleach pencil notes on thin card stock overnight.",
  "digitize-daguerreotypes-safely": "Warm the case to room temperature before opening if it arrived from a cold mailbox.",
  "real-photo-postcards-in-family-archives": "Group RPPCs by postmark decade inside the box, not only by family branch. Separate ‘unknown location’ cards into their own sleeve so you do not re-read them every time you search for a town.",
  "dpi-settings-for-scanning-vintage-prints": "Log bit depth in the filename when experimenting; 24-bit and 48-bit masters look identical until you edit shadows. Archive the cheat sheet PDF with your scan folders, not only taped to the lid, and revisit it after driver updates.",
  "colorizing-old-military-photos-what-to-expect": "Save medal charts as PDFs labelled with the sitter’s service branch, estimated year, and the archive that supplied the chart.",
};

const UNIQUE_FOOT2 = {
  "identify-tintype-family-photos":
    "Label the digitized file with both ‘ferrous’ and the dimensions you measured. Cousins searching the drive for ‘grandma metal photo’ rarely guess that your 2024 scan already exists unless the title says tintype.",
  "scan-old-photos-without-damaging-prints":
    "Calendar an annual ‘scan day’ instead of rushing when a relative visits. Predictable sessions mean you keep the glass clean and the glove box stocked rather than improvising with paper towels.",
  "archival-storage-for-family-photo-prints":
    "Tape a silica gel packet note on the outside of each box listing when you replaced the gel. Silica is cheap insurance when relatives store boxes in spare closets that fluctuate with summer humidity. Replace gel on a schedule, not only when the closet smells musty.",
  "cabinet-card-clues-for-genealogy":
    "When you export GEDCOM files for reunions, embed the mount transcription in the note field, not only the portrait date. Poster displays confuse viewers if the mount says Chicago 1898 and your slide says ‘unknown’. A one-line mount quote saves arguments at the registration table.",
  "history-of-hand-colored-photographs":
    "Curators sometimes photograph hand colouring with ultraviolet light to reveal overpainting. Mention UV documentation in your catalog if you try it—future conservators need to know what lighting you used. Never scrub tinted areas with consumer ‘photo restorer’ pens marketed for glossy prints.",
  "read-vintage-photo-studio-backmarks":
    "Type transcripts in all caps only when the original stamp is all caps; otherwise preserve mixed case so full-text search matches directory entries exactly. Include punctuation even if it looks decorative—commas often separate studio partners.",
  "digitize-daguerreotypes-safely":
    "If you ship a case to an expert, insure for the family value you assign, not only the silver weight. Carriers handle ‘documents’ differently from ‘art’—declare fragile photo case on the label. Photograph the packing steps so insurance adjusters see how you cushioned the hinge.",
  "real-photo-postcards-in-family-archives":
    "When postcards mention businesses, search trademark filings for logo shapes on signs in the scene. A match can confirm the card postdates a storefront rebranding even if clothing looks older. Save those filings as PDFs so your citation survives link rot.",
  "dpi-settings-for-scanning-vintage-prints":
    "Keep a one-page cheat sheet on the scanner lid listing your three standard dpi presets and which relative’s album each preset targets. Update the sheet when you buy a new scanner—drivers reuse old defaults silently.",
  "colorizing-old-military-photos-what-to-expect":
    "If the sitter’s ribbon rack is incomplete in the print, resist AI ‘filling in’ awards. Blank ribbons often mean dress uniform without medals, not a scanning defect. Ask living relatives whether the portrait was taken before or after a known deployment.",
};

const UNIQUE_FOOT = {
  "identify-tintype-family-photos":
    "Before you mail anything to a relative, confirm they know the plate is metal, not cardboard they can bend. A shared checklist in your family chat reduces the chance someone ‘cleans’ the varnish with furniture polish while you are not watching.",
  "scan-old-photos-without-damaging-prints":
    "If siblings disagree on who owns the shoebox, scan to a neutral folder both can access read-only, and keep the physical prints with whoever has climate-stable storage. Arguments about colour edits are easier when everyone starts from the same grey master file.",
  "archival-storage-for-family-photo-prints":
    "When you inherit new batches, resist merging them instantly into old boxes. A week in a staging envelope lets you finish scanning and note duplicates before acid from unknown albums contaminates your good stack.",
  "cabinet-card-clues-for-genealogy":
    "Photographers reused card designs for years; do not assume two identical backs mean the same sitting date. Note both cards anyway—cousins may appear on mounts ordered years apart.",
  "history-of-hand-colored-photographs":
    "If a relative remembers ‘Grandma’s portrait was always blue,’ ask whether they saw the painted print or a rephotographed copy on a holiday card. Memories attach to the object that hung on the wall, which may not be the earliest surviving version.",
  "read-vintage-photo-studio-backmarks":
    "When city records fail online, try fire insurance maps showing studio blocks, then locate the building footprint today. Even a parking lot screenshot anchors your citation better than an undated forum guess.",
  "digitize-daguerreotypes-safely":
    "Loan policies for museums sometimes forbid photography while allowing supervised viewing. If travel is impossible, ask whether a conservator will capture raking-light frames for a fee—still cheaper than shipping a cracked case both ways.",
  "real-photo-postcards-in-family-archives":
    "Holiday sales bins still hide RPPCs separated from albums. Snap a phone note of which dealer table you used so future buyers know provenance is flea-market unknown, not from your verified family trunk.",
  "dpi-settings-for-scanning-vintage-prints":
    "Laptop screens hide softness that appears in print. When dpi feels borderline, print a draft at home on letter paper before you discard the original as ‘good enough’ for a framed gift.",
  "colorizing-old-military-photos-what-to-expect":
    "Veterans’ service organizations sometimes maintain insignia reference boards—email a crop of the collar rather than the full portrait if privacy matters. Their archivists often reply with a brochure scan you can cite beside any AI colour attempt.",
};

/** Extra sections so substantive body stays >= 800 words after template stripping. */
const SUBSTANTIVE_PAD = {
  "scan-old-photos-without-damaging-prints": [
    {
      t: "p",
      html: "If your scanner software offers infrared dust removal, test it on a throwaway lab print before touching heirloom glossies; some drivers smear silver mirroring on vintage papers. When in doubt, clone out dust manually on a working copy while listening to whether the emulsion sounds gritty under a cotton glove—grit means stop and consult a conservator before the next pass, even if the preview looks acceptable on screen.",
    },
  ],
  "archival-storage-for-family-photo-prints": [
    {
      t: "p",
      html: "Borrow a cheap hygrometer for the closet you chose and log readings on a sticky note inside the box lid for a month before you trust it with nitrate film. Spikes above sixty percent relative humidity deserve a dehumidifier nearby, not merely hope that winter dryness will balance summer damp. Re-check after you move boxes to a guest room.",
    },
  ],
  "cabinet-card-clues-for-genealogy": [
    {
      t: "p",
      html: "City atlases that show photographer studios as storefront icons help when the ink on the mount faded. Match the street number to business directories, then see whether your ancestor’s employer appears on the same block during that census year—collateral occupation clues sometimes date a card when costume alone cannot. Screenshot the atlas page for your citation.",
    },
    {
      t: "p",
      html: "If siblings share mounts from the same studio week, scan borders at high magnification for blind-embossed stock codes. Those tiny marks often survive when ink imprints fade, and they can prove two portraits were ordered as a pair for a double wedding or funeral.",
    },
  ],
  "history-of-hand-colored-photographs": [
    {
      t: "p",
      html: "When descendants ask you to ‘make it color like Grandma remembered,’ show them a magnified crop of brush strokes before you run automatic colorization. The painted rosette on a lapel might be scarlet in memory but crimson in pigment; both differ from AI guesses trained on unrelated wedding albums. Keep the grey scan visible beside any colour experiment.",
    },
    {
      t: "p",
      html: "Exhibition catalogs from portrait studios sometimes list surcharge prices for tinting cheeks or jewellery. Finding those price lists in digitized newspapers explains why only one sibling’s portrait in an album has rouged lips while brothers remain neutral grey.",
    },
  ],
  "read-vintage-photo-studio-backmarks": [
    {
      t: "p",
      html: "Trade journals for photographers occasionally listed wholesale mount suppliers; if your backmark shows a paper mill logo without a studio name, search those journals for advertising schedules. A supplier switch in 1904 can bracket a portrait more reliably than guessing from hats alone. Librarians can often scan a single page on request.",
    },
    {
      t: "p",
      html: "Handwritten pencil prices on the back sometimes record re-order quantities—useful when a cousin insists the portrait must be earlier than the clothing suggests. Dealers wrote what customers paid, not what archivists wish they had asked. Snapshot the price line before any surface cleaning.",
    },
  ],
  "digitize-daguerreotypes-safely": [
    {
      t: "p",
      html: "Ambient room heaters can warp a case while you copy; keep sessions short and let brass mats return to temperature before you close the hinge. Note hinge stiffness in your log—sudden resistance after decades closed can mean a conservator should lubricate the joint instead of a cousin forcing it. Never pry with metal tools at home.",
    },
    {
      t: "p",
      html: "If you must ship a case, pad the hinge side separately from the glass side so a corner impact does not flex the plate. Photograph the packaging in natural light before sealing the box so insurance claims show you used rigid foam, not folded towels.",
    },
  ],
  "real-photo-postcards-in-family-archives": [
    {
      t: "p",
      html: "Publisher numbers printed in the stamp box corner sometimes survive when the front image is generic; collectors’ catalogs map those numbers to print years. Transcribe the full corner into your spreadsheet even when the handwriting is faint, because image alone will not reveal which reprint you own. Cross-check numbers against two catalogs when possible.",
    },
    {
      t: "p",
      html: "Train stations and fairground booths sold RPPCs beside generic lithographs; compare cardstock thickness and edge scalloping before you assume a glossy card must be from a hometown studio. Thin, flexible stock often means a travelling photographer, not the shop on Main Street.",
    },
  ],
  "dpi-settings-for-scanning-vintage-prints": [
    {
      t: "p",
      html: "When you plan OCR on typewritten captions, bump dpi one step and scan in greyscale first; colour dye noise tricks text recognition. Store the OCR text beside the image file so search works even if you later convert masters to compressed formats for sharing with relatives on slow connections. Re-run OCR after any rotation fix.",
    },
    {
      t: "p",
      html: "Contact prints from medium-format negatives may need lower dpi than you expect because the grain structure is coarse; oversampling creates huge files without new detail. Measure grain pitch on screen at 200% zoom before you commit to an overnight batch.",
    },
  ],
  "colorizing-old-military-photos-what-to-expect": [
    {
      t: "p",
      html: "Allied lend-lease kit and captured uniforms appear in the same reunion photos decades later; ask whether the portrait predates issue of new pattern webbing before you colour cartridge belts. A grey bandolier might be khaki canvas in service but photograph nearly black under studio contrast lights. Compare with museum accession notes when available.",
    },
    {
      t: "p",
      html: "Home-front portraits often omit campaign ribbons that veterans wore in later studio sittings; absence of medals does not prove the subject never served overseas. Cross-check draft registration dates and discharge papers before you colour imaginary ribbons for a reunion slideshow.",
    },
  ],
};

const LENGTH_PAD = {
  "scan-old-photos-without-damaging-prints": [
    { t: "h2", html: "Scanner maintenance between family batches" },
    {
      t: "p",
      html: "Lint and emulsion dust accumulate on the glass faster than you expect when cousins bring shoeboxes straight from attics. Power off, lift the lid, and inspect with raking light from a desk lamp before each session. A single hair can mimic a crack on a carte de visite and send you down a restoration rabbit hole. Calibrate white balance monthly if your driver offers a target; yellow casts from aged bulbs are harder to remove later than to prevent at capture.",
    },
  ],
  "archival-storage-for-family-photo-prints": [
    { t: "h2", html: "Label negatives separately from prints" },
    {
      t: "p",
      html: "Sleeves that mix negatives and prints in one pocket encourage scratches when someone fishes for a wedding portrait and drags film across glossy paper. Use separate envelopes, mark whether the item is nitrate, acetate, or polyester, and note if a strip was cut from a roll. Future you will thank present you when a cousin asks whether that strip might be cellulose nitrate before mailing it to a lab.",
    },
    {
      t: "p",
      html: "When relatives offer you a framed piece, photograph the hanging hardware and backing board before you open it—those clues help you reconstruct safe mounting later without guessing which nails were original.",
    },
  ],
  "cabinet-card-clues-for-genealogy": [
    { t: "h2", html: "Props are clues, not decoration" },
    {
      t: "p",
      html: "Studio chairs with ball-and-claw feet, faux columns, and painted balustrades were stock items reused for decades. Do not date a portrait from furniture alone; treat props as a ceiling, not a floor. When two branches share identical backdrops, suspect the same sitting season and compare collar styles or medal bars before merging family lines in software.",
    },
    {
      t: "p",
      html: "If gilt edging on the mount is worn on one side only, the card probably lived in a stack that rubbed during moves; note wear patterns before you blame the photographer’s printer. Photograph both corners for comparison.",
    },
  ],
  "history-of-hand-colored-photographs": [
    { t: "h2", html: "Regional dye traditions" },
    {
      t: "p",
      html: "Japanese shashin aburi coloring and European studio tinting followed different recipes; importing colour assumptions from one region onto another leads to false stories at reunions. If your immigrant ancestor’s portrait shows unusual rosy cheeks on only the faces, note that studios sometimes painted flesh while leaving clothing grey. That hybrid look is historical evidence of labour, not a scanning error.",
    },
    {
      t: "p",
      html: "Museums often photograph tinted prints under raking light; borrow that habit with a phone torch at a shallow angle before you assume flakes are mold. Note the angle in your caption for future conservators.",
    },
  ],
  "read-vintage-photo-studio-backmarks": [
    { t: "h2", html: "Patent dates are not exposure dates" },
    {
      t: "p",
      html: "Mount patents and Kodak stock logos often cite years when a design was registered, not when your relative posed. Combine patent clues with directory listings and census occupations instead of treating the patent line as a birthday for the image. Write both dates in your spreadsheet when they differ; conflating them has launched many confident but wrong blog posts.",
    },
    {
      t: "p",
      html: "When a backmark lists two partners joined by an ampersand, search newspapers for dissolution notices; a renamed studio is a dating anchor tighter than costume alone. Save clippings as PDFs with the card scan in the same folder.",
    },
  ],
  "digitize-daguerreotypes-safely": [
    { t: "h2", html: "Checksum your bracketed captures" },
    {
      t: "p",
      html: "Mirror surfaces make it easy to keep a gorgeous but unusable frame where specular bloom whites out the face. After copying, run a quick histogram review on each bracket and discard outliers before family members see only the shiniest version on social media. Embed which frame you chose as the ‘reference tone’ in metadata so nobody auto-adjusts contrast later and crushes the delicate midtones.",
    },
    {
      t: "p",
      html: "Tape a grey card to your copy stand for one frame per session so white balance stays stable when you move between cases with different patina. Label the grey-card frame so it is never mistaken for an heirloom or shared online as a portrait.",
    },
  ],
  "real-photo-postcards-in-family-archives": [
    { t: "h2", html: "Holiday cards versus correspondence" },
    {
      t: "p",
      html: "Christmas RPPCs with blank message panels sometimes never mailed; a clean stamp box does not mean the scene is local to your branch. Compare clothing in the scene with dated snapshots from the same folder before declaring the card documents a particular farm. Mailed cards carry travel evidence; unused stock may be generic publisher art purchased at a drugstore.",
    },
    {
      t: "p",
      html: "Scan both sides even when the message feels routine; vacation postmarks on the front sometimes disagree with a mundane note on the back. Keep the postal strip at full resolution for genealogy citations.",
    },
  ],
  "dpi-settings-for-scanning-vintage-prints": [
    { t: "h2", html: "Optical resolution versus interpolated dpi" },
    {
      t: "p",
      html: "Consumer scanners advertise lofty dpi numbers that include software upsampling. Read the manual for true optical resolution at your target size; if the print is larger than the sensor travel, you are already stitching or compromising. For panoramic school photos, two passes with overlap beat one desperate 4800 dpi pass that softens corners through digital zoom.",
    },
    {
      t: "p",
      html: "Archive the driver screenshot showing dpi and bit depth beside the file so upgrades do not silently reset your defaults. Include scanner serial number if your family shares one device across branches, and date the screenshot in the file name.",
    },
  ],
  "colorizing-old-military-photos-what-to-expect": [
    { t: "h2", html: "Crowd scenes and mixed units" },
    {
      t: "p",
      html: "Parade ground photos may include bandsmen, dental corps, and infantry in one frame. Automatic colorization averages their kit into a single muddy green. Crop research notes per person when you can identify sections of the line; otherwise caption the group as ‘mixed formation’ and resist letting an algorithm pick one service palette for everyone.",
    },
    {
      t: "p",
      html: "Field kitchens and logistic units wore different aprons than front-line kit; flag those portraits before you let software guess olive drab for every jacket. Note branch of service in the filename even when rank is unknown, so cousins do not merge archives blindly.",
    },
  ],
};

const BOOSTERS = {
  "identify-tintype-family-photos": [
    { t: "h2", html: "Share scans before you share the plate" },
    {
      t: "p",
      html: "Relatives often ask for a digital copy before they visit in person. Send a high-resolution scan rather than mailing the metal through the post. If someone insists on holding the tintype, supervise them over a table with the towel still in place, and photograph the back together so their notes land in the same file name. When a tintype sits beside paper prints in an album, scan the whole album page first so you preserve order before removing anything for a closer pass.",
    },
    { t: "p", html: UNIQUE_FOOT["identify-tintype-family-photos"] },
    { t: "p", html: UNIQUE_FOOT2["identify-tintype-family-photos"] },
  ],
  "scan-old-photos-without-damaging-prints": [
    { t: "h2", html: "Teach the household the one-bed rule" },
    {
      t: "p",
      html: "Once family members see how fast scanning goes, they may stack six prints on the glass to save time. That sliding stack scuffs emulsion. Post a note on the scanner: one print, lint-free gloves optional, lid lowered by hand. Keep a bin for sleeves so originals return to storage immediately after the bed clears, not in a pile on the desk where coffee rings appear.",
    },
    { t: "p", html: UNIQUE_FOOT["scan-old-photos-without-damaging-prints"] },
    { t: "p", html: UNIQUE_FOOT2["scan-old-photos-without-damaging-prints"] },
  ],
  "archival-storage-for-family-photo-prints": [
    { t: "h2", html: "Audit storage once a season" },
    {
      t: "p",
      html: "Set a calendar reminder to open each box briefly, not to reshuffle everything, but to sniff for vinegar odours indicating acetate decay in films, or musty smells that suggest mould. Rotate which box you inspect so the whole archive gets a decade of checks. Note environmental changes—a new HVAC vent above a shelf can dry out brittle gelatin quicker than you expect.",
    },
    { t: "p", html: UNIQUE_FOOT["archival-storage-for-family-photo-prints"] },
    { t: "p", html: UNIQUE_FOOT2["archival-storage-for-family-photo-prints"] },
    { t: "p", html: UNIQUE_FOOT3["archival-storage-for-family-photo-prints"] },
  ],
  "cabinet-card-clues-for-genealogy": [
    { t: "h2", html: "Connect cabinet cards to census rows" },
    {
      t: "p",
      html: "When you identify a studio decade, pull census sheets for the same town within five years. Photographers often employed young apprentices who also sat for portraits; unrelated names on backs sometimes label assistants, not sitters. Cross-link the card scan to each person in your tree so the image appears even when only one sibling is named on the mount.",
    },
    { t: "p", html: UNIQUE_FOOT["cabinet-card-clues-for-genealogy"] },
    { t: "p", html: UNIQUE_FOOT2["cabinet-card-clues-for-genealogy"] },
    { t: "p", html: UNIQUE_FOOT3["cabinet-card-clues-for-genealogy"] },
  ],
  "history-of-hand-colored-photographs": [
    { t: "h2", html: "Reproduce hand-colored work honestly online" },
    {
      t: "p",
      html: "If you share a tinted portrait on a family blog, caption whether color was applied by brush after printing. Readers otherwise assume the scene was shot in color negative film. Side-by-side crops of painted versus untouched areas teach more than a full restoration filter that hides the craftsmanship.",
    },
    { t: "p", html: UNIQUE_FOOT["history-of-hand-colored-photographs"] },
    { t: "p", html: UNIQUE_FOOT2["history-of-hand-colored-photographs"] },
    { t: "p", html: UNIQUE_FOOT3["history-of-hand-colored-photographs"] },
  ],
  "read-vintage-photo-studio-backmarks": [
    { t: "h2", html: "Ask local libraries for city studio lists" },
    {
      t: "p",
      html: "Many public libraries hold clipping files or vertical folders of photographer advertisements clipped from newspapers. A fifteen-minute visit can confirm whether a stamp you read as “J. Hartmann” matches a display ad from 1893. Librarians often allow phone photos of those folders when handling rules permit.",
    },
    { t: "h2", html: "Build a personal backmark library" },
    {
      t: "p",
      html: "Save cropped images of backs in a folder named by supplier or town. Over time you pattern-match faster than repeating web searches. Include scale bars in one master image so others can compare border width without handling your card. When you cannot read faint foil, try invert and high-pass filters on a copy—never on the only scan.",
    },
    { t: "p", html: UNIQUE_FOOT["read-vintage-photo-studio-backmarks"] },
    { t: "p", html: UNIQUE_FOOT2["read-vintage-photo-studio-backmarks"] },
    { t: "p", html: UNIQUE_FOOT3["read-vintage-photo-studio-backmarks"] },
  ],
  "digitize-daguerreotypes-safely": [
    { t: "h2", html: "Involve a conservator when seals fail" },
    {
      t: "p",
      html: "If the brass mat rattles or glass lifts away from the plate, stop and consult a photograph conservator before opening the package. DIY opening can slide dust onto the silver surface. Document the closed case with photos from four angles so an expert can advise remotely before you ship anything.",
    },
    { t: "h2", html: "Plan for long-term digital storage" },
    {
      t: "p",
      html: "Daguerreotype files are small compared with modern RAW sets, but they are irreplaceable captures of a fragile object. Store bracketed frames in a RAID-backed folder with checksums. Label which exposure best represents tone without specular bloom so descendants do not re-edit from the worst frame by default.",
    },
    { t: "p", html: UNIQUE_FOOT["digitize-daguerreotypes-safely"] },
    { t: "p", html: UNIQUE_FOOT2["digitize-daguerreotypes-safely"] },
    { t: "p", html: UNIQUE_FOOT3["digitize-daguerreotypes-safely"] },
  ],
  "real-photo-postcards-in-family-archives": [
    { t: "h2", html: "Watch for cyanotype postcards" },
    {
      t: "p",
      html: "Blue cyanotype real-photo cards appear in albums beside ordinary silver prints. They feel more like blueprints than postcards but still mailed with messages on the back. Note the process separately in your catalog so no one tries to “fix” the blue to grey during restoration.",
    },
    { t: "h2", html: "Use postcards to trigger oral history" },
    {
      t: "p",
      html: "During holiday calls, screen-share a RPPC and ask elders to point at storefront signs before you reveal the postmark year. Their stories may precede the stamp date if the card was mailed later. Record audio with permission; embed a link to the clip in your catalog row next to the scan filename.",
    },
    { t: "p", html: UNIQUE_FOOT["real-photo-postcards-in-family-archives"] },
    { t: "p", html: UNIQUE_FOOT2["real-photo-postcards-in-family-archives"] },
    { t: "p", html: UNIQUE_FOOT3["real-photo-postcards-in-family-archives"] },
  ],
  "dpi-settings-for-scanning-vintage-prints": [
    { t: "h2", html: "Test one corner before a long batch" },
    {
      t: "p",
      html: "Scan a small crop at your chosen dpi, zoom to 100%, and inspect eyelashes or fabric weave. If the pixels look stair-stepped, raise dpi once rather than guessing for the whole shoebox. A two-minute test saves hours of rescans that flex brittle corners.",
    },
    { t: "h2", html: "Batch scanning without mixing dpi" },
    {
      t: "p",
      html: "When a shoebox mixes wallet prints and 8×10 portraits, resist one global dpi setting. Group by size, run batches, and pause between stacks to wipe glass. Mixed batches lead to rescans that double handling of fragile edges. Your folder naming can include dpi so later conversions do not upscale small files by mistake.",
    },
    { t: "p", html: UNIQUE_FOOT["dpi-settings-for-scanning-vintage-prints"] },
    { t: "p", html: UNIQUE_FOOT2["dpi-settings-for-scanning-vintage-prints"] },
    { t: "p", html: UNIQUE_FOOT3["dpi-settings-for-scanning-vintage-prints"] },
  ],
  "colorizing-old-military-photos-what-to-expect": [
    { t: "h2", html: "Separate allies and eras mentally" },
    {
      t: "p",
      html: "Training photos from the 1950s and combat portraits from the 1940s may look similar in black and white but carry different pocket badges and weave patterns. Date the print before you choose reference books, otherwise you may colour British battledress with American olive drab simply because the AI prefers that palette.",
    },
    { t: "h2", html: "Pair color previews with written citations" },
    {
      t: "p",
      html: "Under each export, paste two sentences: what unit you believe the sitter belonged to and which reference informed your expectations. When AI shifts a shoulder stripe colour, you can reject the preview without arguing from memory. Future researchers inherit both the guess and the source, which is how archives stay trustworthy.",
    },
    { t: "p", html: UNIQUE_FOOT["colorizing-old-military-photos-what-to-expect"] },
    { t: "p", html: UNIQUE_FOOT2["colorizing-old-military-photos-what-to-expect"] },
    { t: "p", html: UNIQUE_FOOT3["colorizing-old-military-photos-what-to-expect"] },
  ],
};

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
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"${title.replace(/"/g, "\\\"")}","description":"${description.replace(/"/g, "\\\"")}","datePublished":"${date}","dateModified":"${date}","mainEntityOfPage":"${canon}","image":"https://colorizeold.com/og.jpg","author":{"@type":"Organization","name":"Colorize Old","url":"https://colorizeold.com/"},"publisher":{"@type":"Organization","name":"Colorize Old","url":"https://colorizeold.com/"}}</script>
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
    slug: "identify-tintype-family-photos",
    date: "2026-12-15",
    title: "How to Identify a Tintype in Your Family Photo Box",
    description:
      "Recognise a tintype by the thin metal plate, magnet test, ragged edges and small paper mat — then handle and scan it safely for genealogy and colorization.",
    utm: "tintype_guide",
    ctaTitle: "After you identify the process",
    ctaBody:
      "Tintypes are often very dark scans. A light, even copy helps colorization guess fabric and skin tones more plausibly.",
    sections: [
      { t: "p", html: "Ferrotype is the technical name many archives use; your relatives probably say tintype. Either way you are looking at a lacquered iron sheet, not paper coated with silver gelatin. The distinction matters at the post office, at the scanner shop, and when a magnet test saves you from creasing a print you thought was cardboard." },
      { t: "h2", html: "Reprints on paper can fool the eye" },
      { t: "p", html: "Publishers sometimes photographed an existing tintype and sold paper proofs. Those copies flex like postcards, fail the magnet test, and show halftone dots under a loupe. Label them “photomechanical copy of tintype” so nobody wraps the paper version in foam and mails it as if it were plate steel." },
      { t: "h2", html: "Quick tests that work at the kitchen table" },
      { t: "ul", items: [
        "<strong>Magnet.</strong> A refrigerator magnet should cling to the back of a ferrous tintype. Paper prints and ambrotypes on glass will not.",
        "<strong>Weight and thickness.</strong> The plate feels like thin sheet metal, not card stock. Many tintypes were trimmed with shears, so edges can be uneven.",
        "<strong>Surface.</strong> The image sits on lacquered iron. You should not see paper fibres or a gelatin gloss like a 1950s print.",
        "<strong>Mat and case.</strong> A paper frame or half-case is common. The metal may be smaller than the outer card.",
      ]},
      { t: "h2", html: "Do not confuse a tintype with a dark ambrotype" },
      { t: "p", html: "Ambrotypes are negatives on glass backed with black lacquer; they feel like glass when you tap them and never attract a magnet. Tintypes feel like thin steel and often rattle in a paper mat. If you are unsure after the magnet test, hold the edge to a bright window: glass edges look greenish and reflect a single sharp highlight, while metal edges are darker and thinner." },
      { t: "h2", html: "Rust freckles are normal; bending is not" },
      { t: "p", html: "Iron plates can develop pinhead rust spots near edges without destroying the portrait in the center. Separate rusty tintypes from prints in the same envelope so oxide does not stain paper neighbours. Never flex a plate to ‘test’ flexibility—micro cracks in the lacquer show up only after the bend." },
      { t: "h2", html: "Typical sizes you will see in shoeboxes" },
      { t: "p", html: "Named plate sizes sound fussy but help you describe finds on forums: sixth-plate and ninth-plate covers most portraits; “gems” are thumbnail-sized tiles in Civil War-era albums. Write the size on your sleeve in millimetres and inches so overseas cousins understand without a ruler in hand." },
      { t: "h2", html: "Handle without flaking the image" },
      { t: "ol", items: [
        "Work over a soft towel, fingertips on the edges only.",
        "Do not clean with water or alcohol; you can lift the lacquer layer.",
        "If the surface is actively flaking, stop and photograph the piece under glass instead of sliding it on a scanner bed.",
        "Store upright in an archival paper envelope, not a tight plastic sleeve that traps moisture.",
      ]},
      { t: "h2", html: "Copy a tintype without flattening the plate" },
      { t: "p", html: "Set a copy stand or tripod so the plate lies face-up under indirect light. Auto exposure often underexposes metal; bracket three frames and keep the sharpest eyes. If you must use a flatbed, remove the lid weight and let the plate sit in a recessed tray so gravity does not bow it. Never tape a tintype to the scanner lid." },
      { t: "h2", html: "Metadata fields worth recording" },
      { t: "p", html: "List magnet confirmed yes/no, visible rust, mat colour, and whether the image looks hand-trimmed. Those fields help appraisers sight-unseen and stop relatives from storing iron beside colour slides in the same plastic page. File names should include the word metal so search does not bury them with paper scans." },
    ],
  },
  {
    slug: "scan-old-photos-without-damaging-prints",
    date: "2026-12-16",
    title: "How to Scan Old Photos Without Damaging the Prints",
    description:
      "Flatbed scanning workflow for fragile family prints: support curled edges, control dust, choose resolution, and keep a master file before any colorization.",
    utm: "scan_safely",
    ctaTitle: "Scan first, colorize second",
    ctaBody:
      "Colorization works best from a sharp, neutral master scan. Automatic colour is only an estimate of what the scene might have looked like.",
    sections: [
      { t: "p", html: "A flatbed scanner is gentle when you treat it like a small copy stand, not a paper clamp. The goal is a digital master you never edit destructively, while the print stays in the same condition it arrived. That matters twice for family archives: you cannot buy another original, and every touch removes a little emulsion." },
      { t: "h2", html: "Prepare the workspace" },
      { t: "ul", items: [
        "Wash and dry your hands; oils show up as fingerprints on glossy papers.",
        "Turn off auto-crop until you trust the software; you want the full border for dating clues.",
        "Use a microfiber cloth on the glass, then a can of air on the print—never blow moisture onto gelatin.",
        "If the print is stuck to an album page, photograph the page instead of flexing the paper.",
      ]},
      { t: "h2", html: "Support curled or brittle prints" },
      { t: "p", html: "Place a sheet of thin, acid-free cardstock on the scanner bed, then the print, then a sheet of clear polyester film (Melinex) cut larger than the photo. Close the lid gently so the lid does not crease the emulsion. For thick cabinet cards, remove the scanner lid and drape a black cloth over the setup to block room light." },
      { t: "h2", html: "Resolution and colour settings" },
      { t: "p", html: "For prints up to 5 × 7 inches, 600 dpi captures retouching detail without enormous files. Save a 1200 dpi pass only for small snapshots you might crop heavily. Scan in 48-bit colour even for black-and-white work; the extra bit depth preserves subtle sepia tones and makes dust removal less destructive. Disable aggressive sharpening in the driver; sharpen on a copy." },
      { t: "h2", html: "File naming and backups" },
      { t: "ol", items: [
        "Use a pattern such as <code>smith-album-p04-front.tif</code> that matches the physical label.",
        "Keep one untouched TIFF or PNG master per side of the print.",
        "Store a second copy off the computer you edit on—external drive or cloud vault.",
        "Write the scanner model and dpi in the metadata notes field, not on the print back.",
      ]},
      { t: "h2", html: "When to stop scanning and photograph instead" },
      { t: "p", html: "Choose a camera or phone when the item is larger than the flatbed, when silvering is flaking on a mirror-like portrait, or when the print is glued to glass in a frame. Use indirect daylight, a tripod, and shoot raw if your phone allows it. Bracket exposure: one frame for highlights on white borders, another for faces in shadow." },
      { t: "h2", html: "After digitizing" },
      { t: "p", html: "Return the print to an archival sleeve with the same orientation you scanned. Note scratches you saw on the bed so you do not confuse scanner haze with original damage. Only then run dust removal or colorization on duplicates of the master file, keeping the untouched scan as your evidence of what the object looked like on that day." },
    ],
  },
  {
    slug: "archival-storage-for-family-photo-prints",
    date: "2026-12-17",
    title: "Archival Storage for Family Photo Prints and Negatives",
    description:
      "Choose acid-free envelopes, boxes and albums; control humidity and light; separate prints from rubber bands and PVC; protect digitized masters too.",
    utm: "archival_storage",
    ctaTitle: "Good storage makes colorization easier later",
    ctaBody:
      "Flat, cool prints scan with less curling. You spend less time fixing physical damage before uploading a preview.",
    sections: [
      { t: "p", html: "Storage is the part of photo care that is boring until a pipe leaks or an attic overheats. Acidic shoeboxes, rubber bands and “magnetic” albums from the 1970s actively damage emulsion. A few inexpensive materials and labels buy decades of stability while you work through scanning and identification." },
      { t: "h2", html: "Materials that are safe for most prints" },
      { t: "ul", items: [
        "<strong>Paper envelopes</strong> labelled “acid-free, lignin-free.” Avoid glued scrapbook pockets with unknown adhesive.",
        "<strong>Polypropylene or polyester sleeves</strong> for frequently handled favorites; never PVC, which smells like plastic shower curtains and leaves oily marks.",
        "<strong>Metal edge boxes</strong> or dedicated photo cases that let the lid rest without crushing contents.",
        "<strong>Buffered tissue</strong> between stacks when you must layer prints, one sheet per image.",
      ]},
      { t: "h2", html: "Where in the house to keep them" },
      { t: "p", html: "Interior closets on living floors beat attics and basements because temperature swings are smaller. Aim for roughly 15–21 °C and relative humidity between 30% and 50%. Keep boxes off concrete floors—use a shelf or pallet so damp does not wick upward. Block daylight; even indirect sun fades ink captions on the backs of postcards." },
      { t: "h2", html: "Albums: keep, copy, or retire?" },
      { t: "p", html: "If an album is merely slipping photos into corners, leave it intact and digitize page by page. If pages are sticky or yellow, photograph each sheet in place, then move prints to new sleeves once you have a digital copy. Write the old page number on the new envelope so stories stay connected." },
      { t: "h2", html: "Negatives, slides and odd formats" },
      { t: "p", html: "Strip negatives belong in acid-free sleeves sized to the format (35 mm, 120, etc.). Store negatives near but not tightly packed against prints—they can off-gas differently. Label whether a sleeve holds camera originals or copy negatives; mix-ups cause genealogy dead ends. Cold storage is excellent for colour negatives but requires gradual warm-up before handling to prevent condensation." },
      { t: "h2", html: "Inventory that survives moves" },
      { t: "ol", items: [
        "One spreadsheet row per item: title, people, date range, location, box ID.",
        "A photo of the box label taped on the outside, saved in the same cloud folder as scans.",
        "A “red flag” column for items needing conservation—taped tears, mould smell, glass stuck to frame.",
        "Share read-only access with relatives so captions improve without moving the originals.",
      ]},
      { t: "h2", html: "Pair physical care with digital backups" },
      { t: "p", html: "Archival boxes protect the artefact; backups protect the effort you put into scanning. Keep three copies of masters—working drive, backup drive, off-site—and verify them once a year by opening a random file. When a relative asks for a colorized version, export from the master, not from the only copy on your laptop desktop." },
    ],
  },
  {
    slug: "cabinet-card-clues-for-genealogy",
    date: "2026-12-18",
    title: "Cabinet Cards: Genealogy Clues on the Mount and Imprint",
    description:
      "Use cabinet card size, studio imprints, card stock colour and props to narrow a date range and find cousins in city directories.",
    utm: "cabinet_card",
    ctaTitle: "Colour needs a date range",
    ctaBody:
      "Knowing whether a portrait sits in the 1880s or 1905 keeps uniform and dress colours plausible when you colorize.",
    sections: [
      { t: "p", html: "Cabinet cards are portrait prints mounted on thick card about 4¼ × 6½ inches. They dominated studio photography from the 1870s until postcard portraits took over. The mount is a datable object: printers sold cards with pre-printed backs, photographers added foil stamps, and customers wrote genealogical gold on the reverse." },
      { t: "h2", html: "Front-of-mount cues" },
      { t: "ul", items: [
        "<strong>Bevelled edges and rounded corners</strong> became common in the 1880s; square corners lean earlier.",
        "<strong>Studio name printed on the front</strong> below the oval opening—note spelling variants for directory searches.",
        "<strong>Props</strong> such as posing chairs with iron scrollwork, faux balustrades or painted columns appear in catalog ads dated by year.",
        "<strong>Card stock colour</strong> drifted from cream to dark burgundy and green borders in the 1890s fashion cycle.",
      ]},
      { t: "h2", html: "Read the back like a document" },
      { t: "p", html: "Flip every cabinet card even if the front is anonymous. Look for a full studio address, a list of branch towns, medallions from exhibitions, or a printer’s logo in the corner of the card blank. Compare that layout to dated examples in local historical society blogs. A change from “Deposé” borders to Art Nouveau lettering can squeeze a ten-year range." },
      { t: "h2", html: "Cross-check city directories" },
      { t: "ol", items: [
        "Search the photographer’s surname plus town in trade directories near the suspected decade.",
        "Note street number changes—moving from 12 Main to 48 Main is a timeline anchor.",
        "Check obituaries of the proprietor; studios often renamed when sold.",
        "If the surname is common, use a middle initial from the imprint.",
      ]},
      { t: "h2", html: "Clothing versus card fashion" },
      { t: "p", html: "Do not let a wide sleeve or high collar override the mount when they disagree. Rural clients wore older styles, but the card blank itself was ordered that week from a supplier. When clothing says 1895 and the card stock says 1882, trust the mount for the portrait sitting and treat clothing as “possibly older garments.”" },
      { t: "h2", html: "Digitizing both sides" },
      { t: "p", html: "Scan front and back at the same resolution in one session. If the back is dark brown ink on burgundy card, use raking light with a phone to reveal blind-embossed stamps, then combine exposures in software. Crop loosely so future researchers see the full mount, not just the oval portrait." },
      { t: "h2", html: "Logging for your family tree software" },
      { t: "p", html: "Attach the scan to each identified person, but also create a source citation for the studio: name, address, years in business, repository where you verified it. Future you will forget which directory proved the date. A one-line citation prevents repeating the search and documents why you rejected an incorrect decade." },
    ],
  },
  {
    slug: "history-of-hand-colored-photographs",
    date: "2026-12-19",
    title: "A Short History of Hand-Colored Photographs Before Digital Colorization",
    description:
      "How portrait painters applied oils and dyes to albumen prints, why colors varied by studio, and what that means for interpreting AI color today.",
    utm: "hand_color_history",
    ctaTitle: "Hand color and AI color are both interpretations",
    ctaBody:
      "If your archive includes a tinted print, treat it as one opinion—not ground truth—for uniforms, cheeks and sky.",
    sections: [
      { t: "p", html: "Before pixels, color on photographs came from human hands. Tinting could mean a blush on cheeks, a gold wash on jewelry, or fully painted skies on scenic views. Studios advertised “water colors on photographs” well into the twentieth century. Knowing that history keeps you from assuming a black-and-white negative ever contained the same hues you see on a later painted print." },
      { t: "h2", html: "Early tints on daguerreotypes and ambrotypes" },
      { t: "p", html: "Delicate transparent dyes were applied to cheeks, lips and jewelry on metal and glass portraits. Because the base image was monochrome, artists improvised flesh tones. The same sitter might look pink in one town and olive in another depending on the studio’s recipe. Always scan both tinted areas and untouched emulsion when documenting an heirloom." },
      { t: "h2", html: "Albumen prints and lantern slides" },
      { t: "p", html: "Mass-produced albumen prints accepted transparent watercolors well; scenic companies sold hand-painted tourist views. Projectionists tinted glass lantern slides for lectures, often with bold opaque paints for impact in a dark hall. These traditions emphasized drama, not forensic accuracy—reds were redder than life so audiences could read faces from the back row." },
      { t: "h2", html: "Materials studios used" },
      { t: "ul", items: [
        "<strong>Marshall’s Photo Oils</strong> and similar sets sold to both professionals and hobbyists mid-century.",
        "<strong>Dyes applied with cotton swabs</strong> on glossy RC prints after home processing in the 1960s.",
        "<strong>Airbrushing</strong> on graduation portraits, smoothing skin while adding blue eyes.",
        "<strong>Crayon enlargements</strong> where an artist drew on textured paper enlarged from a small negative—part drawing, part photograph.",
      ]},
      { t: "h2", html: "Why colors do not match reality" },
      { t: "p", html: "Hand color followed fashion and client requests. A bride might ask for a dress painted ivory even if the fabric was ecru. Military studio portraits sometimes received generic blue coats regardless of regiment facing colours. When you later colorize the underlying black-and-white scan, you are adding another interpretive layer, not recovering a single true palette." },
      { t: "h2", html: "Document what is original to the object" },
      { t: "ol", items: [
        "Photograph the front under raking light to see brush texture.",
        "Note flaking dye separately from scratches in the emulsion.",
        "If only part of a print was tinted, record which areas are mechanical grey tone.",
        "Store painted prints flat with interleaving; oils can stick to plastic.",
      ]},
      { t: "h2", html: "Using history in modern workflows" },
      { t: "p", html: "When a relative says “Grandma’s photo was always in color,” clarify whether they mean a painted print, a later reprint from a color negative, or a memory of the dress itself. Each source belongs in your citation notes. AI colorization should cite the scan of the untouched black-and-white separation when one exists, keeping painted versions labelled as historic interpretation." },
    ],
  },
  {
    slug: "read-vintage-photo-studio-backmarks",
    date: "2026-12-20",
    title: "How to Read Vintage Photo Studio Stamps and Backmarks",
    description:
      "Decode photographer names, addresses, plate patents and stock logos on the backs of cartes de visite, cabinet cards and postcards.",
    utm: "studio_backmarks",
    ctaTitle: "Studio research narrows color choices",
    ctaBody:
      "Regional studios often reused painted backdrops; once you know the town, local history groups may have colour references.",
    sections: [
      { t: "p", html: "The back of a nineteenth-century portrait is a business card pressed into cardboard. Printers sold prefilled mounts with ornate typography; photographers over-stamped their details in ink or foil. Reading those marks is a skill separate from identifying faces. Done carefully, you turn a surname into a dated address usable in fire insurance maps and newspapers." },
      { t: "h2", html: "Types of marks you will see" },
      { t: "ul", items: [
        "<strong>Printed back designs</strong> from paper mills—look for patent dates in tiny type along the border.",
        "<strong>Rubber-stamped imprints</strong> with adjustable dates; month/day wheels appear on press stamps.",
        "<strong>Blind embossing</strong> pressed without ink—tilt under a lamp to read.",
        "<strong>Pencil prices</strong> such as “3 for 25c” that show promotional sittings.",
      ]},
      { t: "h2", html: "Translate abbreviations" },
      { t: "p", html: "“Opposite the courthouse” or “2nd door above the pharmacy” locates a studio on a historic map. Latin phrases and “Successor to …” lines indicate a change of ownership. Patents like “CDS” on mounts reference card dimensions standardized in the 1860s. If a back mentions a specific carnival or expo pavilion, search newspapers from that fair year." },
      { t: "h2", html: "Match fonts to suppliers" },
      { t: "p", html: "Collectors compare back designs in reference books and online galleries. A wreath-and-anchor layout might appear only between 1878 and 1884 from one Midwestern supplier. You do not need the book on day one—save a high-resolution scan and post it to a genealogy forum with measurements of the card blank." },
      { t: "h2", html: "Work from large type to small" },
      { t: "ol", items: [
        "Transcribe every line exactly, including punctuation.",
        "Search photographer surname + town + “photographer.”",
        "Add street numbers to map sites or fire insurance layers.",
        "Check city business licences if available online.",
        "Record dead ends so you do not repeat the same search.",
      ]},
      { t: "h2", html: "When backs are blank" },
      { t: "p", html: "Blank backs still carry scissors-trim marks, adhesive from albums, or tax stamps that narrow country and decade. Compare paper colour and thickness to a dated card from the same box. Sometimes the front imprint is enough—”J. Rivera, La Habana” anchors Caribbean context even when the reverse is plain." },
      { t: "h2", html: "Preserve backs while scanning" },
      { t: "p", html: "Never sand or bleach foxing to “pretty up” a mount. Scan backs at the same bit depth as fronts. If ink is loose, photograph instead of pressing flat. Your archive should let a stranger reconstruct your reasoning from images alone, without handling the original card again." },
    ],
  },
  {
    slug: "digitize-daguerreotypes-safely",
    date: "2026-12-21",
    title: "How to Digitize Daguerreotypes Without Harming the Silver Plate",
    description:
      "Copy daguerreotypes with controlled reflection, case photography and exposure bracketing—avoid touching the mirror-like surface.",
    utm: "dag_digitize",
    ctaTitle: "Reflection control helps any colorization attempt",
    ctaBody:
      "Daguerreotypes are monochrome; software still benefits from a neutral, glare-free capture of facial detail.",
    sections: [
      { t: "p", html: "A daguerreotype is a photograph on a polished silver-coated copper plate. It behaves like a mirror: tilt it and the image inverts tonally while your ceiling lights appear as hot spots. Attempting to “wipe” tarnish or fingerprints often removes the image layer permanently. Digitization should be contact-free whenever possible." },
      { t: "h2", html: "Understand the package" },
      { t: "p", html: "Most plates live in a hinged case with a brass mat and cover glass. Dirt may sit on the glass, not the plate. Never open a case that is sealed with tape or flaking leather without consulting a conservator—opening can shatter brittle glass onto the plate. Photograph the closed case first, then document the condition of each layer if you safely remove the mat." },
      { t: "h2", html: "Lighting for mirror surfaces" },
      { t: "ul", items: [
        "Use two diffuse light sources at 45 degrees to the plate, not an on-camera flash.",
        "Wear dark clothing to reduce your reflection in the silver.",
        "Block windows; daylight moves and changes specular highlights between exposures.",
        "A black funnel or rubber lens hood close to the glass cuts reflections.",
      ]},
      { t: "h2", html: "Camera settings" },
      { t: "p", html: "Mount the camera on a tripod parallel to the case. Shoot raw if available. Bracket exposure: one frame for highlight detail on cheeks, another for depth in shadows. Combine stacks only if alignment is perfect; otherwise pick the most legible single frame. Focus on the eyes even if the mat edge softens." },
      { t: "h2", html: "When flatbed scanning is acceptable" },
      { t: "p", html: "Remove the plate from the case only if it is loose and the conservator approves. Place anti-newton glass over the plate without pressure points. Scanning still risks Newton rings; photography is usually safer. If you must scan, one light pass—no repeated scans that heat the metal." },
      { t: "h2", html: "Post-processing ethics" },
      { t: "p", html: "Gently adjust contrast to reveal the sitter; do not paint colours onto a daguerreotype scan and claim it as historical fact. Note tarnish halos and hand-tinted spots in metadata. Store the case horizontal with the glass side up, supported so the hinge does not bear the weight." },
      { t: "h2", html: "Catalog details unique to daguerreotypes" },
      { t: "p", html: "Record plate size (whole, half, sixth plate), case motif, and whether the plate seals with a paper tape. Include a scale ruler in one conservation photo. These details help appraisers and cousins alike, and they prevent future handlers from flexing the plate thinking it is a thin tintype." },
    ],
  },
  {
    slug: "real-photo-postcards-in-family-archives",
    date: "2026-12-22",
    title: "Real Photo Postcards in Family Archives: Dating and Scanning",
    description:
      "Separate real-photo postcards from lithographed cards, use stamp boxes and postage rules, and scan postal history with the image.",
    utm: "rpcc_guide",
    ctaTitle: "Street scenes colorize well from sharp postcards",
    ctaBody:
      "Shop signs and brick tones become readable when the scan preserves fine grain from the contact print.",
    sections: [
      { t: "p", html: "Real-photo postcards (often called RPPCs) are photographs printed on postcard stock, sometimes one-offs from a traveler’s negative. They carry family trips, parades, fires and storefronts. Because the front looks like any other postcard, beginners miss the tell-tale photographic grain that separates them from mass lithography." },
      { t: "h2", html: "Visual differences from printed cards" },
      { t: "ul", items: [
        "<strong>Grain under magnification</strong>—silver particles in emulsion, not dot screens.",
        "<strong>Soft edges</strong> where the negative mask was smaller than the card.",
        "<strong>Studio retouching</strong> on faces but not on sky, typical of small-town photographers.",
        "<strong>Handwritten titles</strong> in white or black ink directly on the emulsion.",
      ]},
      { t: "h2", html: "Back layouts and postal rules" },
      { t: "p", html: "In the United States, a divided back with a line between message and address generally means 1907 or later. “Place stamp here” boxes changed shape over decades; collectors use those micro-differences. Postmarks beat guesses—if the card mailed in 1912, the scene cannot be later than that year unless someone reused an old card." },
      { t: "h2", html: "Stamp box initials" },
      { t: "p", html: "Photographers ordered postcard stock with their names in the stamp square: “AZO”, “VELOX”, “KRUXO” and many others. Each brand changed border designs over time. Match your box mark to a reference chart to tighten a decade, then confirm with clothing and vehicles in the scene." },
      { t: "h2", html: "Scanning without losing postage evidence" },
      { t: "ol", items: [
        "Scan front and back as separate masters at 600 dpi minimum.",
        "Include perforated stamp remnants and cancellation ink.",
        "If tape holds the stamp, photograph at an angle instead of peeling.",
        "Note album adhesive on corners in metadata—do not scrape it off.",
      ]},
      { t: "h2", html: "Genealogy uses beyond pretty pictures" },
      { t: "p", html: "RPPCs document migrations: a cousin writing “this is our new Main Street store” ties an address to a year. Pair the card with city directories to see if the business lasted. Share scans with local historical societies; they may identify buildings demolished before your family’s oral history began." },
    { t: "h2", html: "Storage" },
    { t: "p", html: "Keep postcards in archival sleeves sized to 3½ × 5½ inches or the larger continental format. Store upright like a filing system so edges do not bend. High humidity can stick inked messages to plastic—paper envelopes breathe better for long-term boxes. Label sleeves with postmark year when known so you sort travel albums chronologically without flipping every card." },
    ],
  },
  {
    slug: "dpi-settings-for-scanning-vintage-prints",
    date: "2026-12-23",
    title: "Choosing DPI When Scanning Vintage Prints and Snapshots",
    description:
      "Match dpi to print size and end use: genealogy viewing, restoration, and colorization preview—without multi-gigabyte files you will never open.",
    utm: "dpi_guide",
    ctaTitle: "Right-sized scans upload faster",
    ctaBody:
      "The Colorize Old preview accepts practical file sizes; start from a sharp 600 dpi master for snapshots.",
    sections: [
      { t: "p", html: "Dpi is dots per inch at scan time, not a quality slider you can add later. Too low and fine eyelashes turn to mush; too high and you magnify film grain while creating terabytes nobody backs up. Vintage prints reward a simple decision tree based on physical size and what you plan to do with the file." },
      { t: "h2", html: "Start with the longest edge" },
      { t: "p", html: "Measure the print, not the scanner bed. A 3 × 4 inch snapshot at 600 dpi becomes roughly 1800 × 2400 pixels—enough for a screen slideshow and moderate crops. Wallet-sized proofs need 1200 dpi if you might enlarge to an 8 × 10 keepsake. Poster-sized enlargements from tiny negatives are a job for professional drum scans, not a consumer flatbed." },
      { t: "h2", html: "Suggested targets" },
      { t: "ul", items: [
        "<strong>8 × 10 inch or larger prints:</strong> 400–600 dpi for family use.",
        "<strong>Snapshot era (3½ × 5):</strong> 600 dpi default; 1200 for damaged emulsion you must retouch.",
        "<strong>Carte de visite / cabinet card:</strong> 600–800 dpi to capture embossing on mounts.",
        "<strong>35 mm film negatives:</strong> 2400–3200 dpi on dedicated film scanners.",
      ]},
      { t: "h2", html: "Color depth and file formats" },
      { t: "p", html: "Use 48-bit colour scanning for black-and-white prints; the extra data helps separate foxing from image tone. Save masters as TIFF or PNG without lossy compression. Export JPEG copies for email. Keep version suffixes explicit: <code>-master.tif</code>, <code>-restored.tif</code>, <code>-colorized.jpg</code>." },
      { t: "h2", html: "When to rescan" },
      { t: "ol", items: [
        "You cropped more than 30% for a project and need more pixels.",
        "Dust removal tools smear because the grain pattern is too coarse.",
        "You upgraded to a scanner with better dynamic range for faded prints.",
        "Infrared cleaning becomes available for colour prints with stains.",
      ]},
      { t: "h2", html: "Downsampling for web upload" },
      { t: "p", html: "Colorization previews do not need archival dpi; they need accurate tone. Downsample with a proper resampling algorithm, then sharpen lightly on a duplicate layer. Never upload the only master copy to any online tool—keep the high-resolution file local and backed up." },
      { t: "h2", html: "Document your choices" },
      { t: "p", html: "Write dpi, bit depth and scanner model in the file metadata or a sidecar text file. Cousins retracing your work should know whether pixels are real or interpolated. Consistency matters when you merge dozens of scans into a book: mixed dpi shows as jittery page layouts." },
    ],
  },
  {
    slug: "colorizing-old-military-photos-what-to-expect",
    date: "2026-12-24",
    title: "Colorizing Old Military Photos: What to Expect From the Uniforms",
    description:
      "Use regiment history, rank insignia and dated manuals before trusting AI color on uniforms, ribbons and equipment in family service portraits.",
    utm: "military_color",
    ctaTitle: "Try color on a sharp scan, then compare references",
    ctaBody:
      "Upload one portrait free to see how the model handles wool texture and medals before spending credits on an album.",
    sections: [
      { t: "p", html: "Military portraits tempt everyone to ask for “the right uniform color.” Automatic colorization guesses from grayscale values and training data; it cannot read unit flashes off a shoulder unless you research them separately. Treat AI output as a conversation starter with veterans and historians, not a restoration of government-issue dye lots." },
      { t: "h2", html: "Start with identification, not hue" },
      { t: "ul", items: [
        "Read collar devices, cap badges and shoulder titles before changing colors.",
        "Compare ribbon racks to period award charts; count stripes for wounds or service.",
        "Note whether the photo is studio dress uniform or field kit—fabrics differ.",
        "Check whether insignia are mirrored because of copying from a print negative.",
      ]},
      { t: "h2", html: "Common pitfalls in AI color" },
      { t: "p", html: "Models often push khaki toward green or navy toward pure black. Medals become gold blobs without enamel separation. Wool greatcoats pick up random burgundy shadows. Rank chevrons blur. Fix strategy: note mistakes in captions, then adjust manually in an editor or accept a restrained monochrome treatment that honors the original print." },
      { t: "h2", html: "Reliable reference sources" },
      { t: "ol", items: [
        "Official uniform regulations for the service branch and year you established from dating clues.",
        "Museum collections with accession photos of actual garments.",
        "Unit histories published by veteran associations—verify reprints against primary photos.",
        "Colour photography from the same conflict era, knowing dyes faded differently.",
      ]},
      { t: "h2", html: "Ethics and family sensitivity" },
      { t: "p", html: "Service records can include trauma your relative never discussed. Sharing colorized portraits publicly may reveal branch or unit sooner than the person wished. Ask living descendants before posting. For missing persons of war, gentle color on a formal portrait can humanize without turning the image into meme fodder—keep captions respectful and sourced." },
      { t: "h2", html: "Workflow that keeps provenance" },
      { t: "p", html: "Save the untouched scan, the AI color preview, and any manual recolor as separate files. Write which references you used for each uniform element. When a cousin disagrees, you can revisit the master instead of fighting over a single flattened JPEG." },
      { t: "h2", html: "When black-and-white is the better choice" },
      { t: "p", html: "If insignia are unreadable or the print is heavily retouched, present the grey image with a short research note instead of simulated colour. A clear monochrome scan plus your dating paragraph often teaches more than a flashy but wrong palette." },
    ],
  },
];

if (!fs.existsSync(DRAFTS)) fs.mkdirSync(DRAFTS);

const report = [];
const draftsOnly = process.argv.includes("--drafts-only");

for (const p of POSTS) {
  const sections = [
    ...p.sections,
    ...(BOOSTERS[p.slug] || []),
    ...(LENGTH_PAD[p.slug] || []),
    ...(SUBSTANTIVE_PAD[p.slug] || []),
  ];
  const html = article({ ...p, sections });
  const words = wc(html);
  const file = path.join(DRAFTS, `${p.slug}.html`);
  fs.writeFileSync(file, html);
  report.push({ slug: p.slug, date: p.date, words });
  const substantive = article({ ...p, sections })
    .replace(/<div class="card">[\s\S]*?<\/div>/, " ")
    .replace(/<footer>[\s\S]*?<\/footer>/, " ")
    .replace(/<p class="muted"><strong>Related:[\s\S]*?<\/p>/, " ")
    .replace(/<p class="muted"><a href="\/">[\s\S]*?<\/p>/, " ")
    .replace(/<p class="muted">Published[\s\S]*?<\/p>/, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  if (substantive < 800 || words > 1200) {
    console.error(
      `word count out of range for ${p.slug}: full=${words} substantive=${substantive} (need substantive 800+, full <=1200)`,
    );
    process.exit(1);
  }
  if (!draftsOnly) {
    execSync(`node scripts/add-post.mjs "${file}" "${p.slug}" "${p.date}"`, { cwd: ROOT, stdio: "inherit" });
  }
}

console.log(JSON.stringify({ ok: true, queued: report }, null, 2));