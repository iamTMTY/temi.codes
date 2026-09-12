---
title: 'The additive blend preset that was not additive'
description: 'Porting a WebGL wireframe to WebGPU blew out the whole scene. The bug was one word in a blend preset, and the fix was three.'
date: 2026-09-06
tags: ['WebGPU', 'Graphics', 'Debugging']
---

I rewrote the wireframe field behind the hero of this site from hand-rolled
WebGL to [vgpu](https://github.com/vercel-labs/vgpu), mostly to stop
maintaining my own matrix math. The port went cleanly. Then I loaded it in a
browser and the whole thing was blown out to white.

## What it looked like

The mesh is roughly ten thousand line segments drawn over a near-black
background. In the WebGL version each fragment produced an alpha that fell off
with distance, so the far half of the field faded into fog. After the port,
every line drew at full strength and the name in front of it was unreadable.

The shader math was identical. I had copied it across almost line for line.

## The actual cause

In the WebGL version, blending was set up like this:

```js
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
```

Source colour multiplied by source alpha, added to whatever is already in the
framebuffer. The alpha my fragment shader computed was doing real work: it was
the fog.

In the port I reached for what looked like the same thing:

```js
blend: 'additive'
```

That preset is `one` plus `one`. It adds the source colour at full strength and
never looks at alpha. Every fragment I had carefully faded was arriving at full
brightness, which is exactly what the screen showed.

The fix is to say it explicitly:

```js
blend: { color: { src: 'src-alpha', dst: 'one' } }
```

## Why I did not catch it sooner

Two reasons, both worth remembering.

The first is that "additive" is not a specification. It is a category with at
least two common meanings, and libraries pick one. Mine picked the one I did
not want. The preset name read as a direct translation of my old code and it
was not.

The second is that I validated the port headlessly before I ever looked at it
in a browser. I rendered the same shader offscreen, read the pixels back, and
checked that the background was exactly `#0a0a0a` and that a reasonable share
of pixels were lit. Both assertions passed. Neither of them would fail on a
scene that is too bright, because I had not written an assertion about
brightness. I had written assertions about the things I already believed were
risky.

Pixel readback is still the right way to test a shader. It is only as good as
the question you ask it.

## The takeaway

When you port graphics code, blend state is not a detail you carry over by
name. Write the factors out. `src-alpha, one` and `one, one` are four
characters apart in source and a completely different image on screen.
