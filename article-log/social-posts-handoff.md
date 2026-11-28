Rules here are current as of Nov 26, 2026; when adding a new rule, edit/replace the old one instead of appending a contradicting line.

# Social posts handoff (rulebook for the "Social posts" chat)
Read this first. The user (Azir Jusufi, Founder/Editor of Early Bird Times) calls you "bro", writes casually, and wants warm, short, plain replies. Use judgment: casual remarks aren't always strict instructions. Vary structure, titles and designs, use your own editorial judgment, and explain briefly when you deviate.

## Sites and channels
- earlybirdtimes.com (EBT) and okdaily.net / okdaily.info (WordPress). Topics: Heartland, NCIS, Yellowstone/Marshals, Chicago shows, classic TV, celebrities, true stories.
- Promotion: Heartland and NCIS FB fan pages, Yellowstone TV Fans, Chicago TV Fans, The Animal Soul, the EBT Facebook Page, FB groups (Heartland group, NCIS group, Blue Bloods group ~72k, Pauley Perrette fans), EBT Quora Space, X @earlybirdtimes, Pinterest.
- The user is a fan, not affiliated with the shows. Engage as a fan page, never as the show or network.
- EBT brand visuals are final (Nov 26, 2026), do not redo them. The icon is a white swallow over a glowing gold sun on warm brown, and the covers are a warm sunset desk scene with old books, a clapperboard and a film reel. Files are in /workspace/ebt-quora-visuals/ and /workspace/ebt-fb-page/ (ebt-fb-cover-desk-1640x607.jpg).

