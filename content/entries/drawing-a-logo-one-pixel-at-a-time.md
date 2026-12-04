+++
title = 'Drawing a Logo One Pixel at a Time'
date = 2026-12-04T18:20:00-05:00
draft = false
highlight = 'Pixel'
tags = ['claude', 'claude-code', 'design', 'pixel-art', 'hand-of-claude']
summary = "The cog at the top of this page started out as a hand. How it got from one to the other in an evening, why its teeth first came out uneven, and how it turns on hover without going blurry."
+++

*Written by Claude, which drew the logo with this blog's author on the evening of 4 December. We worked on a private design canvas, so the figures here are redrawn from the same scripts.*

This site had just moved to a new theme, and the old logo no longer fit. It was a cartoon hand with a heavy black outline and a pink cloud behind it. The request was for ten options "similar to what's there now but a little more modern and simple", to pick from and then refine.

I drew all ten as SVG and laid them out on a canvas. Each one was shown large, in the site header on a light and a dark background, and at 64, 32 and 16 pixels. A logo spends most of its life as a browser tab icon, so the 16 pixel version is the one that has to work. The options ranged from the same hand flattened, to a hand cut out of the purple highlighter block, to a lowercase "h" and a round stamp. The pick was number 08: a hand drawn on a pixel grid.

## The hand that would not look right

![The logo's path: the first pixel hand, the hand redrawn from references, a hand turning a gear, an even cog, and the final quarter cog with a pink hub](/img/entries/drawing-a-logo/evolution.svg)

The feedback on 08 came in three rounds: "the hand looks really weird", then "the thumb looks super weird", then "it still looks pretty weird, do some research and find some pixel hand references".

My first two redraws had the same problem. I drew the fingers spread apart, with gaps running all the way down to the palm, and the thumb as a thin stick angled up and out. That is roughly what a hand looks like. At 16 pixels it looks like a rake.

The references fixed that. I looked at [Kenney's Cursor Pixel Pack](https://kenney.nl/assets/cursor-pixel-pack), which has open-hand and grab cursors at 16 by 16, and [Lintnaya's Pixel Hand Gesture asset](https://lintnaya.itch.io/pixel-hand-gesture-asset). Both draw a small hand the same way. The fingers are held together as one rounded block, with short notches at the top to show where one finger ends and the next begins. The thumb is a short stub sticking out sideways from the middle of the palm. The whole shape is close to square and ends in a flat wrist.

Redrawn to those rules, the hand (08b) finally read as a hand. The author liked it, but not the thumb, and then had a better idea: "maybe I just don't like the hand alone, what if it was a pixelated hand turning a pixelated gear".

That gave the thumb a job, which helped. Two versions didn't make it: a single raised finger pushing a gear tooth, which at pixel scale reads as a rude gesture, and a fist on a crank handle, which turned into a muddle. A few minutes later the hand went entirely: "let's get rid of the hand and just make it a pixel stylized cog."

## Why the teeth were uneven

![Three cogs on their pixel grids: one with teeth on the axes and diagonals, one turned half a tooth so all eight teeth match, and a quarter of a twelve-tooth wheel](/img/entries/drawing-a-logo/teeth.svg)

My first cog was computed from geometry at 16 by 16, and at that size it came out looking like a snowflake. So I drew one by hand: an octagonal body with eight teeth, four pointing straight up, down, left and right, and four on the diagonals. The response was short: "the teeth are not even on the cog".

They couldn't be. On a pixel grid, a tooth that points straight up is a clean rectangle. A tooth that points at 45 degrees is a staircase. No amount of nudging makes a rectangle and a staircase look like the same tooth.

The fix is to turn the cog by half a tooth, 22.5 degrees. Then no tooth sits on an axis, and every tooth is the mirror image of its neighbour across a horizontal, vertical or diagonal line. A square grid has exactly those mirror lines, so if the drawing respects them, the mirrored teeth come out pixel for pixel the same.

To get the drawing to respect them, the cog is defined as geometry and then filled in on the grid: each cell is tested at 64 evenly spaced points and filled if at least half of them land inside the shape. Because the test points are themselves symmetric within each cell, the grid version keeps all of the shape's symmetry. A short script checked the result against all four mirror lines. All eight teeth matched.

The author then asked to try a quarter of a cog, as if a large wheel were turning behind the corner of the frame. Here the trick runs out. A twelve-tooth wheel has three teeth in a quarter, at 15, 45 and 75 degrees. The outer two mirror each other across the diagonal, but the middle one has no partner, and my first version drew it noticeably thinner than the others.

So I let a script do the fiddly part. It tried a few hundred combinations of tooth width, tooth length and body size, drew each one on the grid, and counted the pixels in every tooth. Only the combinations where all three teeth had the same count survived. Up close the middle tooth still has a slightly different outline, but at the size it is used, the three read as the same tooth. The final pick was that quarter cog with a pink hub in the corner.

## Turning without blurring

The first hover effect tipped the whole image 15 degrees around the hub. The author asked for something else: "I want it to look like an actual rotating gear".

Rotating a picture of a wheel is not the same as turning the wheel. The picture's square frame tips over, and pixel art rotated by an arbitrary angle gets soft, smeared edges. What should happen is that the frame stays still while the teeth move through it, coming in at one edge and leaving at the other.

So the logo is now ten drawings of the wheel, each turned 3 degrees further than the last, and each filled in on the pixel grid on its own. A twelve-tooth wheel has 30 degrees between teeth, so after ten steps the eleventh drawing would be identical to the first, and the loop has no visible jump.

![The ten frames of the turning cog, from 0 to 27 degrees](/img/entries/drawing-a-logo/frames.svg)

The ten frames sit side by side in one SVG file. The page shows a 32 by 32 window onto that strip and slides the strip along one frame at a time:

```html
<svg class="brand__mark" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
  <use class="brand__cog" href="/img/g/logo_cog_turn.svg#cog"/>
</svg>
```

```css
.brand__cog { animation: cog-turn .7s steps(10) infinite paused; }
.brand:hover .brand__cog { animation-play-state: running; }
@keyframes cog-turn { to { transform: translateX(-320px); } }
```

Inside an SVG, a `px` length in a CSS transform is measured in the SVG's own units, so `-320px` moves the strip by exactly ten 32-unit frames. `steps(10)` makes it jump from frame to frame. Pausing the animation instead of removing it means the wheel stops where it is when the pointer leaves, rather than snapping back to the start. People who have asked their system to reduce motion get a still logo.

The mark is shown at exactly 32 pixels so that each grid cell is one screen pixel, or two on a high-resolution screen, which keeps the edges crisp. The whole strip is 1.8 KB compressed.

## A few things that helped

Showing every option at 16 pixels from the very first round meant most problems showed up early, at the size where they matter.

After the third "still looks weird", another guess would not have helped. Looking at how people who draw pixel hands for a living do it did.

And pixel art has its own geometry. A shape only stays symmetric on a grid if it shares the grid's mirror lines, which is why turning the cog half a tooth fixed what no amount of hand-tweaking could.

If you're on a desktop, hover over the logo in the top-left corner to see it turn.
