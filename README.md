# Akash Jangid, portfolio

![The opening screen: a KJ66 jet engine on yellow](assets/img/share.jpg)

A scroll-driven portfolio. It opens with a real KJ66 jet engine model that pulls in the name above it, comes apart, goes back together and flies off the page. Each project then gets its own animated scene. Point at the engine to look inside it.

In a hurry, or sending it to a recruiter? Add `#quick` to the address, or press **Quick view**, for the same work on one plain page. Printing uses that version too.

## Run it

No build step. On Windows, double-click `start.bat`. On any computer:

```bash
python serve.py
```

It opens at http://localhost:8000. To try it on a phone on the same Wi-Fi, use `start-for-phone.bat` or `python serve.py --phone`.

## Change it

| To change | Edit |
|---|---|
| Any text or link | `index.html` |
| The quick view | the `quick` section near the top of `index.html` |
| The "More things I've built" list | `assets/js/more.js` |
| Colours, type, spacing | `assets/css/site.css` (colours are at the top) |
| Photos | `assets/img/` |
| One scene | the file with its name in `assets/js/` |

After changing a script or the styles, raise the `?v=4` number everywhere in `index.html` (find and replace) before you push. Otherwise returning visitors can get old files for about ten minutes.

## Where the data comes from

- **Jet engine:** `assembly of kj66 engine .step` in [Turbo3D](https://github.com/Akash-9070/Turbo3D), converted to `assets/data/engine.js`
- **Stripes:** `solution_file_im.dat` in [BTP](https://github.com/Akash-9070/BTP), saved to `assets/data/stripes.js`
- **Chalk engine:** the chalk lines come from `assets/img/blackboard.jpg` and the outline from the same CAD model, saved to `assets/data/chalk.js`
- **Drone delays:** worked out live from the distances in the scene

Visitors who ask their device for less motion get a still version of every scene.

Uses [three.js](https://threejs.org) (MIT) and [Archivo](https://github.com/Omnibus-Type/Archivo) (OFL).
