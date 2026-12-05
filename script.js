
import * as THREE from 'three';

import {
    OrbitControls
} from 'three/addons/controls/OrbitControls.js';

// =====================================
// 1. BASIC SETUP
// =====================================

const mount = document.getElementById('scene');
const loading = document.getElementById('loading');

const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2(
    0x071020,
    0.025
);

// CAMERA
const camera = new THREE.PerspectiveCamera(
    42,
    mount.clientWidth / mount.clientHeight,
    0.1,
    100
);

const isMobile = window.innerWidth <= 700;

if (isMobile) {
    camera.position.set(0, 6.5, 17);
} else {
    camera.position.set(7.8, 5.1, 11.8);
}

// RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
    mount.clientWidth,
    mount.clientHeight
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

mount.appendChild(renderer.domElement);

// CAMERA CONTROLS
const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.045;

controls.enablePan = false;

controls.minDistance = 7;
controls.maxDistance = 22;

controls.maxPolarAngle = Math.PI * 0.49;

controls.target.set(0, 2.45, 0);

// =====================================
// 2. LIGHTING
// =====================================

scene.add(
    new THREE.HemisphereLight(
        0xb7d4ff,
        0x182313,
        1.55
    )
);

const mainLight = new THREE.DirectionalLight(
    0xffe2ae,
    3.1
);

mainLight.position.set(-4, 9, 6);
mainLight.castShadow = true;

mainLight.shadow.mapSize.set(2048, 2048);

scene.add(mainLight);

const blueLight = new THREE.PointLight(
    0x5c9dff,
    35,
    16
);

blueLight.position.set(4, 4, 4);
scene.add(blueLight);

const warmLight = new THREE.PointLight(
    0xffc65c,
    45,
    12
);

warmLight.position.set(-3, 3, -3);
scene.add(warmLight);

// =====================================
// 3. CHRISTMAS TREE
// =====================================

const tree = new THREE.Group();

scene.add(tree);

const greenMaterials = [
    new THREE.MeshStandardMaterial({
        color: 0x0d542e,
        roughness: 0.82
    }),

    new THREE.MeshStandardMaterial({
        color: 0x11683a,
        roughness: 0.78
    }),

    new THREE.MeshStandardMaterial({
        color: 0x0b4729,
        roughness: 0.85
    })
];

// TREE LAYERS
for (let i = 0; i < 6; i++) {

    const radius = 2.05 - i * 0.265;

    const geometry = new THREE.ConeGeometry(
        radius,
        1.75,
        12
    );

    const branch = new THREE.Mesh(
        geometry,
        greenMaterials[i % 3]
    );

    branch.position.y = 0.95 + i * 0.78;

    branch.castShadow = true;
    branch.receiveShadow = true;

    tree.add(branch);
}

// TREE TRUNK
const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
        0.28,
        0.38,
        1.15,
        10
    ),

    new THREE.MeshStandardMaterial({
        color: 0x68401f
    })
);

trunk.position.y = 0.25;
trunk.castShadow = true;

tree.add(trunk);

// =====================================
// 4. CHRISTMAS LIGHTS
// =====================================

const bulbColors = [
    0xff334f,
    0xffd45c,
    0x54c8ff,
    0xfff1d0,
    0xb77aff
];

const bulbs = [];
const spiralPoints = [];

const turns = 5.5;
const count = 430;

for (let i = 0; i < count; i++) {

    const t = i / (count - 1);

    const y = 0.35 + t * 5.05;

    const radius = 1.95 * (1 - t) + 0.12;

    const angle = t * Math.PI * 2 * turns;

    const point = new THREE.Vector3(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
    );

    spiralPoints.push(point);

    if (i % 5 === 0) {

        const color = bulbColors[
            Math.floor(
                Math.random() * bulbColors.length
            )
        ];

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.052,
                10,
                10
            ),

            new THREE.MeshStandardMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 2.4,
                roughness: 0.25
            })
        );

        bulb.position.copy(point);

        tree.add(bulb);

        bulbs.push({
            mesh: bulb,
            phase: Math.random() * Math.PI * 2
        });
    }
}

