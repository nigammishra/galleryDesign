const canvas = document.getElementById('glcanvas');
const gl = canvas.getContext('webgl2', {
    antialias: true
});
const titleEl = document.getElementById('art-title');
const hintEl = document.getElementById('art-hint');
const closeBtn = document.getElementById('close-btn');
const uiOverlay = document.getElementById('ui-overlay');
const loaderEl = document.getElementById('loader');
const loaderBarEl = document.getElementById('loader-bar');
const loaderPercentEl = document.getElementById('loader-percent');

if (!gl) {
    alert("WebGL 2 is not supported by your browser.");
}

const galleryItems = [{
        title: "Marjan Taghipour / Unsplash.com",
        url: "https://images.unsplash.com/photo-1692594497527-8f3394a0ab5e?auto=format&fit=crop&w=1200&q=85",
        aspect: 1.4
    },
    {
        title: "Mayur Deshpande / Unsplash.com",
        url: "https://images.unsplash.com/photo-1615184697985-c9bde1b07da7?auto=format&fit=crop&w=1200&q=85",
        aspect: 0.75
    },
    {
        title: "Delphine PA Dang / Unsplash.com",
        url: "https://images.unsplash.com/photo-1778328522222-e8b10c62f872?auto=format&fit=crop&w=1200&q=85",
        aspect: 1.5
    },
    {
        title: "Roxy Aln / Unsplash.com",
        url: "https://images.unsplash.com/photo-1724627076705-45186836b481?auto=format&fit=crop&w=1200&q=85",
        aspect: 0.8
    },
    {
        title: "Shane Devlin / Unsplash.com",
        url: "https://images.unsplash.com/photo-1591570915688-e1b5292de457?auto=format&fit=crop&w=1200&q=85",
        aspect: 1.33
    },
    {
        title: "Lorin Both / Unsplash.com",
        url: "https://images.unsplash.com/photo-1748615745898-a896dceae0c8?auto=format&fit=crop&w=1200&q=85",
        aspect: 0.7
    },
    {
        title: "Etienne Girardet / Unsplash.com",
        url: "https://images.unsplash.com/photo-1583791031153-d55e79f7f115?auto=format&fit=crop&w=1200&q=85",
        aspect: 0.9
    },
    {
        title: "Lance Reis / Unsplash.com",
        url: "https://images.unsplash.com/photo-1678801868960-a0ab87e23f02?auto=format&fit=crop&w=1200&q=85",
        aspect: 0.9
    }
];

const cardVS = `#version 300 es
        layout(location = 0) in vec3 aPosition;
        layout(location = 1) in vec2 aTexCoord;

        uniform mat4 uProjection;
        uniform mat4 uView;
        uniform float uArcCenter;
        uniform float uWidth;
        uniform float uHeight;
        uniform float uOffsetY;
        uniform float uAmp;
        uniform float uFreq;
        uniform float uFocusBlend;
        uniform float uFullWidth;
        uniform float uFullHeight;

        out vec2 vTexCoord;
        out vec3 vLocalPos;
        out float vWorldX;
        out float vSlope;

        float arcLengthToX(float targetS) {
            float signS = sign(targetS);
            float absS = abs(targetS);
            float x = 0.0;
            float s = 0.0;
            const int STEPS = 28;
            float dx = absS / float(STEPS);

            for (int i = 0; i < STEPS; i++) {
                float midX = x + dx * 0.5;
                float dzdx = -uAmp * uFreq * cos(uFreq * midX);
                float ds = sqrt(1.0 + dzdx * dzdx) * dx;
                if (s + ds >= absS) {
                    x += (absS - s) / sqrt(1.0 + dzdx * dzdx);
                    break;
                }
                s += ds;
                x += dx;
            }
            return x * signS;
        }

        void main() {
            vLocalPos = aPosition;
            vTexCoord = aTexCoord;

            float arcPos = uArcCenter + aPosition.x * uWidth;
            float x = arcLengthToX(arcPos);
            float z = -uAmp * sin(uFreq * x);
            vec3 ribbonPos = vec3(x, aPosition.y * uHeight + uOffsetY, z);

            vec3 fullPos = vec3(
                aPosition.x * uFullWidth,
                aPosition.y * uFullHeight + uOffsetY,
                0.15
            );

            vec3 finalPos = mix(ribbonPos, fullPos, uFocusBlend);

            vWorldX = mix(x, 0.0, uFocusBlend);
            vSlope = mix(-uAmp * uFreq * cos(uFreq * x), 0.0, uFocusBlend);

            gl_Position = uProjection * uView * vec4(finalPos, 1.0);
        }`;

