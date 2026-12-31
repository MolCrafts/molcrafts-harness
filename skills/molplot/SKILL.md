---
name: molplot
description: Use molplot whenever a chart or figure is drawn with matplotlib, so it gets the scienceplots journal style, column-width sizing, and a browser workbench where the user adjusts and exports it. Applies to data plots, not to showing a molecule (molvis) or running jobs (molq).
---

# molplot

Write matplotlib figures in Python through molplot. Its API is the pyplot
API, so `import molplot as mpl` replaces `matplotlib.pyplot`: every pyplot name
means the same, the presets are matplotlib styles for `style.use` /
`style.context`, and `subplots` / `figure` / `subplot_mosaic` take the pyplot
arguments and return the pyplot objects. Only the defaults differ: scienceplots journal
style, panel-column width, square panels, publication dpi.

```python
import molplot as mpl

mpl.style.use("molplot-paper")
fig, axs = mpl.subplots(1, 3, sharey=True)
axs[0].plot(x, y, label="A")
```

Draw on the returned axes. Keep the preset's size and dpi unless the user
requests another size. Read installed help before an unfamiliar call.

For existing Molplot specs, use `molplot.render` and the preset palette.
Add missing chart elements to the returned axes.

Assign the figure to `fig` (or figures to `figs`) and run `molplot serve <script>`.
Give the user the address. On remote hosts use `--no-open` and forward the port.
The workbench exports PDF, SVG or PNG. To keep an edit in code, update the
script and serve it again.

Show every figure live; do not save image files. Inside a molab run, keep the
Vega-Lite spec as `<name>.mlp.vl.json` in the run, where the MolPlot panel
renders it; otherwise serve the script. Save a file only in a format the user
names. Inspect the render for overlaps and correct them.
If installed help lists `molplot check`, use it to identify overlapping labels.

Look at the rendered figure before describing what it shows.

If `import molplot` fails, tell the user to install `molcrafts-molplot`. Do not
fall back to bare scienceplots with hand-picked sizes.

Molecule structures go to molvis. Compute jobs go to molq.
