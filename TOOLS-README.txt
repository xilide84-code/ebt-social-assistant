TOOLS README
These two Python scripts help with Facebook link previews and Feel-good social cards. They need Python 3 and the Pillow library.

Install Pillow once, if it is not already installed:

    python3 -m pip install Pillow

------------------------------------------------
1. fbcheck.py
Check a live article URL before you share it on Facebook. It reads the Open Graph title, description and image, then warns about missing tags, WebP images (Facebook often fails to show those), a small image, a bad crop ratio, or a failed image load. A 429 response is usually the site's security plugin, not a broken page.

Usage:

    python3 tools/fbcheck.py https://www.earlybirdtimes.com/your-article-slug/

Run this on every live URL after an article is published.

------------------------------------------------
2. feelgood_card.py
Build the Feel-good (viral style) social card: one warm close-up photo and one big centered white sentence over a soft dark bottom gradient. No logo, no site name, no decoration. Optional tiny credit.

It can output:
- PREFIX-feed.jpg (1080x1350)
- PREFIX-square.jpg (1080x1080)
- PREFIX-story.jpg (1080x1920), with a safe area at the top and the text kept above the bottom so a link sticker still fits

For Feel-good posts as of November 2026, the user only wants the feed image (1080x1350). No Story and no square. Use --formats feed for that.

Usage:

    python3 tools/feelgood_card.py PHOTO "Sentence text." OUT_PREFIX --formats feed

Optional flags:
- --credit CBC
    Tiny network credit (show stills only). Skip this for personal photos.
- --focus 0.55,0.40
    The point the crop is centered on, as a fraction of width and height. Use this to keep a face in frame.
- --precrop x0,y0,x1,y1
    Crop the source first, for example to cut a watermark off an edge.
- --font PATH
    A .ttf font file. The script's default font is Barlow Semi Condensed SemiBold, which may only exist on the original computer. If the script errors on the font, install that font or pass another bold condensed font with --font.
- --story-mode auto|cover|fit
    Only matters if you also export a Story. "fit" puts the full-width photo at the top over a blurred copy of itself. "auto" picks fit when the source is much wider than 9:16.
- --formats feed
    Or feed,square,story if you want more than the feed image.
- --zip
    Also write PREFIX-images.zip containing the exported images.

Example:

    python3 tools/feelgood_card.py photo.jpg "Amber Marshall, 38, is still right at home on the ranch she loves." amber-marshall-feelgood --formats feed --credit CBC --focus 0.50,0.35

The default font paths inside the script point at the original computer. If those paths are missing, pass --font, and for the credit line you may also need to edit the CREDIT_FONT path at the top of the script, or install the same font family.
