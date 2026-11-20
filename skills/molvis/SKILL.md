---
name: molvis
description: Use molvis to draw molecules, trajectories, conformers, structural formulas, highlighted groups, or structural changes. Return PNG by default; use a live viewer when requested. Excludes job submission and unrequested chemistry.
---

# molvis

Use installed `molvis` for molecules, trajectories, conformers, 2D formulas,
highlights, and structural changes.

Apply one delivery rule to Sketch and Stage: return PNG by default. Use a
webpage, interactive viewer, preview, or notebook only when requested.
Preserve an explicitly chosen mode; otherwise do not ask browser versus PNG.

Use Sketch for 2D formulas and Stage for 3D structures, conformers, and
trajectories. Both CLIs export with `--output file.png`; Python uses
`mv.Sketch(headless=True)` or `mv.Stage(headless=True)` and `snapshot()`.
Follow installed help for frame selection and multi-panel renders.

For more than one step, run `molvis serve`, then `molvis exec`. The code you
send is a notebook cell. `mv.Stage(name=...)` with the same name is the same
viewer, and names you bind stay in that shell for the next `exec`.

Do not draw the molecule yourself with matplotlib, a bespoke viewer, or an
HTML page.

Before unfamiliar commands, read installed help. Before unfamiliar API
methods, read their docstrings (`help(...)` inside `exec`). Never invent syntax.

Selection and frontend events are the Stage's `selection`, `on`, and
`wait_for`. Highlight through the selection method the docstring names.
Choose atom indices with molpy in the same cell. Do not count atoms in a
SMILES string by hand.

Build the chemistry with molpy inside the shell. molvis does not know
molecule names. Leave job submission to molq.

For a requested live session, report connection errors and the page address,
then wait. In every mode, save and inspect PNG snapshots before describing
the rendered result.

When the user asks for a notebook, call the same `Stage` API there. Do not
wrap it in a second session object.