// GOLDEN WIRE
const wire = new THREE.Mesh(
    new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(spiralPoints),
        500,
        0.018,
        5,
        false
    ),

    new THREE.MeshStandardMaterial({
        color: 0xd4a84e,
        metalness: 0.8,
        roughness: 0.3
    })
);

tree.add(wire);

// =====================================
// 5. CHRISTMAS STAR
// =====================================

const starGroup = new THREE.Group();

starGroup.position.y = 6.05;

tree.add(starGroup);

const starShape = new THREE.Shape();

for (let i = 0; i < 10; i++) {

    const angle = Math.PI / 2 + i * Math.PI / 5;

    const radius = i % 2 === 0 ? 0.48 : 0.21;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) {
        starShape.moveTo(x, y);
    } else {
        starShape.lineTo(x, y);
    }
}

starShape.closePath();

const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(starShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.035,
        bevelThickness: 0.035
    }),

    new THREE.MeshStandardMaterial({
        color: 0xffd66e,
        emissive: 0xffb52e,
        emissiveIntensity: 2.8,
        metalness: 0.5,
        roughness: 0.25
    })
);

starGroup.add(star);

const starLight = new THREE.PointLight(
    0xffd16b,
    18,
    7
);

starLight.position.set(0, 6.1, 0);

tree.add(starLight);

// =====================================
// 6. CHRISTMAS ORNAMENTS
// =====================================

for (let i = 0; i < 34; i++) {

    const t = 0.12 + Math.random() * 0.78;

    const y = 0.55 + t * 5;

    const radius = 1.92 * (1 - t) + 0.12;

    const angle = Math.random() * Math.PI * 2;

    const color = bulbColors[
        i % bulbColors.length
    ];

    const ornament = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.105 + Math.random() * 0.055,
            16,
            16
        ),

        new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.65,
            roughness: 0.2,
            emissive: color,
            emissiveIntensity: 0.22
        })
    );

    ornament.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
    );

    ornament.castShadow = true;

    tree.add(ornament);
}

// =====================================
// 7. CHRISTMAS GIFTS
// =====================================

const giftColors = [
    0x9d1835,
    0x173f76,
    0xc49a3d,
    0x286044,
    0x792c70
];

for (let i = 0; i < 5; i++) {

    const size = 0.72 + Math.random() * 0.32;

    const angle = i * Math.PI * 2 / 5;

    const radius = 1.5 + Math.random() * 0.35;

    const gift = new THREE.Group();

    gift.position.set(
        Math.cos(angle) * radius,
        0.05,
        Math.sin(angle) * radius
    );

    // BOX
    const box = new THREE.Mesh(
        new THREE.BoxGeometry(
            size,
            size * 0.78,
            size
        ),

        new THREE.MeshStandardMaterial({
            color: giftColors[i],
            roughness: 0.42,
            metalness: 0.12
        })
    );

    box.position.y = size * 0.39;
    box.castShadow = true;

    gift.add(box);

    // RIBBON
    const ribbonMaterial = new THREE.MeshStandardMaterial({
        color: 0xe9cf83,
        metalness: 0.7,
        roughness: 0.25
    });

    const ribbon1 = new THREE.Mesh(
        new THREE.BoxGeometry(
            size * 0.13,
            size * 0.8,
            size * 1.015
        ),
        ribbonMaterial
    );

    ribbon1.position.y = size * 0.39;

    gift.add(ribbon1);

    const ribbon2 = new THREE.Mesh(
        new THREE.BoxGeometry(
            size * 1.015,
            size * 0.8,
            size * 0.13
        ),
        ribbonMaterial
    );

    ribbon2.position.y = size * 0.39;

    gift.add(ribbon2);

    // BOW
    const bow1 = new THREE.Mesh(
        new THREE.TorusGeometry(
            size * 0.16,
            0.035,
            8,
            20
        ),
        ribbonMaterial
    );

    bow1.position.set(
        -size * 0.12,
        size * 0.85,
        0
    );

    gift.add(bow1);

    const bow2 = bow1.clone();

    bow2.position.x = size * 0.12;

    gift.add(bow2);

    tree.add(gift);
}

