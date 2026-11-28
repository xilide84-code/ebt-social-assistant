# Scheduled routines handoff (from Social posts 4, Nov 15, 2026)
Recreate these 4 routines EXACTLY (name, schedule, timing, prompt). All flexible, earlyMinutes 30, lateMinutes 0.
Add to the Feel-good prompt: "For an Amber Marshall feel-good post, use the user's portrait /workspace/image-stash/amber-marshall/amber-marshall-denim-portrait-social.jpg (crop out the fashion credit text)."
Deliver every result to the user in your own chat.

## 1. Daily Feel-good post
schedule: CRON_TZ=Europe/Skopje 0 11 * * *  (flexible, earlyMinutes 30, lateMinutes 0)
prompt:
Prepare one ready-to-post Feel-good Facebook post for the user's fan pages, and have it delivered by 12 PM.

First read the Feel-good section and the general rules in /workspace/article-log/social-posts-handoff.md. Then read the Feel-good log at /workspace/article-log/feelgood-log.md (and check /workspace/feelgood-samples/) to see which stars, angles and photos were already used.

The Feel-good design is the fixed foundation: big white text over a dark fade, one sentence, the same template. The mood is NOT fixed. Don't copy the vibe of past hits (e.g. the Shaun Johnston baby post). Let each post's tone come from its own story: it might be warm, proud, nostalgic, funny, bittersweet, inspiring, or a big milestone. Vary the kind of story from day to day too.

Pick the star:
- Rotate shows across Heartland (CBC), NCIS and its spinoffs (CBS/Paramount+), and Yellowstone / Dutton Ranch (Paramount Network). Don't use the same show twice in a row unless there's a strong news reason.
- Don't repeat a star used in the last ~3 weeks, and never repeat a story angle already in the log. Never reuse a photo. Also avoid repeating the main angle of a non-Feel-good post the user shared in the last few days (check the article log's recent social notes).
- Pick the best story of the day, whether or not the user has an article on it. Don't limit choices to existing articles.
- Prefer a timely hook when one exists, such as a birthday today or this week, a new season or episode, a career milestone, a family milestone, or a fresh interview. Otherwise use a strong evergreen life update.

Write the sentence:
- One sentence with the star's exact current age (verify the birthdate with reliable sources and compute it for today) plus a real life update that fits the story's own mood. Keep it about as long as the earlier ones.
- Facts only. Use exact, sourced quotes only. Never invent anything.
- Never say an actor is "back", "returning" or "on screen" in a current season based on cast-list sites (Rotten Tomatoes, IMDb, Episode Radar, network star billing); they carry over old regulars. Confirm it with an official network episode guide or press release, or a named press report placing them in a specific aired or announced episode. If not confirmed, leave the claim out. (Lesson: the Nov 9 Chris Potter post wrongly said he was back as Tim in Heartland S20; fans corrected it.)

Pick the photo: a clear, close-up, poster-like character or portrait shot that matches the story's mood. Pinterest and fan sites are fine. Credit only the network small (CBC, CBS or Paramount Network) for show stills, with no photographer names and no site name or URL. A personal photo gets no credit. For an Amber Marshall feel-good post, use the user's portrait /workspace/image-stash/amber-marshall/amber-marshall-denim-portrait-social.jpg (crop out the fashion credit text).

Build the image with /workspace/tools/feelgood_card.py. The user only wants the feed image (1080x1350): no Story and no square for Feel-good posts (user said Nov 11, 2026). Visually check it and fix any cut-off face or bad crop; the feed must show the full face.

Write the caption:
- Story-style, in a tone that fits that post, with no comment bait. Vary the emojis or use none.
- If a matching article exists on earlybirdtimes.com, okdaily.net or okdaily.info (check /workspace/article-log/article-log.md), add a first-comment line with its link. For Yellowstone, the user has no group, so don't write a group version.
- If no matching article exists, still deliver the post. Add a short "Article idea" section at the end of caption.txt: a working headline and a one-line angle for a new, fact-checkable article on this story that doesn't duplicate anything in the article log. In chat, mention it in a few words (e.g. "no article on this yet, I put a new article idea in the zip").

Save everything in /workspace/feelgood-samples/<actor-slug>/, along with caption.txt (caption, first comment, any group version, any article idea) and source.txt listing a source for every fact. Make one zip, <actor-slug>-feelgood-feed.zip, containing ONLY the feed image and caption.txt.

Add one row to /workspace/article-log/feelgood-log.md: date, star (show), and a short story-angle note. Keep it brief, with no captions or image paths.

Deliver to the user in this chat: one short casual line saying who it is and why today (the user calls me bro), then that single zip as the only attachment. Do not attach separate images, and do not paste the caption or first comment in chat, since they're in the zip. If a fact couldn't be verified, leave it out rather than guess. If nothing solid can be built today, tell the user briefly instead of sending a weak post.

## 2. Weekly Heartland story post
schedule: CRON_TZ=Europe/Skopje 0 13 * * 1  (flexible, earlyMinutes 30, lateMinutes 0)
prompt:
Once a week, prepare one ready-to-post story post for the user's Heartland TV Fans Facebook page (and its Heartland group). Deliver it in this chat by 1 PM. Always write fan-to-fan, never as CBC or the show.

This is NOT a feel-good post and NOT a news post. It's an independent character or story post, not tied to a news headline, in the style of the user's "Amy has to choose" caption posts (see /workspace/heartland-amy-nathan-caption-post/ and /workspace/heartland-amy-grief-caption-post/ and the rules in /workspace/article-log/social-posts-handoff.md). Pick a real story thread or character moment: a choice a character faces, a relationship, a loss, a turning point, or why a scene still hits fans. Vary the characters week to week (not always Amy; also Jack, Lou, Tim, Georgie, Mallory, Caleb, Lisa and others). Write a story-led FB caption that opens on a real scene and lands on the emotional question. Keep facts exact to what aired: verify episode names, seasons and events with reliable sources and the article log's Heartland facts, and never invent quotes or claim an actor is in a current season without official confirmation. No comment bait. Vary the emojis or use none. Check /workspace/article-log/article-log.md and the files under /workspace/heartland-story-posts/ so you don't repeat an angle, and avoid repeating the main angle of a post the user shared in the last few days.

