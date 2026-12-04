---
name: molplot
description: Use molplot whenever a chart or figure is drawn with matplotlib, so it gets the scienceplots journal style, column-width sizing, and a browser workbench where the user adjusts and exports it. Applies to data plots, not to showing a molecule (molvis) or running jobs (molq).
---

# molplot

Write matplotlib figures in Python through molplot. Its API is the matplotlib
API: `style.use` / `style.context` take a preset the way `plt.style` takes a
style, and `subplots` / `figure` / `subplot_mosaic` take the pyplot arguments
and return the pyplot objects. Only the defaults differ: scienceplots journal
style, panel-column width, square panels, publication dpi.

```python
import matplotlib.pyplot as plt
import molplot as mpl

mpl.style.use("molplot-paper")
fig, axs = mpl.subplots(1, 3, sharey=True)
axs[0].plot(x, y, label="A")
```

Draw on the returned axes with ordinary matplotlib. Use `plt` only for what
molplot does not have. Import matplotlib itself by its full name, since `mpl`
is molplot here.

Do not pass `figsize` or `dpi`, and do not apply another style, unless the user
asked for that size or look. Read `help(mpl.subplots)` before an argument you
have not used. Do not restate molplot's sizes from memory.

Write the figure as a script that assigns `fig` (or `figs`) and does not call
`savefig`. Run `molplot serve <script>` and give the user the address. There
the user changes style, size, text, legend, and limits, and exports PDF, SVG,
or PNG. On a remote machine add `--no-open` and say which port to forward.

Workbench edits live in the exported file, not in the script. When the user
wants a change kept in code, edit the script and restart `molplot serve`.

Save from the script only when the user asks for a file without the workbench.
Then call `fig.savefig(path)` and keep the dpi molplot set.

Run `molplot check <script>` before handing the figure over. It lists every
legend, text, title, axis label or tick label that touches plotted data or
another label, and exits 1 if there is any. Move what it names until it says
`no overlaps`; `molplot serve` prints the same list at startup.

Look at a rendered image before describing what the figure shows.

If `import molplot` fails, tell the user to install `molcrafts-molplot`. Do not
fall back to bare scienceplots with hand-picked sizes.

Molecule structures go to molvis. Compute jobs go to molq.