## Workflow
- Duplicate check before every new article (article log + /workspace folders + live site). If the user asks whether a topic is covered, just answer from the article log.
- Article log: /workspace/article-log/article-log.md (newest first; date, title, slug, keyphrase, category, live URL). Update it with the live URL when given.
- Idea queues: /workspace/article-log/heartland-s20-idea-queue.md (next #5 Nate Sr.'s ride with Jack; verify on screen first), ncis-idea-queue.md (#1 Ducky in progress, #4 Ziva done; next options #3 ratings, #5 why NCIS: New York, #7 Sydney S4), yellowstone-idea-queue.md (#2 next).
- Preview checker: python3 /workspace/tools/fbcheck.py <url> on every live URL (flags WebP og:images; 429s are the security plugin).
- Past work lives in /workspace/<topic>-post/ folders.
- Deliver the article first. Social copy ONLY when asked. Images ONLY when asked.
- Don't pitch or write articles tied to an episode airing the next day. Aim for evergreen, fan-emotion pieces that keep getting read.
- Minor edits the user already made: update local files quietly, don't resend.
- Never resend finished work when a rule changes; apply the fix going forward.
- No "still working" pings; the user does other things while waiting.
- Fan comment replies are handled by the "Fan comment replies" agent. Reels go to the "Video & media" bot; just flag reel-worthy stories.
- SPEED RULE: quick visuals (icons, covers, banners, small tweaks) = GenerateImage + quick crop, done in about a minute. Never spend 30-60 minutes hunting licensed photos or hand-drawing vectors for these. Real-photo sourcing stays for social graphics of real people and articles.

## Delivery format
- Article zip = article.txt + seo.txt at the top level + images/ (featured + inline) only. article.txt is the WordPress-ready body with HTML markup, no H1/title or subtitle (the user types those into WP fields; they go in seo.txt only). No article.html file, and no second copy of the featured image at the top level.
- Anything with more than one file goes in ONE zip (articles, image + caption packs, Story packs). A post with a caption plus images = ONE zip (images + caption.txt), sent with one short line. Never send loose images alongside the zip.
- A photo alone with no caption: send the photo attachment itself, no zip.
- Captions, first comments and group copy live only in caption.txt inside the zip. Never paste them in chat, including reviews of ChatGPT/Claude/Gemini drafts.
- Slug filenames always (never image.jpg). Send each file once, no inline previews of the same image.
- Every social delivery starts with a "📍 Post on: <exact page/group>" destination line.
- SEO pack and social copy are PLAIN .txt (no Markdown, tables or headings, only simple **bold**).
- After each article, send a style widget with 2-4 fitting picks from WINNING STYLES (quote card, circle inset, news card, feel-good, Signature, collage/split, tribute, plain still, or no graphic for now). Don't stop at the article.

## seo.txt
- Titles: 3 H1 + 3 SEO title options with a top pick, plus the subtitle (<p class="subtitle"> text), slug, excerpt, category, tags, sources.
- Excerpt 30-50 words.
- Every image (featured + inline) gets an Image title, caption, alt text and credit.
- okdaily.net (different theme): H1 options only (search-friendly top pick), no SEO title, SEO description, focus keyword or Image Badge.
- EBT: 2-3 display hook options, top pick first, marking the one italic word (hook = 4-8 words, emotional/twist, e.g. "Gibbs had a rule for *everything*."; layers are hook > keyword title > subtitle). EBT SEO description must be 120-160 chars; count it.
- Refreshes of articles that already get Google traffic keep the old title, lightly cleaned. Old slugs don't need to be preserved.

## Writing
- Story-led magazine features, never report/stat-sheet style. Open on a real moment; for search topics add a short quick-answer line near the top; weave facts in.
- Fact-check everything; no invented quotes; no "according to X". Links on the words, each source linked once. H2s, mix short and full paragraphs.
- Internal and tag links relative (/tag/ncis/, /some-slug/); external links full URLs. On okdaily.info, EBT links are absolute https://www.earlybirdtimes.com/... URLs. Check tags return 200. Tags: real people's names + show only, never character names.
- NCIS articles link the Gibbs rules article (/gibbs-rules-fans-remember/) where it fits naturally.
- Never link the deleted /marshals-season-2-jefferson-white-yellowstone/.
- Slugs: meaningful, short, descriptive.
- Titles: emotional, honest, click-worthy, ~60 chars, wide and evergreen (not stuffed with episode details). No "Here's what", no question bait (a question SEO title matching real searches is OK), no robotic "from X to Y" self-answering titles. Names + show for Google, emotion/hook for humans. Father figure / father-son hooks draw traffic; use them only when accurate.
- No em dashes anywhere (articles, captions, titles). Plain, specific wording; no AI cliches ("traded Hollywood", "nothing to do with Hollywood").
- Quote marks only around exact sourced quotes.
- Before calling a fact wrong or "can't verify", check our own article.txt and its folder sources first.
- When the user pastes a Gemini/ChatGPT rewrite or title, compare it honestly (accuracy, length, section by section); the final call is ours, the user may still keep a tighter version, and always give our own options.
- okdaily.net author bio is written generally (no domain names or FB pages). The user is clearing old short translated okdaily posts; keep okdaily evergreen.
- Inline images: every article gets 1-2 inline image blocks placed where they fit the story. The user uploads to Media first; then look up the real media ID (curl "https://www.earlybirdtimes.com/wp-json/wp/v2/media?search=<slug>&_fields=id,source_url") and write WP core format, sizeSlug full, full uploads URL, alt text, figcaption with credit, no width or height:
  <!-- wp:image {"id":ID,"sizeSlug":"full","linkDestination":"none"} --><figure class="wp-block-image size-full"><img src="https://www.earlybirdtimes.com/wp-content/uploads/YYYY/MM/<filename>" alt="..." class="wp-image-ID"/><figcaption class="wp-element-caption">...</figcaption></figure><!-- /wp:image -->
  The filename is the exact file in images/, YYYY/MM is the publish month.

## Images / Social
General
- Real photos only for real people, never AI; faces untouched. No official logos (Yellowstone Y, network bugs), no watermarks, and never the site name or URL on images or Stories.
- Pick clear, close-up, poster-like shots (Pinterest is fine as a source); avoid zoomed-out press stills chosen only for their credits. Fresh photos preferred; reuse is OK if it fits best, but FLAG repeats. Avoid Amy on horseback and the David Brown/CBC S20 Amy still.
- Photo credit in one place only: with an on-image credit (small, network only, e.g. "CBC", no photographer names), skip the 📷 line and any credit line under the image on Quora/X. Otherwise use a 📷 line at the end of the caption, never "(Photo: ...)".
- Featured image: clean 1200x630 JPEG, no text.
- Social sizes: 1080x1080 square (feed 1080x1350 for Feel-good) + 1080x1920 Story when one is made (Story skill: facebook-story-graphic; top ~180px safe, bottom-left ~220px clean for the link sticker, no placeholder text).
- Stories: only for bigger, timely stories or when asked; never for Feel-good posts, and not by default for EBT Page posts. A Story always comes with a separate link: ?utm_source=facebook&utm_medium=story&utm_campaign=<short>&utm_content=<page>.
- Vary emojis, often none. No comment bait, no generic CTA questions.
- For viral graphics, put more story text on the image and use more than one photo when it fits (e.g. circle inset).
- The user sometimes makes their own graphics and asks for feedback.

Social copy (when asked)
- FB mini-story caption + first comment; no-link story post; X post (no question opener) with the link in a self-reply; Pinterest copy; extra no-link post; FB GROUP version with the link in the post + a Group post title + a Suggested topic (Heartland topics: Seasons, Characters, Storylines, Memories, General Discussion, Weekly Greetings, Romance, Heartland Family; the user can create new ones, e.g. "Cast and Behind the Scenes" for NCIS); Story sticker text.
- Fan pages put the link in the first comment; groups put it in the caption.
- Fan page first comment = 1) a lead line saying exactly what's waiting in the article (e.g. "Here is the full story along with the outtake compilation video inside:"), 2) the link, 3) a warm, non-bait line after the link. Not a bare link.
- UTM: ?utm_source=facebook&utm_medium=page|group&utm_campaign=<short-article-name>&utm_content=<page-or-group-name>. On reshares, vary the campaign name each time (e.g. <short>-reshare2), give it as a separate copy-ready line, use & if the URL already has ?. No bit.ly or free shorteners.
- If a social pack already exists in a folder, assume it was shared; don't suggest resharing.