const cardFS = `#version 300 es
        precision highp float;

        in vec2 vTexCoord;
        in vec3 vLocalPos;
        in float vWorldX;
        in float vSlope;

        uniform sampler2D uTexture;
        uniform float uIsReflection;
        uniform float uOpacity;
        uniform float uAspect;
        uniform float uFocusBlend;

        out vec4 fragColor;

        void main() {
            float edgeFade = 1.0 - smoothstep(4.2, 6.4, abs(vWorldX));
            if (edgeFade <= 0.001 || uOpacity <= 0.001) discard;

            float borderScale = mix(0.012, 0.005, uFocusBlend);
            vec2 borderSize = vec2(borderScale / max(uAspect, 0.5), borderScale);
            vec2 border = smoothstep(vec2(0.0), borderSize, vTexCoord) * 
                          smoothstep(vec2(0.0), borderSize, 1.0 - vTexCoord);
            float borderMask = border.x * border.y;

            float normalZ = 1.0 / sqrt(1.0 + vSlope * vSlope);
            float normalX = -vSlope * normalZ;
            float shade = mix(0.84 + 0.16 * clamp(normalZ * 0.9 - normalX * 0.35, 0.0, 1.0), 1.0, uFocusBlend);

            float finalAlpha = uOpacity * edgeFade;

            if (uIsReflection > 0.5) {
                float heightRatio = clamp(vLocalPos.y, 0.0, 1.0);
                vec2 distUV = vTexCoord;
                distUV.x += sin(vLocalPos.y * 45.0) * 0.003 * heightRatio;

                float blurLod = heightRatio * 3.2;
                vec4 texColor = textureLod(uTexture, distUV, blurLod);
                vec3 finalColor = mix(vec3(0.75), texColor.rgb, borderMask) * shade;

                float baseRefl = mix(0.65, 0.72, uFocusBlend);
                float reflectionAlpha = pow(1.0 - heightRatio, 1.75) * baseRefl;
                fragColor = vec4(finalColor * reflectionAlpha, reflectionAlpha * finalAlpha);
            } else {
                vec4 texColor = texture(uTexture, vTexCoord);
                vec3 finalColor = mix(vec3(0.92), texColor.rgb, borderMask) * shade;
                fragColor = vec4(finalColor, finalAlpha);
            }
        }`;

const floorVS = `#version 300 es
        layout(location = 0) in vec3 aPosition;
        uniform mat4 uProjection;
        uniform mat4 uView;
        out vec3 vWorldPos;

        void main() {
            vWorldPos = aPosition;
            gl_Position = uProjection * uView * vec4(aPosition, 1.0);
        }`;

const floorFS = `#version 300 es
        precision highp float;

        in vec3 vWorldPos;
        out vec4 fragColor;

        void main() {
            float dist = length(vWorldPos.xz * vec2(0.35, 0.7));
            float spotlight = exp(-dist * 0.22) * 0.14;
            float grain = fract(sin(dot(vWorldPos.xz * 40.0, vec2(12.9898, 78.233))) * 43758.5453) * 0.015;

            vec3 floorColor = vec3(0.03, 0.032, 0.04) + vec3(spotlight + grain);
            fragColor = vec4(floorColor, 0.45);
        }`;

function createProgram(gl, vsSource, fsSource) {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    return prog;
}

const cardProgram = createProgram(gl, cardVS, cardFS);
const floorProgram = createProgram(gl, floorVS, floorFS);