// =====================================
// 8. INVISIBLE CLICK AREA
// =====================================

const treeHitbox = new THREE.Mesh(
    new THREE.CylinderGeometry(
        0.18,
        2.3,
        6.5,
        32
    ),

    new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        colorWrite: false,
        depthWrite: false,
        side: THREE.DoubleSide
    })
);

treeHitbox.position.y = 3.0;

tree.add(treeHitbox);

// =====================================
// 9. FUTURISTIC PLATFORM
// =====================================

const platform = new THREE.Group();

scene.add(platform);

const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(
        2.7,
        2.85,
        0.24,
        64
    ),

    new THREE.MeshStandardMaterial({
        color: 0x172337,
        metalness: 0.72,
        roughness: 0.3
    })
);

disc.position.y = -0.1;
disc.receiveShadow = true;

platform.add(disc);

// RING FUNCTION
function createRing(radius, tube, color, y) {

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(
            radius,
            tube,
            10,
            100
        ),

        new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.8,
            roughness: 0.25,
            emissive: color,
            emissiveIntensity: 0.5
        })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;

    platform.add(ring);
}

createRing(2.78, 0.035, 0xc69b4d, 0.035);
createRing(2.35, 0.018, 0x5e9acb, 0.045);
createRing(1.95, 0.012, 0xd6b56d, 0.04);

// PLATFORM LIGHTS
const segments = new THREE.Group();

platform.add(segments);

for (let i = 0; i < 36; i++) {

    const angle = i * Math.PI * 2 / 36;

    const gem = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.055,
            0.035,
            0.22
        ),

        new THREE.MeshStandardMaterial({
            color: i % 3 === 0 ? 0xffd16b : 0x4b91c7,
            emissive: i % 3 === 0 ? 0x9b641b : 0x123b70,
            emissiveIntensity: 1
        })
    );

    gem.position.set(
        Math.cos(angle) * 2.55,
        0.06,
        Math.sin(angle) * 2.55
    );

    gem.rotation.y = -angle;

    segments.add(gem);
}

// =====================================
// 10. GROUND
// =====================================

const ground = new THREE.Mesh(
    new THREE.CircleGeometry(200, 64),

    new THREE.MeshStandardMaterial({
        color: 0x07101c,
        roughness: 1
    })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.24;
ground.receiveShadow = true;

scene.add(ground);

// =====================================
// 11. BACKGROUND STARS
// =====================================

const starPositions = [];

for (let i = 0; i < 900; i++) {

    const radius = 18 + Math.random() * 65;

    const angle = Math.random() * Math.PI * 2;

    const y = Math.random() * 30 - 2;

    starPositions.push(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
    );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
        starPositions,
        3
    )
);

const starField = new THREE.Points(
    starGeometry,

    new THREE.PointsMaterial({
        color: 0xb9cce8,
        size: 0.055,
        transparent: true,
        opacity: 0.8
    })
);

scene.add(starField);

// =====================================
// 12. FALLING SNOW
// =====================================

const snowCount = 700;

const snowPositions = new Float32Array(
    snowCount * 3
);

const snowSpeeds = [];

for (let i = 0; i < snowCount; i++) {

    snowPositions[i * 3] =
        (Math.random() - 0.5) * 22;

    snowPositions[i * 3 + 1] =
        Math.random() * 14;

    snowPositions[i * 3 + 2] =
        (Math.random() - 0.5) * 18;

    snowSpeeds.push(
        0.006 + Math.random() * 0.018
    );
}

const snowGeometry = new THREE.BufferGeometry();

snowGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(
        snowPositions,
        3
    )
);