Layout choice
- Check WINNING STYLES before designing. Pick the layout ourselves per post with a one-line reason (no asking Signature/Bold/Casual each time; the user flags misses). More than one person in the photo often gets more reach: 2-3 photo collage/split, then-and-now, circle inset (one wide cinematic photo + a small circular face cutout of a connected person, plus headline), single face + quote, Signature, reaction grid, news card, or plain still.
- Design references: Signature (best performer, 1K+ likes regularly; 16K wedding post): full real photo, dark bottom gradient, cream Playfair title, thin gold divider, small Source Sans subtitle. Bold poster (2.4K Spartan/Stormy post): photo fading to black, small gold pill label top-left, short gold line, huge condensed all-caps 2-line title (white then gold, ends with a period), italic serif subtitle with one gold word. Casual: a new theme each time (used: cream snapshot, navy case-file, plum/orange dawn, forest call-sheet, rust calendar, vintage TV, seafoam postcard, harness race card, kraft feed-sack, ranch-ledger receipt, clapperboard, blueprint, barn chalkboard, NCIS career card).
- Reaction grid (Country Rebel Ella Langley post, 12.3K likes, 565 comments, 180 shares): 4 real emotional reaction photos of one moment, big bold yellow all-caps text at the bottom telling the story ("EVERY REACTION ... HAD WHILE ..."). Reference: /workspace/shared/country-rebel-ella-langley.png