const cardVAO = gl.createVertexArray();
gl.bindVertexArray(cardVAO);

const SEGMENTS = 40;
const vertices = [];
for (let i = 0; i <= SEGMENTS; i++) {
    const u = i / SEGMENTS;
    const x = u - 0.5;
    vertices.push(x, 0.0, 0.0, u, 1.0);
    vertices.push(x, 1.0, 0.0, u, 0.0);
}
const cardVertices = new Float32Array(vertices);
const vertexCount = (SEGMENTS + 1) * 2;

const cardVBO = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, cardVBO);
gl.bufferData(gl.ARRAY_BUFFER, cardVertices, gl.STATIC_DRAW);

gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);

const floorVAO = gl.createVertexArray();
gl.bindVertexArray(floorVAO);

const floorVertices = new Float32Array([
    -50.0, 0.0, -50.0,
    50.0, 0.0, -50.0,
    -50.0, 0.0, 50.0,
    50.0, 0.0, 50.0,
]);
const floorVBO = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, floorVBO);
gl.bufferData(gl.ARRAY_BUFFER, floorVertices, gl.STATIC_DRAW);

gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);

// --- TEXTURE LOADING & PROGRESS ---
let loadedCount = 0;

function updateLoaderProgress() {
    loadedCount++;
    const progress = Math.round((loadedCount / galleryItems.length) * 100);
    loaderBarEl.style.width = `${progress}%`;
    loaderPercentEl.textContent = `${progress}%`;

    if (loadedCount === galleryItems.length) {
        setTimeout(() => {
            loaderEl.classList.add('hidden');
            uiOverlay.classList.add('ready');
        }, 320);
    }
}

const textures = galleryItems.map((item) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 40, 45, 255]));

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = item.url;
    img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
            item.aspect = img.naturalWidth / img.naturalHeight;
        }

        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        updateLoaderProgress();
    };
    img.onerror = () => {
        updateLoaderProgress();
    };
    return tex;
});

function perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, (2 * far * near) * nf, 0
    ]);
}

function lookAt(eye, center, up) {
    let z0 = eye[0] - center[0],
        z1 = eye[1] - center[1],
        z2 = eye[2] - center[2];
    let len = 1 / Math.hypot(z0, z1, z2);
    z0 *= len;
    z1 *= len;
    z2 *= len;

    let x0 = up[1] * z2 - up[2] * z1;
    let x1 = up[2] * z0 - up[0] * z2;
    let x2 = up[0] * z1 - up[1] * z0;
    len = Math.hypot(x0, x1, x2);
    if (!len) {
        x0 = 0;
        x1 = 0;
        x2 = 0;
    } else {
        len = 1 / len;
        x0 *= len;
        x1 *= len;
        x2 *= len;
    }

    let y0 = z1 * x2 - z2 * x1;
    let y1 = z2 * x0 - z0 * x2;
    let y2 = z0 * x1 - z1 * x0;

    return new Float32Array([
        x0, y0, z0, 0,
        x1, y1, z1, 0,
        x2, y2, z2, 0,
        -(x0 * eye[0] + x1 * eye[1] + x2 * eye[2]),
        -(y0 * eye[0] + y1 * eye[1] + y2 * eye[2]),
        -(z0 * eye[0] + z1 * eye[1] + z2 * eye[2]),
        1
    ]);
}

