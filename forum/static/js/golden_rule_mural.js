
import * as THREE from "https://unpkg.com/three@0.184.0/build/three.module.js";

const canvas = document.getElementById("gr-pregos");

if (!canvas) {
    throw new Error("INKA: canvas #gr-pregos não encontrado.");
}

const SRC = canvas.dataset.image;
const IW = 907;
const IH = 1000;
const MM = 0.001;

const PAL = [
    "#121314",
    "#223427",
    "#5F7B44",
    "#B9D188",
    "#F6F6EF"
].map(color => new THREE.Color(color));

const PAL_L = [0, 0.2, 0.46, 0.76, 1];

const notify = name => {
    document.dispatchEvent(new Event(`inka:mural:${name}`));
};

async function initializeMural() {

    // =========================================================
    // 01. IMAGEM ORIGINAL
    // =========================================================

    const img = await new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);

        image.onerror = () => reject(
            new Error(
                `INKA: imagem do mural não carregou: ${SRC}`
            )
        );

        image.src = SRC;
    });

    const cv = document.createElement("canvas");

    cv.width = IW;
    cv.height = IH;

    const cx = cv.getContext("2d", {
        willReadFrequently: true
    });

    if (!cx) {
        throw new Error("INKA: Canvas 2D indisponível.");
    }

    cx.drawImage(img, 0, 0, IW, IH);

    const PX = cx.getImageData(
        0, 0, IW, IH
    ).data;

    // =========================================================
    // 02. MAPEAMENTO ORIGINAL DAS FIGURAS
    // =========================================================

    const FIG = [
        ["C",-250,[[100,95,55,70]],[[30,40],[150,20],[185,90],[175,190],[120,215],[60,200],[20,160]]],
        ["C",-235,[[200,80,48,62]],[[150,30],[250,20],[270,110],[265,170],[230,215],[200,250],[170,200],[160,140]]],
        ["C",-220,[[330,115,52,65]],[[275,60],[380,55],[395,150],[430,190],[420,250],[330,270],[240,270],[230,200],[285,170]]],
        ["C",-245,[[545,70,55,75]],[[450,0],[640,0],[640,120],[620,200],[560,230],[490,220],[450,150]]],
        ["C",-260,[[625,105,45,60]],[[580,20],[680,20],[690,120],[670,190],[600,190],[585,140]]],
        ["C",-215,[[690,155,50,65]],[[635,90],[745,90],[760,180],[790,220],[760,260],[650,260],[620,220],[640,190]]],
        ["C",-230,[[815,150,58,75]],[[750,70],[880,70],[900,170],[880,240],[800,250],[760,220],[750,160]]],
        ["C",-265,[[868,45,40,50]],[[820,0],[907,0],[907,110],[860,110],[825,80]]],
        ["C",-190,[[95,225,70,70]],[[10,170],[160,170],[175,260],[160,300],[175,360],[165,460],[100,470],[0,450],[0,290],[25,270]]],
        ["C",-180,[[800,285,50,55]],[[700,180],[907,180],[907,520],[860,560],[780,520],[740,420],[760,330],[720,240]]],
        ["B",-150,[[430,290,80,110]],[[330,170],[400,125],[470,120],[530,170],[540,260],[500,330],[470,380],[400,400],[350,320],[340,250]]],
        ["B",-130,[[548,230,48,62]],[[490,150],[600,150],[610,280],[640,320],[630,380],[600,480],[480,500],[420,430],[400,360],[460,310],[495,290]]],
        ["B",-70,[[300,310,62,80]],[[215,240],[260,195],[340,205],[360,260],[375,330],[420,400],[445,490],[430,600],[410,700],[400,760],[330,770],[250,720],[160,650],[80,580],[65,500],[90,440],[150,400],[210,350]]],
        ["B",-10,[[190,345,55,62]],[[135,300],[245,300],[260,380],[300,420],[335,450],[325,520],[300,560],[300,640],[350,740],[395,800],[400,840],[360,840],[320,790],[275,720],[230,670],[180,660],[150,600],[140,520],[110,470],[78,430],[100,400],[140,390]]],
        ["B",-60,[[500,470,52,62]],[[445,410],[560,410],[565,520],[600,560],[610,640],[590,700],[540,720],[470,740],[420,700],[410,620],[430,540],[450,520]]],
        ["B",10,[[580,600,48,58]],[[530,520],[610,505],[650,540],[680,620],[700,720],[700,830],[690,880],[610,880],[480,880],[440,820],[460,740],[510,690],[520,620]]],
        ["B",-60,[[630,330,52,68]],[[575,270],[680,250],[720,300],[760,360],[810,410],[840,500],[830,580],[780,650],[720,690],[640,680],[600,620],[590,520],[575,430],[580,360]]],
        ["B",-10,[[735,325,58,60]],[[680,270],[790,275],[800,330],[790,390],[800,440],[810,520],[790,580],[760,640],[740,700],[700,700],[660,610],[640,560],[620,450],[600,390],[630,370],[680,380]]],
        ["A",30,[[125,575,58,68]],[[65,510],[180,505],[200,560],[195,640],[215,700],[200,800],[150,800],[110,720],[70,680],[60,620]]],
        ["A",50,[[48,720,50,62]],[[0,650],[80,650],[110,700],[120,780],[150,820],[150,860],[130,1000],[0,1000]]],
        ["A",40,[[850,585,52,62]],[[795,520],[907,520],[907,880],[870,900],[810,880],[780,820],[760,740],[770,660],[800,640]]],
        ["A",80,[[715,780,55,68]],[[655,710],[775,710],[790,800],[830,860],[860,920],[870,1000],[620,1000],[620,880],[660,840],[655,780]]],
        ["A",90,[[200,775,62,72]],[[135,700],[265,700],[275,800],[300,850],[340,900],[350,1000],[75,1000],[85,900],[130,850],[140,800]]],
        ["A",100,[[545,860,58,72]],[[480,790],[610,790],[620,880],[660,930],[670,1000],[420,1000],[440,930],[480,890]]]
    ].map(([g, z, heads, poly], i) => ({
        g,
        z,
        heads,
        poly,
        i
    }));

    // =========================================================
    // 03. MAPAS DE PROFUNDIDADE E IDENTIFICAÇÃO
    // =========================================================

    const mk = () => {
        const c = document.createElement("canvas");

        c.width = IW;
        c.height = IH;

        return c;
    };

    const depthC = mk();

    const dctx = depthC.getContext("2d", {
        willReadFrequently: true
    });

    const idC = mk();

    const ictx = idC.getContext("2d", {
        willReadFrequently: true
    });

    dctx.fillStyle = "#000";
    dctx.fillRect(0, 0, IW, IH);

    // CORRIGIDO:
    // Contornos e cabeças desenhados sem Path2D.addPath().
    // Preserva as posições originais das figuras.

    [...FIG]
        .sort((a, b) => a.z - b.z)
        .forEach(f => {

            const p = new Path2D();

            f.poly.forEach(([x, y], k) => {
                if (k === 0) {
                    p.moveTo(x, y);
                } else {
                    p.lineTo(x, y);
                }
            });

            p.closePath();

            const lv = Math.round(
                (
                    0.22 +
                    (f.z + 265) / 365 * 0.58
                ) * 255
            );

            // Corpo no mapa de profundidade
            dctx.fillStyle = `rgb(${lv},${lv},${lv})`;
            dctx.fill(p);

            // Corpo no mapa de identificação
            ictx.fillStyle = `rgb(${f.i + 1},0,0)`;
            ictx.fill(p);

            // Cabeças
            f.heads.forEach(([hx, hy, rx, ry]) => {

                const headPath = new Path2D();

                headPath.ellipse(
                    hx,
                    hy,
                    rx,
                    ry,
                    0,
                    0,
                    Math.PI * 2
                );

                // Identificação da cabeça
                ictx.fillStyle = `rgb(${f.i + 1},0,0)`;
                ictx.fill(headPath);

                // Profundidade base
                dctx.fillStyle = `rgb(${lv},${lv},${lv})`;
                dctx.fill(headPath);

                // Volume e iluminação
                dctx.save();

                dctx.globalCompositeOperation = "lighter";

                dctx.translate(hx, hy);
                dctx.scale(rx, ry);

                const g = dctx.createRadialGradient(
                    0,
                    -0.05,
                    0,
                    0,
                    0,
                    1
                );

                g.addColorStop(
                    0,
                    "rgba(60,60,60,1)"
                );

                g.addColorStop(
                    0.6,
                    "rgba(38,38,38,1)"
                );

                g.addColorStop(
                    1,
                    "rgba(0,0,0,1)"
                );

                dctx.fillStyle = g;

                dctx.beginPath();

                dctx.arc(
                    0,
                    0,
                    1,
                    0,
                    Math.PI * 2
                );

                dctx.fill();

                dctx.restore();
            });
        });

    // Suavização da profundidade
    {
        const temp = mk();
        const tc = temp.getContext("2d");

        tc.filter = "blur(5px)";
        tc.drawImage(depthC, 0, 0);

        dctx.clearRect(0, 0, IW, IH);
        dctx.drawImage(temp, 0, 0);
    }

    const DP = dctx.getImageData(
        0,
        0,
        IW,
        IH
    ).data;

    const ID = ictx.getImageData(
        0,
        0,
        IW,
        IH
    ).data;

    // =========================================================
    // 04. MÁSCARA DA INSCRIÇÃO DOURADA
    // =========================================================

    const GOLD = new Uint8Array(IW * IH);
    const GOLDD = new Uint8Array(IW * IH);

    for (let y = 665; y < 820; y++) {
        for (let x = 250; x < 745; x++) {

            const j = (y * IW + x) * 4;

            const r = PX[j];
            const g = PX[j + 1];
            const b = PX[j + 2];

            if (
                r > 120 &&
                g > 100 &&
                g > 0.78 * r &&
                b < 0.75 * g &&
                (r + g) / 2 - b > 38
            ) {
                GOLD[y * IW + x] = 1;
            }
        }
    }

    for (let y = 663; y < 822; y++) {
        for (let x = 248; x < 747; x++) {

            let on = 0;

            for (
                let dy = -2;
                dy <= 2 && !on;
                dy++
            ) {
                for (let dx = -2; dx <= 2; dx++) {

                    if (
                        GOLD[
                            (y + dy) * IW + x + dx
                        ]
                    ) {
                        on = 1;
                        break;
                    }
                }
            }

            GOLDD[y * IW + x] = on;
        }
    }

    // =========================================================
    // 05. DISTRIBUIÇÃO HEXAGONAL DOS PREGOS
    // =========================================================

    const S = 4.6;
    const ROWH = S * Math.sqrt(3) / 2;

    const cols = Math.floor(IW / S);
    const rows = Math.floor(IH / ROWH);

    const lumA = new Float32Array(
        cols * rows
    );

    const cells = [];

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {

            const x =
                c * S +
                (r % 2 ? S / 2 : 0) +
                S / 2;

            const y =
                r * ROWH +
                ROWH / 2;

            if (x >= IW) {
                lumA[r * cols + c] = -1;
                continue;
            }

            let R = 0;
            let G = 0;
            let B = 0;
            let n = 0;

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {

                    const px = Math.min(
                        IW - 1,
                        Math.max(
                            0,
                            (x | 0) + dx
                        )
                    );

                    const py = Math.min(
                        IH - 1,
                        Math.max(
                            0,
                            (y | 0) + dy
                        )
                    );

                    const j = (
                        py * IW + px
                    ) * 4;

                    R += PX[j];
                    G += PX[j + 1];
                    B += PX[j + 2];

                    n++;
                }
            }

            R /= n;
            G /= n;
            B /= n;

            const gold =
                GOLDD[
                    (y | 0) * IW + (x | 0)
                ] === 1;

            lumA[r * cols + c] =
                (
                    0.2126 * R +
                    0.7152 * G +
                    0.0722 * B
                ) / 255;

            cells.push({
                r,
                c,
                x,
                y,
                gold
            });
        }
    }

    // =========================================================
    // 06. DITHERING / PALETA INKA
    // =========================================================

    const sorted = Array
        .from(lumA)
        .filter(v => v >= 0)
        .sort((a, b) => a - b);

    const lo = sorted[
        (sorted.length * 0.02) | 0
    ];

    const hi = sorted[
        (sorted.length * 0.985) | 0
    ];

    const L = Float32Array.from(
        lumA,
        value => {

            if (value < 0) {
                return 0;
            }

            const normalized = Math.min(
                1,
                Math.max(
                    0,
                    (value - lo) / (hi - lo)
                )
            );

            return Math.pow(normalized, 0.9);
        }
    );

    const Q = new Uint8Array(
        cols * rows
    );

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {

            const i = r * cols + c;
            const v = L[i];

            let k = 0;
            let best = 9;

            PAL_L.forEach((p, j) => {

                const d = Math.abs(p - v);

                if (d < best) {
                    best = d;
                    k = j;
                }
            });

            Q[i] = k;

            const error = v - PAL_L[k];

            if (c + 1 < cols) {
                L[i + 1] +=
                    error * 7 / 16;
            }

            if (r + 1 < rows) {

                if (c > 0) {
                    L[i + cols - 1] +=
                        error * 3 / 16;
                }

                L[i + cols] +=
                    error * 5 / 16;

                if (c + 1 < cols) {
                    L[i + cols + 1] +=
                        error / 16;
                }
            }
        }
    }

    // =========================================================
    // 07. CENA THREE.JS
    // =========================================================

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        preserveDrawingBuffer: true
    });

    renderer.setPixelRatio(
        Math.min(
            window.devicePixelRatio || 1,
            1.5
        )
    );

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.2;

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type =
        THREE.PCFShadowMap;

    const scene = new THREE.Scene();

    scene.background =
        new THREE.Color("#121314");

    scene.fog = new THREE.Fog(
        "#121314",
        2.6,
        5.5
    );

    const camera = new THREE.PerspectiveCamera(
        34,
        1,
        0.01,
        20
    );

    const ambient = new THREE.HemisphereLight(
        "#F6F6EF",
        "#223427",
        0.75
    );

    scene.add(ambient);

    const key = new THREE.DirectionalLight(
        "#F6F6EF",
        3.1
    );

    key.position.set(
        -1.25,
        0.85,
        0.62
    );

    key.castShadow = true;

    Object.assign(
        key.shadow.camera,
        {
            left: -0.62,
            right: 0.62,
            top: 0.62,
            bottom: -0.62,
            near: 0.1,
            far: 4
        }
    );

    key.shadow.mapSize.set(
        2048,
        2048
    );

    key.shadow.bias = -0.00015;
    key.shadow.normalBias = 0.0004;

    scene.add(key);

    const rim = new THREE.DirectionalLight(
        "#B9D188",
        0.55
    );

    rim.position.set(
        1,
        -0.4,
        0.35
    );

    scene.add(rim);

    // =========================================================
    // 08. SHADERS ORIGINAIS
    // =========================================================

    const U = {
        uWave: {
            value: 0
        },
        uText: {
            value: 0
        },
        uBreath: {
            value: 0
        },
        uTime: {
            value: 0
        }
    };

    const GLSL = `
        attribute vec4 aP;

        uniform float uWave;
        uniform float uText;
        uniform float uBreath;
        uniform float uTime;

        float nailExt() {

            float rise = smoothstep(
                0.0,
                1.0,
                (uWave - aP.y) / 0.2
            );

            float b = sin(
                uTime * 0.85 +
                aP.z * 3.14159
            ) * uBreath;

            return
                rise * (
                    0.0015 +
                    aP.x * 0.062
                ) +

                rise *
                b *
                0.007 *
                (0.35 + aP.x) +

                aP.w *
                uText *
                0.05;
        }
    `;

    const patch = material => {

        material.onBeforeCompile = shader => {

            Object.assign(
                shader.uniforms,
                U
            );

            shader.vertexShader =
                shader.vertexShader
                    .replace(
                        "#include <common>",
                        "#include <common>\n" +
                        GLSL
                    )
                    .replace(
                        "#include <begin_vertex>",
                        "#include <begin_vertex>\n" +
                        "transformed.z += nailExt();"
                    );
        };

        return material;
    };

    // =========================================================
    // 09. GEOMETRIA DOS PREGOS
    // =========================================================

    const N = cells.length;

    const headGeo = new THREE.LatheGeometry(
        [
            [0, 0],
            [2.05, 0],
            [1.95, 0.7],
            [1.1, 1.2],
            [0, 1.35]
        ].map(([r, y]) =>
            new THREE.Vector2(
                r * MM,
                y * MM
            )
        ),
        9
    ).rotateX(Math.PI / 2);

    const shaftGeo = new THREE.CylinderGeometry(
        0.6 * MM,
        0.5 * MM,
        90 * MM,
        5,
        1,
        true
    )
        .rotateX(Math.PI / 2)
        .translate(
            0,
            0,
            -45 * MM
        );

    const aP = new Float32Array(
        N * 4
    );

    const heads = new THREE.InstancedMesh(
        headGeo,
        patch(
            new THREE.MeshStandardMaterial({
                roughness: 0.5,
                metalness: 0.08
            })
        ),
        N
    );

    const shafts = new THREE.InstancedMesh(
        shaftGeo,
        patch(
            new THREE.MeshStandardMaterial({
                color: "#5c5f58",
                roughness: 0.32,
                metalness: 0.9
            })
        ),
        N
    );

    heads.name = "cabecas_pintadas";
    shafts.name = "pregos_aco";

    const m4 = new THREE.Matrix4();
    const col = new THREE.Color();

    const EPI = [
        [230, 430],
        [700, 410]
    ];

    const maxD =
        Math.hypot(IW, IH) * 0.62;

    cells.forEach((cl, i) => {

        const wx =
            (cl.x - IW / 2) * MM;

        const wy =
            (IH / 2 - cl.y) * MM;

        m4.makeTranslation(
            wx,
            wy,
            0
        );

        heads.setMatrixAt(i, m4);
        shafts.setMatrixAt(i, m4);

        const q = cl.gold
            ? 3
            : Q[cl.r * cols + cl.c];

        const j = (
            (cl.y | 0) * IW +
            (cl.x | 0)
        ) * 4;

        col.copy(PAL[q]).multiplyScalar(
            cl.gold
                ? 1.12
                : 0.93 +
                  Math.random() * 0.1
        );

        heads.setColorAt(i, col);

        const fid = ID[j] - 1;
        const f = FIG[fid];

        const depth =
            DP[j] / 255;

        const d = Math.min(
            ...EPI.map(([ex, ey]) =>
                Math.hypot(
                    cl.x - ex,
                    cl.y - ey
                )
            )
        ) / maxD +
        Math.random() * 0.015;

        const phase = f
            ? (
                f.i % 2
            ) + (
                f.g === "A"
                    ? 0.5
                    : 0
            )
            : 0.25;

        aP.set(
            [
                depth * 0.85 +
                    PAL_L[q] * 0.1,

                d,

                phase,

                cl.gold ? 1 : 0
            ],
            i * 4
        );
    });

    // Instancing: mantém os pregos como objetos 3D,
    // em vez de substituí-los por uma textura plana.

    [heads, shafts].forEach(mesh => {

        mesh.geometry.setAttribute(
            "aP",
            new THREE.InstancedBufferAttribute(
                aP,
                4
            )
        );

        mesh.castShadow =
            mesh === heads;

        mesh.receiveShadow = true;

        mesh.customDepthMaterial = patch(
            new THREE.MeshDepthMaterial({
                depthPacking:
                    THREE.RGBADepthPacking
            })
        );

        mesh.frustumCulled = false;
    });

    heads.instanceColor.needsUpdate = true;

    heads.instanceMatrix.needsUpdate = true;
    shafts.instanceMatrix.needsUpdate = true;

    // =========================================================
    // 10. CHAPA METÁLICA
    // =========================================================

    const plateTex = (() => {

        const c = document.createElement("canvas");

        c.width = 1024;
        c.height = 1024;

        const g = c.getContext("2d");

        g.fillStyle = "#17191a";

        g.fillRect(
            0,
            0,
            1024,
            1024
        );

        for (let i = 0; i < 2600; i++) {

            g.fillStyle = `rgba(${
                Math.random() < 0.5
                    ? "34,52,39"
                    : "18,19,20"
            },${Math.random() * 0.25})`;

            const r =
                Math.random() * 40;

            g.beginPath();

            g.arc(
                Math.random() * 1024,
                Math.random() * 1024,
                r,
                0,
                Math.PI * 2
            );

            g.fill();
        }

        for (let i = 0; i < 900; i++) {

            g.strokeStyle =
                `rgba(246,246,239,${
                    Math.random() * 0.035
                })`;

            g.beginPath();

            const y =
                Math.random() * 1024;

            g.moveTo(0, y);

            g.lineTo(
                1024,
                y +
                Math.random() * 6 -
                3
            );

            g.stroke();
        }

        const texture =
            new THREE.CanvasTexture(c);

        texture.colorSpace =
            THREE.SRGBColorSpace;

        return texture;
    })();

    const plate = new THREE.Mesh(
        new THREE.BoxGeometry(
            IW * MM + 0.05,
            IH * MM + 0.05,
            0.012
        ),
        new THREE.MeshStandardMaterial({
            map: plateTex,
            roughness: 0.62,
            metalness: 0.55
        })
    );

    plate.position.z = -0.006;

    plate.receiveShadow = true;
    plate.name = "chapa";

    scene.add(
        plate,
        heads,
        shafts
    );

    // =========================================================
    // 11. TIMELINE CINEMATOGRÁFICA ORIGINAL
    // =========================================================

    const T = 40;

    const ss = (a, b, t) => {

        const x = Math.min(
            1,
            Math.max(
                0,
                (t - a) / (b - a)
            )
        );

        return x * x * (3 - 2 * x);
    };

    const P = (px, py) => [
        (px - IW / 2) * MM,
        (IH / 2 - py) * MM
    ];

    const KEYS = [
        [
            0,
            [0, 0, 1.78],
            [0, 0, 0]
        ],
        [
            5,
            [-0.05, 0.02, 1.6],
            [0, 0, 0]
        ],
        [
            12,
            [-0.78, 0.1, 0.62],
            [...P(240, 420), 0.03]
        ],
        [
            19,
            [-0.05, -0.32, 0.62],
            [...P(560, 470), 0.03]
        ],
        [
            25,
            [0.82, 0.38, 0.82],
            [...P(690, 400), 0.02]
        ],
        [
            31,
            [0.06, -0.26, 1.12],
            [...P(495, 745), 0.02]
        ],
        [
            36,
            [0, 0, 1.7],
            [0, 0, 0]
        ],
        [
            40,
            [0, 0, 1.78],
            [0, 0, 0]
        ]
    ];

    const cr = (
        p0,
        p1,
        p2,
        p3,
        t
    ) => {

        const t2 = t * t;
        const t3 = t2 * t;

        return 0.5 * (
            2 * p1 +

            (-p0 + p2) * t +

            (
                2 * p0 -
                5 * p1 +
                4 * p2 -
                p3
            ) * t2 +

            (
                -p0 +
                3 * p1 -
                3 * p2 +
                p3
            ) * t3
        );
    };

    function camAt(t) {

        let i = 0;

        while (
            i < KEYS.length - 2 &&
            KEYS[i + 1][0] <= t
        ) {
            i++;
        }

        const k0 =
            KEYS[Math.max(0, i - 1)];

        const k1 = KEYS[i];
        const k2 = KEYS[i + 1];

        const k3 =
            KEYS[
                Math.min(
                    KEYS.length - 1,
                    i + 2
                )
            ];

        const u =
            (t - k1[0]) /
            (k2[0] - k1[0]);

        const e =
            u * u * (3 - 2 * u);

        return [1, 2].map(s =>
            [0, 1, 2].map(a =>
                cr(
                    k0[s][a],
                    k1[s][a],
                    k2[s][a],
                    k3[s][a],
                    e
                )
            )
        );
    }

    // =========================================================
    // 12. MOUSE E RESPONSIVIDADE
    // =========================================================

    const mouse = {
        x: 0,
        y: 0,
        sx: 0,
        sy: 0
    };

    canvas.addEventListener(
        "pointermove",
        event => {

            const rect =
                canvas.getBoundingClientRect();

            if (
                rect.width <= 0 ||
                rect.height <= 0
            ) {
                return;
            }

            mouse.x =
                (
                    event.clientX -
                    rect.left
                ) / rect.width - 0.5;

            mouse.y =
                (
                    event.clientY -
                    rect.top
                ) / rect.height - 0.5;
        }
    );

    function resize() {

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        if (!w || !h) {
            return;
        }

        renderer.setSize(
            w,
            h,
            false
        );

        camera.aspect = w / h;

        camera.fov =
            w / h < 0.9
                ? 46
                : 34;

        camera.updateProjectionMatrix();
    }

    window.addEventListener(
        "resize",
        resize
    );

    resize();

    // =========================================================
    // 13. ANIMAÇÃO DE 16 SEGUNDOS
    // =========================================================

    const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // A animação original tem 40 segundos.
    // Aqui ela é reproduzida em 16 segundos.

    const DURATION = 16;

    let start = null;
    let raf = 0;
    let playing = false;

    function draw(t, now) {

        U.uTime.value =
            now / 1000;

        U.uWave.value =
            1.25 *
            ss(4.5, 15, t) *
            (
                1 -
                ss(35, 39.5, t)
            );

        U.uText.value =
            ss(21, 26, t) *
            (
                1 -
                ss(33.5, 36.5, t)
            );

        U.uBreath.value =
            ss(13, 18, t) *
            (
                1 -
                ss(33, 36, t)
            );

        const [pos, tgt] = camAt(t);

        mouse.sx +=
            (
                mouse.x -
                mouse.sx
            ) * 0.04;

        mouse.sy +=
            (
                mouse.y -
                mouse.sy
            ) * 0.04;

        camera.position.set(
            pos[0] +
                mouse.sx * 0.12,

            pos[1] -
                mouse.sy * 0.08,

            pos[2]
        );

        camera.up.set(
            0,
            1,
            0
        );

        camera.lookAt(
            tgt[0],
            tgt[1],
            tgt[2]
        );

        renderer.render(
            scene,
            camera
        );
    }

    // =========================================================
    // 14. OBRA COMPLETA E PARADA NO CARREGAMENTO
    // =========================================================

    function still() {

        // Relevo completamente formado.
        // Não deixa os pregos escondidos.

        U.uTime.value = 0;
        U.uWave.value = 1.25;
        U.uText.value = 1;
        U.uBreath.value = 0;

        mouse.sx = 0;
        mouse.sy = 0;

        camera.position.set(
            0,
            0,
            1.78
        );

        camera.up.set(
            0,
            1,
            0
        );

        camera.lookAt(
            0,
            0,
            0
        );

        renderer.render(
            scene,
            camera
        );
    }

    // =========================================================
    // 15. FINALIZAÇÃO
    // =========================================================

    function finish() {

        if (raf) {
            cancelAnimationFrame(raf);
        }

        raf = 0;
        start = null;
        playing = false;

        // Devolve a obra à composição completa.
        still();

        // Só agora o HTML libera o texto informativo.
        notify("finished");
    }

    // =========================================================
    // 16. LOOP DA ANIMAÇÃO
    // =========================================================

    function tick(now) {

        if (!playing) {
            return;
        }

        if (start === null) {
            start = now;
        }

        const progress = Math.min(
            1,
            (now - start) /
                (DURATION * 1000)
        );

        draw(
            progress * T,
            now
        );

        if (progress >= 1) {
            finish();
            return;
        }

        raf = requestAnimationFrame(tick);
    }

    // =========================================================
    // 17. BOTÃO DE INÍCIO
    // =========================================================

    function play() {

        if (raf) {
            cancelAnimationFrame(raf);
        }

        raf = 0;
        start = null;
        playing = false;

        if (reduce) {
            finish();
            return;
        }

        // Apresenta o primeiro quadro da sequência.
        draw(0, performance.now());

        playing = true;

        raf = requestAnimationFrame(tick);
    }

    document.addEventListener(
        "inka:mural:play",
        play
    );

    // =========================================================
    // 18. REDIMENSIONAMENTO
    // =========================================================

    const ro = new ResizeObserver(() => {

        resize();

        if (!playing) {
            still();
        }
    });

    ro.observe(canvas);

    // =========================================================
    // 19. PRIMEIRA RENDERIZAÇÃO
    // =========================================================

    // Cria a imagem tridimensional antes de revelar o canvas.
    still();

    // Mostra os pregos, não uma tela vazia.
    canvas.classList.add("is-ready");

    // Libera o botão de animação.
    notify("ready");

    console.info(
        `INKA: mural 3D inicializado com ${N} pregos.`
    );
}

// =============================================================
// 20. PROTEÇÃO CONTRA FALHAS
// =============================================================

initializeMural().catch(error => {

    console.error(
        "INKA: falha ao inicializar o mural 3D.",
        error
    );

    // Mantém o canvas invisível para preservar
    // a imagem de fallback que está atrás dele.
    canvas.classList.remove("is-ready");

    notify("error");
});
