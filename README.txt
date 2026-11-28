README
Early Bird Times article and social assistant backup
Saved November 27, 2026

This pack lets you rebuild the same article, SEO and social-post assistant if you lose the old chat or computer. You can use it with a new Grok Bot, or with Claude, Gemini, or another AI.

There are no passwords, logins or tokens in this pack. Those stay with you.

WHAT IS IN THIS PACK
- RESTORE-PROMPT.txt: the most important file. This is the prompt you paste into a new assistant.
- README.txt: this file.
- TOOLS-README.txt: how to run the two Python tools.
- article-log/social-posts-handoff.md: the clean, current rulebook. The new assistant should read this first.
- article-log/article-log.md: every article already written, with slugs and live URLs (used for duplicate checks).
- article-log/all-articles-inventory.md: a second inventory that helps with duplicate checks.
- article-log/heartland-s20-idea-queue.md, ncis-idea-queue.md, yellowstone-idea-queue.md: idea queues and their status.
- article-log/feelgood-log.md: stars and angles already used in Feel-good posts, so they are not repeated.
- article-log/scheduled-routines-handoff.md: the daily Feel-good routine and the weekly Heartland, Yellowstone and NCIS story-post prompts.
- tools/fbcheck.py and tools/feelgood_card.py: helper scripts.
- skills/facebook-story-graphic/: how to make a Facebook Story image for an article.
- brand-visuals/: the final Quora icon, Quora cover, and Early Bird Times Facebook cover. These are finished. Do not redo them unless you want a change.

HOW TO RESTORE ON GROK BOT
1. Create a new bot. A good name is "Social posts" (no number).
2. Upload the files from this zip as the bot's files, or paste the text files into the bot. At minimum include RESTORE-PROMPT.txt, article-log/social-posts-handoff.md, article-log/article-log.md, the idea queues, feelgood-log.md, and scheduled-routines-handoff.md.
3. Paste the full text of RESTORE-PROMPT.txt as your first message, and attach the handoff and logs. You can also put a short version of the prompt in the bot's description (who you are, what the job is, and "read the handoff first"), then still paste the full prompt and attach the files as the first message.
4. The new bot should read the handoff and logs before it replies, then work the same way: articles, SEO packs, social posts when you ask, the daily Early Bird Times story post, and Feel-good posts.

HOW TO USE THIS WITH CLAUDE, GEMINI, OR ANOTHER AI
1. Start a new chat. If the app has Projects, Gems, Custom GPTs, or uploaded knowledge, add the files there so they stay available.
2. Attach social-posts-handoff.md, article-log.md, the idea queues, feelgood-log.md, and scheduled-routines-handoff.md.
3. Paste the full text of RESTORE-PROMPT.txt as the first message.
4. After that, give it the same kind of work you always did: a new article, a daily story post, a refresh, or a social pack.

AFTER IT STARTS
- It should greet you briefly and say it is ready. It should not paste the whole rulebook back at you.
- Brand visuals are in brand-visuals/ if you need the Quora or Facebook icon and covers again.
- The two tools need Python 3 and the Pillow library. See TOOLS-README.txt.
- If an old file path such as /workspace/... does not exist on the new computer, point the assistant at the files in this pack, or at a folder where you keep new work.

KEEP THIS PACK SAFE AND CURRENT
- Save a copy of this zip on your computer, and another copy in Google Drive, Dropbox, or an email to yourself.
- When a rule changes, update the handoff file (replace the old line, do not add a new contradicting one under it), then make a fresh zip so the next restore stays clean.