function projectToScreen(point, viewMatrix, projMatrix) {
    const vx = viewMatrix[0] * point[0] + viewMatrix[4] * point[1] + viewMatrix[8] * point[2] + viewMatrix[12];
    const vy = viewMatrix[1] * point[0] + viewMatrix[5] * point[1] + viewMatrix[9] * point[2] + viewMatrix[13];
    const vz = viewMatrix[2] * point[0] + viewMatrix[6] * point[1] + viewMatrix[10] * point[2] + viewMatrix[14];
    const vw = viewMatrix[3] * point[0] + viewMatrix[7] * point[1] + viewMatrix[11] * point[2] + viewMatrix[15];

    const cx = projMatrix[0] * vx + projMatrix[4] * vy + projMatrix[8] * vz + projMatrix[12] * vw;
    const cy = projMatrix[1] * vx + projMatrix[5] * vy + projMatrix[9] * vz + projMatrix[13] * vw;
    const cw = projMatrix[3] * vx + projMatrix[7] * vy + projMatrix[11] * vz + projMatrix[15] * vw;

    const ndcX = cx / cw;
    const ndcY = cy / cw;

    return {
        x: (ndcX * 0.5 + 0.5) * window.innerWidth,
        y: (-ndcY * 0.5 + 0.5) * window.innerHeight
    };
}

const CARD_HEIGHT = 1.95;
const GAP = 0.42;
const S_AMPLITUDE = 1.35;
const S_FREQUENCY = 0.68;

function getRibbonLayout() {
    let cursor = 0;
    const centers = [];
    for (let i = 0; i < galleryItems.length; i++) {
        const width = CARD_HEIGHT * galleryItems[i].aspect;
        if (i === 0) {
            centers.push(0);
            cursor = width / 2 + GAP;
        } else {
            centers.push(cursor + width / 2);
            cursor += width + GAP;
        }
    }
    const firstWidth = CARD_HEIGHT * galleryItems[0].aspect;
    const totalLength = cursor + firstWidth / 2;
    return {
        centers,
        totalLength
    };
}

function evalXZFromArc(arcS) {
    const signS = Math.sign(arcS);
    const absS = Math.abs(arcS);
    let x = 0;
    let s = 0;
    const steps = 16;
    const dx = absS / steps;
    for (let i = 0; i < steps; i++) {
        const midX = x + dx * 0.5;
        const dzdx = -S_AMPLITUDE * S_FREQUENCY * Math.cos(S_FREQUENCY * midX);
        const ds = Math.sqrt(1 + dzdx * dzdx) * dx;
        if (s + ds >= absS) {
            x += (absS - s) / Math.sqrt(1 + dzdx * dzdx);
            break;
        }
        s += ds;
        x += dx;
    }
    x *= signS;
    return {
        x,
        z: -S_AMPLITUDE * Math.sin(S_FREQUENCY * x)
    };
}

let targetIndex = 0;
let currentIndex = 0;
let activeDisplayIndex = 0;

let focusedIndex = null;
const focusBlends = galleryItems.map(() => 0);
let globalFocusBlend = 0;

let latestCardsScreenBounds = [];

let isDragging = false;
let lastX = 0;
let dragDistance = 0;
let velocity = 0;
let scrollSnapTimeout = null;
let mouseX = 0,
    mouseY = 0;

function setFocusMode(index) {
    focusedIndex = index;
    if (focusedIndex !== null) {
        closeBtn.classList.add('visible');
        canvas.style.cursor = 'zoom-out';
        titleEl.textContent = galleryItems[focusedIndex].title;
        titleEl.style.opacity = '0.95';
        hintEl.textContent = 'Click anywhere or press Escape to return to the ribbon';
    } else {
        closeBtn.classList.remove('visible');
        canvas.style.cursor = 'grab';
        hintEl.textContent = 'Click an image to enlarge • Drag or scroll to navigate';
        updateTitle(targetIndex, true);
    }
}

closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setFocusMode(null);
});

function updateTitle(index, force = false) {
    if (focusedIndex !== null) return;
    const total = galleryItems.length;
    const normalized = ((Math.round(index) % total) + total) % total;
    if (normalized !== activeDisplayIndex || force) {
        activeDisplayIndex = normalized;
        titleEl.style.opacity = '0';
        setTimeout(() => {
            if (focusedIndex === null) {
                titleEl.textContent = galleryItems[activeDisplayIndex].title;
                titleEl.style.opacity = '0.92';
            }
        }, 120);
    }
}

