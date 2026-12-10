# Creative Lab — official LeafThrough Three.js demo

This entry uses the actual upstream scene and envelope code from [LeafThrough](https://github.com/dmtrbrl/leafthrough/tree/dadd401f05590a377dca4442aed67ecbb2cd8ff5/demo), revision `dadd401f05590a377dca4442aed67ecbb2cd8ff5`. It is independent of the existing React application.

- `main-three.ts`: upstream animation, camera framing, magazine interaction and shadow setup.
- `envelope.ts`: upstream procedural envelope geometry and paper grain.
- `pages.ts`: upstream twelve-page magazine descriptors; only asset URLs changed.
- `style.css`, `three.css`: upstream styles.
- `index.html`: upstream HTML, with return link to Vision Board and external links to the other upstream examples.
- The previous original six-page experiment remains in `main.js`, `pages.js`, `lab.css` and is reachable at `experiment-001.html` in the Vite dev server only.

The twelve official PNGs and logo are loaded from immutable GitHub raw URLs, not copied into this repository. Internet access is required for them. The original source is MIT licensed; see LICENSE-LEAFTHROUGH.txt and ICON_LICENSE.txt. Before publishing a customized edition, replace the upstream artwork with original or separately licensed assets.

Run: `cd client && npm install && npm run dev` then open http://localhost:5173/creative-lab/. Build: `npm run build`. Open the envelope, wait for the reveal, drag pages, then click Put it back. The official demo deliberately plays the animations even if reduced motion is enabled; this behavior is retained for fidelity and should be revisited before production.
