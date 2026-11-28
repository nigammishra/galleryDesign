# ✨ Reflective S-Curve WebGL Gallery

An immersive and interactive **3D S-Curve Image Gallery** developed using JavaScript and WebGL 2. This project transforms a traditional image gallery into a visually engaging 3D experience, featuring an elegant S-shaped ribbon layout, realistic reflections, smooth animations, and interactive image navigation.

The gallery uses custom GLSL vertex and fragment shaders to create a dynamic 3D environment where images follow a curved spatial arrangement with beautiful reflective effects.

## 🚀 Live Demo

🔗 **Live Website:** [Add Your Live Demo Link]

## 📸 Project Preview

<p align="center">
  <img src="./asset/readme/image1.png" alt="3D Gallery Preview" width="48%" />
  <img src="./asset/readme/image2.png" alt="S-Curve Gallery Layout" width="48%" />
</p>

<!-- <p align="center">
  <img src="src/assets/readme/03.png" alt="Interactive Gallery View" width="48%" />
  <img src="src/assets/readme/04.png" alt="Gallery Focus Mode" width="48%" />
</p> -->

## 🎨 Key Features

- **3D S-Curve Layout:** Images are arranged along a smooth S-shaped spatial ribbon, creating a unique gallery experience.
- **WebGL 2 Rendering:** Uses native WebGL 2 for hardware-accelerated 3D graphics.
- **Custom GLSL Shaders:** Vertex and fragment shaders control image positioning, lighting, reflections, and visual effects.
- **Realistic Reflection Effects:** Creates mirrored image reflections with progressive fading, distortion, and blur.
- **Interactive Focus Mode:** Click any image to enlarge it and experience a focused viewing mode.
- **Smooth Navigation:** Navigate through the gallery using mouse dragging, touch gestures, or mouse-wheel scrolling.
- **Keyboard Controls:** Use arrow keys and the spacebar to navigate between gallery images.
- **Animated Loading Screen:** Displays real-time image-loading progress with a percentage indicator.
- **Fullscreen Mode:** Expand the gallery for an immersive full-screen experience.
- **Responsive Camera:** Dynamically adjusts camera positioning according to screen dimensions.
- **Smooth Transitions:** Uses interpolation for fluid camera movement and image focus transitions.
- **Dynamic Image Textures:** Loads gallery images dynamically from Unsplash.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and canvas |
| CSS3 | UI styling and visual presentation |
| JavaScript (ES6+) | Gallery logic and interactions |
| WebGL 2 | 3D graphics rendering |
| GLSL ES 3.00 | Custom vertex and fragment shaders |
| Unsplash | Gallery image resources |

## 🖱️ Gallery Controls

| Action | Function |
|---|---|
| Click an image | Enlarge the selected image |
| Click anywhere | Exit focus mode |
| Drag left or right | Navigate through images |
| Mouse wheel | Scroll through the gallery |
| Touch and swipe | Navigate on touch devices |
| Arrow Right | Move to the next image |
| Arrow Left | Move to the previous image |
| Spacebar | Move to the next image |
| Escape | Exit focus mode |
| Fullscreen button | Enter or exit fullscreen mode |

## ⚙️ How It Works

### 1. 3D S-Curve Geometry
The gallery calculates image positions along a curved ribbon using mathematical functions. Each image is positioned according to its aspect ratio and spacing, creating a continuous S-shaped arrangement.

### 2. WebGL Rendering
The HTML canvas provides the rendering surface, while WebGL 2 handles the graphics pipeline and displays the 3D gallery.

### 3. Custom Shader Effects
Custom GLSL shaders are responsible for:
- Image positioning along the S-curve.
- Perspective transformations.
- Image borders and shading.
- Reflective image rendering.
- Reflection fading and distortion.
- Smooth transitions into focus mode.

### 4. Interactive Navigation
The gallery tracks mouse, touch, wheel, and keyboard inputs to control image navigation. Smooth interpolation creates fluid movement between gallery positions.

### 5. Image Focus Mode
When an image is selected, the camera and image positioning smoothly transition into an enlarged viewing mode. Other images fade into the background.

## 📂 Project Structure

```text
reflective-s-curve-gallery/
│
├── index.html
├── style.css
├── script.js
│
├── src/
│   └── assets/
│       └── readme/
│           ├── 01.png
│           ├── 02.png
│           ├── 03.png
│           └── 04.png
│
└── README.md
```

## 💻 Getting Started

### Prerequisites

- A modern web browser with WebGL 2 support.
- Visual Studio Code (recommended).
- Live Server extension (recommended).

### Installation

**1. Clone the repository**

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

**2. Navigate to the project folder**

```bash
cd reflective-s-curve-gallery
```

**3. Run the project**

Open `index.html` using the VS Code Live Server extension.

Alternatively, run a local server:

```bash
npx serve .
```

Then open the local URL provided by the server.

## 🌐 Browser Compatibility

This project requires WebGL 2 support. Use a modern browser such as Google Chrome, Microsoft Edge, Firefox, or Safari with WebGL 2 enabled.

## 🎯 Project Objective

The objective of this project is to explore the capabilities of WebGL 2 and custom GLSL shaders while creating a modern, immersive, and interactive image gallery.

It demonstrates how mathematical geometry, real-time graphics rendering, shader programming, and user interactions can be combined to create unique 3D web experiences.

## 👨‍💻 Developer

**Nigam Mishra**

Frontend Developer | Creative Web Designer

Connect with me:

- 💻 **GitHub:** [nigammishra](https://github.com/nigammishra)
- 🌐 **Portfolio:** [Nigam Mishra](https://nigammishra.github.io/Nigam_mishra/)
- 💼 **LinkedIn:** [Nigam Mishra](https://www.linkedin.com/in/nigam-mishra2379642ab/)

---

<p align="center">
  **Let's Connect and Create Something Amazing!**
</p>

<p align="center">
  Designed & Developed with ❤️ by **Nigam Mishra**
</p>