const snow = new THREE.Points(
    snowGeometry,

    new THREE.PointsMaterial({
        color: 0xe5efff,
        size: 0.045,
        transparent: true,
        opacity: 0.8
    })
);

scene.add(snow);

// =====================================
// 13. BUTTON CONTROLS
// =====================================

let snowOn = true;
let spinOn = true;

document.getElementById('toggleSnow')
    .addEventListener('click', function() {

        snowOn = !snowOn;

        snow.visible = snowOn;

        this.textContent =
            `Salju: ${snowOn ? 'ON' : 'OFF'}`;
    });

document.getElementById('toggleSpin')
    .addEventListener('click', function() {

        spinOn = !spinOn;

        this.textContent =
            `Putaran: ${spinOn ? 'ON' : 'OFF'}`;
    });

// =====================================
// 14. VIONA TREE CLICK SURPRISE
// =====================================

const raycaster = new THREE.Raycaster();

const mouse = new THREE.Vector2();

const lovePopup = document.getElementById('lovePopup');

renderer.domElement.addEventListener(
    'click',
    function(event) {

        const rect =
            renderer.domElement.getBoundingClientRect();

        mouse.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        mouse.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);

        const hits = raycaster.intersectObject(
            treeHitbox,
            false
        );

        if (hits.length > 0) {

            lovePopup.classList.add('show');

        }
    }
);

// CLOSE POPUP
document.getElementById('closePopup')
    .addEventListener('click', function() {

        lovePopup.classList.remove('show');

    });

// CLICK OUTSIDE POPUP
lovePopup.addEventListener('click', function(event) {

    if (event.target === lovePopup) {

        lovePopup.classList.remove('show');

    }
});

// ESC KEY
window.addEventListener('keydown', function(event) {

    if (event.key === 'Escape') {

        lovePopup.classList.remove('show');

    }
});

// =====================================
// 15. ANIMATION
// =====================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    // ROTATING TREE
    if (spinOn) {

        tree.rotation.y = t * 0.12;

        platform.rotation.y = -t * 0.08;

    }

    // STAR MOVEMENT
    starGroup.rotation.y =
        Math.sin(t * 0.8) * 0.18;

    star.scale.setScalar(
        1 + Math.sin(t * 2.5) * 0.045
    );

    // BLINKING LIGHTS
    bulbs.forEach(function(bulb) {

        bulb.mesh.material.emissiveIntensity =
            1.3 +
            Math.abs(
                Math.sin(t * 2.8 + bulb.phase)
            ) * 2.4;

    });

    // SNOW MOVEMENT
    if (snowOn) {

        const positions =
            snowGeometry.attributes.position.array;

        for (let i = 0; i < snowCount; i++) {

            positions[i * 3 + 1] -= snowSpeeds[i];

            positions[i * 3] +=
                0.004 * Math.sin(t + i);

            if (positions[i * 3 + 1] < -0.2) {

                positions[i * 3 + 1] = 14;

                positions[i * 3] =
                    (Math.random() - 0.5) * 22;

            }
        }

        snowGeometry.attributes.position.needsUpdate = true;

    }

    controls.update();

    renderer.render(scene, camera);
}

animate();

// =====================================
// 16. LOADING SCREEN
// =====================================

loading.classList.add('done');

setTimeout(function() {

    loading.remove();

}, 650);

// =====================================
// 17. RESPONSIVE RESIZE
// =====================================

function resizeScene() {

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    if (width === 0 || height === 0) return;

    const mobile = window.innerWidth <= 700;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    // Adjust camera for mobile
    if (mobile) {

        camera.position.set(0, 6.5, 17);

    } else {

        camera.position.set(7.8, 5.1, 11.8);

    }

    controls.target.set(0, 2.45, 0);
    controls.update();
}

window.addEventListener('resize', resizeScene);

// OBSERVE SCENE SIZE
const resizeObserver = new ResizeObserver(function() {

    resizeScene();

});

resizeObserver.observe(mount);