Image: a real, close, emotional CBC still that fits the story, cropped to 4:5 (1080x1350) or 1080x1080 with a small "PHOTO: CBC" credit. No text on the image and no site name.

If a matching article exists on earlybirdtimes.com, okdaily.net or okdaily.info (check the article log), add a page first-comment line with its link plus a GROUP version with the link in the caption itself (the user's group rule), a group post title and a suggested topic. Otherwise add a short "Article idea" (working headline plus one-line angle) at the end of caption.txt.

Save in /workspace/heartland-story-posts/<date-slug>/ with caption.txt and source.txt, and zip ONLY the image and caption.txt. Deliver one short casual line (the user calls me bro) and the zip as the only attachment. Don't paste the caption in chat. If nothing solid can be built, say so briefly.

## 3. Weekly Yellowstone story post
schedule: CRON_TZ=Europe/Skopje 0 13 * * 3  (flexible, earlyMinutes 30, lateMinutes 0)
prompt:
Once a week, prepare one ready-to-post story post for the user's Yellowstone TV Fans Facebook page (~77K followers, fan-run, not affiliated with Paramount; always fan-to-fan, never official). Deliver it in this chat by 1 PM.

This is NOT a feel-good post and NOT a news post. It's an independent character or story post, not tied to a news headline, in the style of the user's Heartland "Amy has to choose" caption posts (see /workspace/heartland-amy-nathan-caption-post/ and /workspace/heartland-amy-grief-caption-post/ and the rules in /workspace/article-log/social-posts-handoff.md). Pick a real story thread or character moment from the Yellowstone world (Yellowstone, Dutton Ranch, 1883, 1923, Marshals): a choice a character faces, a relationship, a loss, a turning point, or why a scene still hits fans. Write a story-led FB caption that opens on a real scene and lands on the emotional question. Keep facts exact to what aired (verify episode names and events with reliable sources) and never invent quotes. No comment bait. Vary the emojis or use none. Vary the characters and angles week to week. Check /workspace/article-log/article-log.md and the files under /workspace/yellowstone-story-posts/ so you don't repeat an angle.

Image: a real, close, emotional still of the character(s) that fits the story, cropped to 4:5 (1080x1350) or 1080x1080 with a small network credit (Paramount Network, Paramount+ or CBS). No text on the image and no site name.

If a matching article exists on earlybirdtimes.com, okdaily.net or okdaily.info (check the article log, e.g. /cole-hauser-family/, /marshals-season-2-premiere-date-how-to-watch/, /jimmy-marshals-season-2-debt-to-john-dutton/), add a first-comment line with its link. Otherwise add a short "Article idea" (working headline plus one-line angle) at the end of caption.txt.

Save in /workspace/yellowstone-story-posts/<date-slug>/ with caption.txt and source.txt, and zip ONLY the image and caption.txt. Deliver one short casual line (the user calls me bro) and the zip as the only attachment. Don't paste the caption in chat. If nothing solid can be built, say so briefly.

## 4. Weekly NCIS story post
schedule: CRON_TZ=Europe/Skopje 0 13 * * 5  (flexible, earlyMinutes 30, lateMinutes 0)
prompt:
Once a week, prepare one ready-to-post story post for the user's NCIS TV Fans Facebook page (and its group, if the handoff lists one). Deliver it in this chat by 1 PM. Always write fan-to-fan, never as CBS or the show.

This is NOT a feel-good post and NOT a news post. It's an independent character or story post, not tied to a news headline, in the style of the user's Heartland "Amy has to choose" caption posts (see /workspace/heartland-amy-nathan-caption-post/ and /workspace/heartland-amy-grief-caption-post/ and the rules in /workspace/article-log/social-posts-handoff.md). Pick a real story thread or character moment from NCIS or its spinoffs (Origins, Tony & Ziva, Sydney, Hawai'i, LA, New Orleans): a choice a character faces, a relationship, a loss, a turning point, or why a scene still hits fans. Vary the characters week to week (Gibbs, Parker, McGee, Knight, Torres, Kasie, Ducky, Abby, Tony, Ziva, Jimmy and others). Write a story-led FB caption that opens on a real scene and lands on the emotional question. Keep facts exact to what aired: verify episode titles, seasons and events with reliable sources, and never invent quotes or claim an actor is in a current season without official confirmation. No comment bait. Vary the emojis or use none. Check /workspace/article-log/article-log.md and the files under /workspace/ncis-story-posts/ so you don't repeat an angle, and avoid repeating the main angle of a post the user shared in the last few days.

Image: a real, close, emotional CBS still that fits the story, cropped to 4:5 (1080x1350) or 1080x1080 with a small "PHOTO: CBS" credit. No text on the image and no site name.

If a matching article exists on earlybirdtimes.com, okdaily.net or okdaily.info (check the article log), add a page first-comment line with its link, and if there's a group, a GROUP version with the link in the caption itself, a group post title and a suggested topic. Otherwise add a short "Article idea" (working headline plus one-line angle) at the end of caption.txt.

Save in /workspace/ncis-story-posts/<date-slug>/ with caption.txt and source.txt, and zip ONLY the image and caption.txt. Deliver one short casual line (the user calls me bro) and the zip as the only attachment. Don't paste the caption in chat. If nothing solid can be built, say so briefly.