function findClickedCard(clientX, clientY) {
    const sorted = [...latestCardsScreenBounds].sort((a, b) => b.depth - a.depth);
    for (const box of sorted) {
        if (
            clientX >= box.minX &&
            clientX <= box.maxX &&
            clientY >= box.minY &&
            clientY <= box.maxY
        ) {
            return box.index;
        }
    }
    return null;
}

function onPointerDown(clientX) {
    isDragging = true;
    lastX = clientX;
    dragDistance = 0;
    velocity = 0;
    clearTimeout(scrollSnapTimeout);
}

function onPointerMove(clientX, clientY) {
    mouseX = (clientX / window.innerWidth - 0.5) * 2;
    mouseY = (clientY / window.innerHeight - 0.5) * 2;

    if (!isDragging || focusedIndex !== null) return;

    const deltaX = clientX - lastX;
    dragDistance += Math.abs(deltaX);
    lastX = clientX;

    const sensitivity = 2.4 / Math.min(window.innerWidth, 1000);
    const move = -deltaX * sensitivity;
    targetIndex += move;
    velocity = move;
    updateTitle(targetIndex);
}

function onPointerUp(clientX, clientY) {
    if (!isDragging) return;
    isDragging = false;

    if (dragDistance < 6) {
        if (focusedIndex !== null) {
            setFocusMode(null);
        } else {
            const clickedIdx = findClickedCard(clientX, clientY);
            if (clickedIdx !== null) {
                setFocusMode(clickedIdx);
            }
        }
        return;
    }

    if (focusedIndex === null) {
        targetIndex = Math.round(targetIndex + velocity * 5);
        updateTitle(targetIndex);
    }
}

canvas.addEventListener('mousedown', (e) => onPointerDown(e.clientX));
window.addEventListener('mousemove', (e) => onPointerMove(e.clientX, e.clientY));
window.addEventListener('mouseup', (e) => onPointerUp(e.clientX, e.clientY));

canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length > 0) onPointerDown(e.touches[0].clientX);
}, {
    passive: true
});

window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
}, {
    passive: true
});

window.addEventListener('touchend', (e) => {
    const touch = e.changedTouches[0];
    onPointerUp(touch ? touch.clientX : lastX, touch ? touch.clientY : window.innerHeight / 2);
});

window.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (focusedIndex !== null) return;

    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    targetIndex += delta * 0.0022;
    updateTitle(targetIndex);

    clearTimeout(scrollSnapTimeout);
    scrollSnapTimeout = setTimeout(() => {
        targetIndex = Math.round(targetIndex);
        updateTitle(targetIndex);
    }, 140);
}, {
    passive: false
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && focusedIndex !== null) {
        setFocusMode(null);
        return;
    }
    if (e.key === 'ArrowRight' || e.key === ' ') {
        if (focusedIndex !== null) {
            setFocusMode((focusedIndex + 1) % galleryItems.length);
        } else {
            targetIndex = Math.round(targetIndex) + 1;
            updateTitle(targetIndex);
        }
    }
    if (e.key === 'ArrowLeft') {
        if (focusedIndex !== null) {
            setFocusMode((focusedIndex - 1 + galleryItems.length) % galleryItems.length);
        } else {
            targetIndex = Math.round(targetIndex) - 1;
            updateTitle(targetIndex);
        }
    }
});

let responsiveCamZ = 6.8;

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);

    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.75) {
        responsiveCamZ = 9.2;
    } else if (aspect < 1.2) {
        responsiveCamZ = 7.7;
    } else {
        responsiveCamZ = 6.8;
    }
}
window.addEventListener('resize', resize);
resize();

