# Xmas tree

Interactive Particle Christmas Tree

A 3D Christmas tree made of 7,000 glowing particles that you decorate with your hands. Built with Three.js and webcam hand tracking, and designed for projection displays.

Live demo: https://tsai1995.github.io/Xmas-tree/ (Use Chrome or Safari on a computer with a webcam. Allow camera access when asked.)

Screenshot of the particle Christmas tree

Overview

I built this project to learn Three.js and webcam hand tracking from scratch, step by step. The goal was a piece that anyone could walk up to and use with no instructions, at a holiday showcase or on a projector.

Visitors pick up ornaments with a pinch, hang them on the tree, and spin it with a wave. They can add their own photos in glowing gold frames, take a selfie with a gesture, and set off a burst of particles that rises and falls back into the tree.

Features
Particle tree: 7,000 points arranged in a cone, with a light spiral, a rounded 3D star, rings, falling snow and a bloom glow
Hang ornaments: stockings, ornament balls, stars and gift boxes; pick up ornaments that are already on the tree and move them
Photo ornaments: upload a photo or take a selfie with a 3-second countdown; each photo gets a glowing gold frame that matches its shape
Photo viewer: zoom any photo to the center of the screen
Particle burst: the tree erupts upward and rebuilds itself
Hand-controlled menu: press on-screen buttons with a pinch, no mouse needed
Music and sound effects: background music plus sounds for picking up, placing, bursting and taking photos
Reset and save: clear the tree for the next visitor, or save the finished tree as a PNG
Works offline: the hand tracking model and all assets run locally, so it works at venues with no Wi-Fi
Gestures
Gesture	Action
👌 Pinch (thumb + index)	Pick up and place an ornament, press a button
🤌 Three-finger pinch	Zoom a photo; pinch again to close
🖐️ Open palm, wave left or right	Spin the tree
🖐️⬆️ Open palm, raise quickly	Particle burst
✌️ Hold a V sign for 1 second	Take a selfie

A mouse works too: click and drag ornaments, drag empty space to spin the tree, and double-click a photo to zoom it.

Keyboard shortcuts
Key	Action
Space	Particle burst
P	Take a photo
R	Reset the tree
S	Save image
M	Music on / off
F	Fullscreen
H	Hide the interface (for projection)
Esc	Close the menu
Built with
Three.js: 3D rendering, particles, post-processing bloom
MediaPipe Hand Landmarker: real-time tracking of 21 hand landmarks in the browser
Vite: development server and build
GitHub Pages and GitHub Actions: automatic deployment
How it works
Particles: each point's position is stored in one Float32Array. A cone is made by shrinking the radius as the height grows, and cos/sin place each point around the circle.
Hand tracking: MediaPipe returns 21 points per hand, every frame. Gestures are measured as ratios of the hand's own size, for example the thumb-to-index distance divided by the wrist-to-palm distance. This keeps them working whether the visitor stands near the camera or far away.
Stable gestures: pinches use two thresholds, one to start and a larger one to release, so they don't flicker. A short wait tells a two-finger pinch apart from a three-finger pinch.
Ornament states: each ornament is a small state machine: tray, held, returning, placed, viewing or leaving.
Hand cursor on HTML buttons: document.elementFromPoint finds the button under the hand cursor, and a pinch calls .click() on it.
Run locally

Requires Node.js 20.19 or later.

bash
git clone https://github.com/Tsai1995/Xmas-tree.git
cd Xmas-tree
npm install
npm run dev

Open the local address shown in the terminal.

To test the production build:

bash
npm run build
npm run preview
Project structure
Xmas-tree/
├── index.html            Page structure: toolbar, start screen, camera preview
├── src/
│   ├── main.js           Scene, tree, ornaments, hand tracking, photos, audio
│   └── style.css         Interface styles
├── public/
│   ├── models/           MediaPipe hand landmarker model (offline)
│   ├── mediapipe/wasm/   MediaPipe runtime files (offline)
│   └── audio/            Music and sound effects
├── vite.config.js        Base path for GitHub Pages
└── .github/workflows/    Automatic deployment
Credits
Music and sound effects from Pixabay, used under the Pixabay Content License
Hand tracking by Google MediaPipe
Author

Xin-Yu (Sandy) Tsai
LinkedIn www.linkedin.com/in/xin-yu-tsai-tw728