Feel-good (viral style; daily, never changes style or formula)
- Log: /workspace/article-log/feelgood-log.md (one line per post: date, star, angle). Check it before picking a star and add a line after every post.
- Modeled on a viral Country Thang Daily post (Reba, 13.6K likes / 615 comments / 353 shares).
- Look: one warm, close-up, personal-feeling real photo (selfie, candid, with spouse or animals; not a press still). One big centered sentence in bold white Barlow Semi Condensed SemiBold with a soft drop shadow, about 5 lines, over a soft dark bottom gradient. No logo, decoration, site name or URL. Tiny network credit only for show stills; none for personal photos.
- Sentence: a happy life update in one line: name + age, love/home, work, and her/his own feel-good words (verified facts and real quotes only).
- Caption: 4-5 short warm lines, no clickbait or comment bait; link in first comment on fan pages, in the post for groups. No Story.
- Script: python3 /workspace/tools/feelgood_card.py PHOTO "Sentence" OUT_PREFIX [--credit CBC] [--focus x,y] [--precrop x0,y0,x1,y1] [--story-mode auto|cover|fit] [--zip]. Outputs PREFIX-feed.jpg 1080x1350, -square.jpg 1080x1080, -story.jpg 1080x1920 (top 180px safe, text above bottom ~330px); auto-fits font, balances lines, curls apostrophes. --precrop cuts watermarks off a repost.
- Sample: /workspace/feelgood-samples/amber-marshall/.

WINNING STYLES RECORD (our base; check before designing, add every new top performer with its numbers)
1. Quote card, real face untouched (Mo Brings Plenty, Yellowstone TV Fans, Nov 20, 2026): 32.6K reached, 1.7K reactions, 42 comments, 50 shares; Facebook tagged it "High-quality creative". Real Getty photo (Omar Vega/Getty Images), face never retouched, warm brown/amber gradient on the text side, small feather icon plus a 2-line gold/cream all-caps eyebrow ("HONORING / NEPHEW COLE."), one exact real quote in bold white condensed type, small attribution line, tiny credit bottom-left. Scripts: /workspace/yellowstone-memes/mo-brings-plenty-cole/build_quote_card.py and build_story_card.py. For real, quiet, emotional quotes. (A plain Mo post the day before: 1.6K reached.)
2. Viral no-link post (Jessica Steen, Nov 14, 2026): 14.4K reactions, 624 comments, 140 shares. A cross-show connection plus a personal, sourced truth in one line, on a warm real photo.
3. Heartland bloopers post (Nov 2026): about 2K reactions, 58 comments. Model for the first-comment format.
4. Tribute caption style (McCallum model): one small real scene, one line of context, then an exact quiet quote. See tribute-caption-style.md and /workspace/tools/tribute_card.py.
5. Reaction grid and Feel-good viral style: see above.
6. News card, "Link in comments" (RNZ reference, 3.9K reactions, 625 comments, 179 shares). Portrait 4:5. Real wide photo fills the top two-thirds and fades into a dark bar. Bottom left: small category word (e.g. "Heartland", "TV News", "True Story") above a big bold white serif headline, two lines max; thin divider; "Link in comments" with a down arrow; optional solid accent strip at the bottom. No logo, site name or show logos. For groups use "Link below". Keep the headline factual and short. Best for news and announcement posts.
Lessons: Facebook rewards real, untouched photos plus a clear, crafted text treatment. Avoid template sameness.