function render() {
    const ease = isDragging ? 0.22 : 0.09;
    currentIndex += (targetIndex - currentIndex) * ease;

    const targetGlobalFocus = focusedIndex !== null ? 1.0 : 0.0;
    globalFocusBlend += (targetGlobalFocus - globalFocusBlend) * 0.09;

    for (let i = 0; i < galleryItems.length; i++) {
        const targetF = focusedIndex === i ? 1.0 : 0.0;
        focusBlends[i] += (targetF - focusBlends[i]) * 0.09;
    }

    gl.clearColor(0.02, 0.022, 0.028, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.CULL_FACE);

    const screenAspect = canvas.width / canvas.height;
    const fov = Math.PI / 4;
    const projMatrix = perspective(fov, screenAspect, 0.1, 100.0);

    const ribbonCamX = mouseX * 0.55;
    const ribbonCamY = 2.05 - mouseY * 0.22;
    const ribbonCamZ = responsiveCamZ;

    const fullCamX = mouseX * 0.12;
    const fullCamY = 1.68 - mouseY * 0.08;
    const fullCamZ = 4.65;

    const camX = ribbonCamX + (fullCamX - ribbonCamX) * globalFocusBlend;
    const camY = ribbonCamY + (fullCamY - ribbonCamY) * globalFocusBlend;
    const camZ = ribbonCamZ + (fullCamZ - ribbonCamZ) * globalFocusBlend;

    const targetLookY = 0.65 + (0.95 - 0.65) * globalFocusBlend;
    const viewMatrix = lookAt([camX, camY, camZ], [0, targetLookY, 0], [0, 1, 0]);

    const distToPlane = fullCamZ - 0.15;
    const visibleHeightAtPlane = 2 * distToPlane * Math.tan(fov / 2);
    const visibleWidthAtPlane = visibleHeightAtPlane * screenAspect;

    const {
        centers,
        totalLength
    } = getRibbonLayout();
    const total = galleryItems.length;

    const wrappedIndex = ((currentIndex % total) + total) % total;
    const baseIdx = Math.floor(wrappedIndex);
    const frac = wrappedIndex - baseIdx;
    const nextIdx = (baseIdx + 1) % total;

    const startPos = centers[baseIdx];
    const endPos = baseIdx === total - 1 ? totalLength : centers[nextIdx];
    const cameraRibbonX = startPos + (endPos - startPos) * frac;

    latestCardsScreenBounds = [];

    const cardsData = galleryItems.map((item, i) => {
        let arcCenter = centers[i] - cameraRibbonX;
        while (arcCenter > totalLength / 2) arcCenter -= totalLength;
        while (arcCenter < -totalLength / 2) arcCenter += totalLength;

        const width = CARD_HEIGHT * item.aspect;
        const posXZ = evalXZFromArc(arcCenter);
        const fBlend = focusBlends[i];

        const maxFullH = visibleHeightAtPlane * 0.68;
        const maxFullW = visibleWidthAtPlane * 0.86;
        let fullHeight = maxFullH;
        let fullWidth = fullHeight * item.aspect;
        if (fullWidth > maxFullW) {
            fullWidth = maxFullW;
            fullHeight = fullWidth / item.aspect;
        }

        const otherFade = Math.max(0.0, 1.0 - (globalFocusBlend - fBlend) * 1.45);

        const leftXZ = evalXZFromArc(arcCenter - width * 0.5);
        const rightXZ = evalXZFromArc(arcCenter + width * 0.5);
        const pts = [
            projectToScreen([leftXZ.x, 0, leftXZ.z], viewMatrix, projMatrix),
            projectToScreen([rightXZ.x, 0, rightXZ.z], viewMatrix, projMatrix),
            projectToScreen([leftXZ.x, CARD_HEIGHT, leftXZ.z], viewMatrix, projMatrix),
            projectToScreen([rightXZ.x, CARD_HEIGHT, rightXZ.z], viewMatrix, projMatrix),
            projectToScreen([posXZ.x, CARD_HEIGHT * 0.5, posXZ.z], viewMatrix, projMatrix)
        ];
        latestCardsScreenBounds.push({
            index: i,
            depth: posXZ.z,
            minX: Math.min(...pts.map(p => p.x)),
            maxX: Math.max(...pts.map(p => p.x)),
            minY: Math.min(...pts.map(p => p.y)),
            maxY: Math.max(...pts.map(p => p.y))
        });

        return {
            index: i,
            arcCenter,
            width,
            aspect: item.aspect,
            opacity: otherFade,
            depth: fBlend > 0.001 ? 100.0 + fBlend : posXZ.z,
            focusBlend: fBlend,
            fullWidth,
            fullHeight
        };
    });

    cardsData.sort((a, b) => a.depth - b.depth);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);

    const uProjLoc = gl.getUniformLocation(cardProgram, 'uProjection');
    const uViewLoc = gl.getUniformLocation(cardProgram, 'uView');
    const uArcCenterLoc = gl.getUniformLocation(cardProgram, 'uArcCenter');
    const uWidthLoc = gl.getUniformLocation(cardProgram, 'uWidth');
    const uHeightLoc = gl.getUniformLocation(cardProgram, 'uHeight');
    const uOffsetYLoc = gl.getUniformLocation(cardProgram, 'uOffsetY');
    const uAmpLoc = gl.getUniformLocation(cardProgram, 'uAmp');
    const uFreqLoc = gl.getUniformLocation(cardProgram, 'uFreq');
    const uIsReflLoc = gl.getUniformLocation(cardProgram, 'uIsReflection');
    const uOpacityLoc = gl.getUniformLocation(cardProgram, 'uOpacity');
    const uAspectLoc = gl.getUniformLocation(cardProgram, 'uAspect');
    const uFocusBlendLoc = gl.getUniformLocation(cardProgram, 'uFocusBlend');
    const uFullWidthLoc = gl.getUniformLocation(cardProgram, 'uFullWidth');
    const uFullHeightLoc = gl.getUniformLocation(cardProgram, 'uFullHeight');

    gl.useProgram(cardProgram);
    gl.bindVertexArray(cardVAO);

    gl.uniformMatrix4fv(uProjLoc, false, projMatrix);
    gl.uniformMatrix4fv(uViewLoc, false, viewMatrix);
    gl.uniform1f(uAmpLoc, S_AMPLITUDE);
    gl.uniform1f(uFreqLoc, S_FREQUENCY);
    gl.uniform1f(uIsReflLoc, 1.0);
    gl.uniform1f(uHeightLoc, -CARD_HEIGHT);
    gl.uniform1f(uOffsetYLoc, -0.002);

    for (const card of cardsData) {
        if (card.opacity <= 0.001) continue;
        gl.uniform1f(uArcCenterLoc, card.arcCenter);
        gl.uniform1f(uWidthLoc, card.width);
        gl.uniform1f(uOpacityLoc, card.opacity);
        gl.uniform1f(uAspectLoc, card.aspect);
        gl.uniform1f(uFocusBlendLoc, card.focusBlend);
        gl.uniform1f(uFullWidthLoc, card.fullWidth);
        gl.uniform1f(uFullHeightLoc, -card.fullHeight);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[card.index]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertexCount);
    }

    gl.useProgram(floorProgram);
    gl.bindVertexArray(floorVAO);
    gl.uniformMatrix4fv(gl.getUniformLocation(floorProgram, 'uProjection'), false, projMatrix);
    gl.uniformMatrix4fv(gl.getUniformLocation(floorProgram, 'uView'), false, viewMatrix);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.useProgram(cardProgram);
    gl.bindVertexArray(cardVAO);
    gl.uniform1f(uIsReflLoc, 0.0);
    gl.uniform1f(uHeightLoc, CARD_HEIGHT);
    gl.uniform1f(uOffsetYLoc, 0.0);

    for (const card of cardsData) {
        if (card.opacity <= 0.001) continue;
        gl.uniform1f(uArcCenterLoc, card.arcCenter);
        gl.uniform1f(uWidthLoc, card.width);
        gl.uniform1f(uOpacityLoc, card.opacity);
        gl.uniform1f(uAspectLoc, card.aspect);
        gl.uniform1f(uFocusBlendLoc, card.focusBlend);
        gl.uniform1f(uFullWidthLoc, card.fullWidth);
        gl.uniform1f(uFullHeightLoc, card.fullHeight);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[card.index]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, vertexCount);
    }

    requestAnimationFrame(render);
}

requestAnimationFrame(render);