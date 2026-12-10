# Creative Lab / Experiment 001

An isolated multi-page Vite entry; it does not change React navigation, APIs, authentication, existing content or database. No user data is used. Sample page graphics are generated locally on Canvas. The camera, desk props and CSS are original, with LeafThroughObject providing page physics. It is not a journal redesign.

## Run locally
From the repository root:
```sh
cd client
npm install
npm run dev
```
Open http://localhost:5173/creative-lab/ (or the URL/port Vite prints). Drag page corners; try Previous, Next, Top view and Reset. On a device without WebGL the flat view is available.

## Test
```sh
node --test creative-lab/pages.test.js
node --check creative-lab/main.js
npm run build
npm run preview
```
In preview open /creative-lab/ and check the original homepage at /. Test mouse, touch on iPhone, keyboard, resize, WebGL-disabled fallback and reduced motion. A build does not verify graphics on real devices.

## Dependencies and license
LeafThrough 0.1.8 (MIT), by Dmytro Barylo: https://github.com/dmtrbrl/leafthrough/blob/main/LICENSE
Three.js 0.180.0 (MIT): https://github.com/mrdoob/three.js/blob/dev/LICENSE
See THIRD_PARTY_NOTICES.md. No upstream demo images, mailer meshes or other assets have been copied. Keep upstream license notices in redistributions. The experimental dependency versions are pinned; confirm package resolution in npm when installing.

Reference: https://dmtrbrl.github.io/leafthrough/three.html