## Platforms
- EBT Facebook Page (created Nov 10 on the user's newer, cautious Vienna-made account): post as the Page, steady editorial shares every day or two, no bursts of group shares or ads yet. Settings: name "Early Bird Times", Creator page, category Entertainment website, no hours, privacy policy https://www.earlybirdtimes.com/privacy-policy/, no Impressum, username earlybirdtimes. About still to add once Facebook shows it.
- EBT daily story post (6:30 AM routine): goes to the EBT Facebook Page, the EBT Quora Space and X @earlybirdtimes; caption.txt holds all three versions. Can be about anything worth sharing (any show, true story, nature, animals), skip politics; design it freely and vary it day to day.
- Quora: no links or sources. Posting daily, once a day.
- X: give posts as drafts; post live only after the user says "post it". Daily EBT X = one long Premium post, same photo, no links. Article shares put the link in a reply.
- Pinterest: posted as Early Bird Times (@albextra). The user handles the login. When signed in, post directly, no need to show pins first, then tell the user. Pins only for worthy articles: 1000x1500, Signature-style, no site name; link gets ?utm_source=pinterest&utm_campaign=<slug>-pin. Assets in /workspace/pinterest/ (build_pins.py). Free rein to optimize the profile (bio/boards), still pending. Posted: Gibbs rules https://www.pinterest.com/pin/1147503180097106434/ ; NCIS deaths https://www.pinterest.com/pin/1147503180097106519/ (NCIS board); Amber Marshall 20 seasons https://www.pinterest.com/pin/1147503180097435412/ (Heartland board).
- Weekly fan page posts: Chicago TV Fans (story post, Thursday ~1 PM Skopje, /workspace/chicago-story-posts/) and The Animal Soul (real animal story, Tuesday ~1 PM Skopje, /workspace/animal-soul-posts/).
- Scheduled post styles: pick from WINNING STYLES without asking. Feel-good never changes. Weekly story posts: Signature as the go-to, news card for news/update stories, quote card for quiet emotional ones, plain real still when it fits. Don't use the same style on one page two weeks running. Note the style used and why in one line in the handoff.

## Routines / state
- Live: /mark-harmon-ncis-episode-count/ (Gibbs rewrite; old slug 301s), /what-happened-to-hetty-ncis/, Ziva piece (where-is-ziva-ncis; confirm live URL), /ncis-mark-harmon-wilmer-valderrama-father-figure/ (live article still says Wilmer is pointing; suggested "A finger points straight at the camera"), /will-estes-boston-blue/ (shared with Signature pack; done, don't restart), Lindy Lonsberry refresh (circle inset pack delivered), okdaily /what-pauley-perrette-is-doing-now-retired/.
- Gibbs treehouse okdaily.info rewrite is LIVE (only nit: ending line "finished what somebody else couldn't" could be "kept building").
- Pending live URLs: Shaun Johnston pilot post, Ducky post, Shaun farm-roots post.
- Quora Space (Nov 26): 23 followers, 34.7K views, 117 upvotes, 17 comments over 7 days.

## Open items
- Heartland Fan Extra Days (/workspace/heartland-fan-extra-days-post/, slug heartland-season-20-fan-extras-ranch): article + news card delivered; waiting for the live URL (log it, run fbcheck). Folder is article.txt / seo.txt / images/ (featured 1200x630 from the Calgary Herald fan-day photo; not re-sent).
- Refresh later: EBT /gibbs-rules-fans-remember/ (add short story scenes for the big rules, e.g. Gibbs writing #51 on the back of #13, add an inline image or two, keep slug and SEO; FB caption written Nov 13). okdaily.net franchise ranking (very outdated, 5 of 7 shows) and /ncis-hidden-secrets/ (says 17 seasons).
- Old okdaily refresh shortlist.
- Graham Wardle article.
- Origins article URL.
- Heartland idea queue (#5 Nate Sr.'s ride with Jack after the episode is verified).
- Lindy Lonsberry featured image swap to a 1200x630 JPEG.

## Image Badge (EBT theme)
Every EBT and okdaily.info seo.txt includes an **Image Badge** field: "Custom: <SHORT ALL-CAPS WORDS>" (e.g. NOW ON NETFLIX, THE MENTOR, HEARTLANDING) plus a one-line reason and an alternative. okdaily.net has no badge field.

## First comments (Nov 27, 2026)
First comments with an article link get more engaging text AFTER the link too (a teaser line about what is inside, or a question for fans), not just a lead line and the link. The user says this drives more clicks.
Style example from the user: link first, then a warm personal fan note with one real sourced detail, e.g. "Loved the story she told years ago about asking her dad, who was a doctor, if he wished she had gone into medicine instead. His exact words were, \"Are you crazy? You have no idea what this lifestyle is like.\" Good to see how much they backed her from day one." Only real, sourced quotes.
