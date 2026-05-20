import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ОБНОВЛЕННЫЕ УГЛЫ
const diceRotations = {
    1: { x: 180, y: 0, z: 0 },
    2: { x: 15, y: 0, z: 45 },
    3: { x: 450, y: 75, z: 165 },
    4: { x: -90, y: -30, z: -15 },
    5: { x: -135, y: 255, z: -30 },
    6: { x: -75.0, y: -30.0, z: -135.0 },
    7: { x: 60, y: 0, z: 180 },
    8: { x: -135, y: 255, z: 180 },
    9: { x: -120, y: -15, z: 60 },
    10: { x: 60, y: 0, z: 330 },
    11: { x: 225.0, y: 0.0, z: -30.0 },
    12: { x: 60, y: 0, z: 30 },
    13: { x: -165, y: -15, z: 330 },
    14: { x: 45.0, y: 180.0, z: -0.0 },
    15: { x: 60, y: 0, z: 105 },
    16: { x: 30.0, y: 240.0, z: -45.0 },
    17: { x: -75.0, y: 150.0, z: 315.0 },
    18: { x: -15, y: 0, z: 75 },
    19: { x: -150.0, y: 60.0, z: 15.0 },
    20: { x: 0, y: 0, z: 0 },
};

function normalizeAngle(degrees) {
    let normalized = degrees % 360;
    if (normalized > 180) normalized -= 360;
    if (normalized < -180) normalized += 360;
    return normalized;
}

function degToRad(degrees) {
    return normalizeAngle(degrees) * Math.PI / 180;
}

function getRotationForNumber(number) {
    const rot = diceRotations[number];
    if (!rot) return { x: 0, y: 0, z: 0 };
    return {
        x: degToRad(rot.x),
        y: degToRad(rot.y),
        z: degToRad(rot.z)
    };
}

// Настройка сцены
const scene = new THREE.Scene();
scene.background = null; // Прозрачный фон

// Камера сверху
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.set(0, 8, 0);
camera.lookAt(0, 0, 0);

// Рендерер
const container = document.getElementById('dice3dContainer');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(300, 300);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// ========== ОСВЕЩЕНИЕ КАК В РЕЖИМЕ НАСТРОЙКИ ==========
// Ambient свет - умеренный
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

// Главный направленный свет
const mainLight = new THREE.DirectionalLight(0xffffff, 1.0);
mainLight.position.set(5, 10, 7);
mainLight.castShadow = true;
scene.add(mainLight);

// Второй свет для подсветки теней
const fillLight = new THREE.DirectionalLight(0xffccaa, 0.6);
fillLight.position.set(-3, 5, 4);
scene.add(fillLight);

// Мягкий свет снизу
const bottomLight = new THREE.PointLight(0x88aaff, 0.4);
bottomLight.position.set(0, -3, 0);
scene.add(bottomLight);

// Теплый свет сзади
const backLight = new THREE.PointLight(0xffaa88, 0.4);
backLight.position.set(0, 2, -4);
scene.add(backLight);

// Группа для кубика
const diceGroup = new THREE.Group();
scene.add(diceGroup);

// Загрузка модели
const loader = new GLTFLoader();
const modelPath = '/models/d20.glb';

loader.load(modelPath,
    (gltf) => {
        const diceModel = gltf.scene;
        diceModel.castShadow = true;
        diceModel.receiveShadow = true;
        diceModel.scale.set(0.03, 0.03, 0.03);
        diceModel.position.set(0, 0, 0);

        // Не меняем материалы модели, оставляем как есть
        diceGroup.add(diceModel);

        const startRot = getRotationForNumber(20);
        diceGroup.rotation.x = startRot.x;
        diceGroup.rotation.y = startRot.y;
        diceGroup.rotation.z = startRot.z;

        console.log('✅ 3D модель загружена');
    },
    undefined,
    (error) => {
        console.error('❌ Ошибка загрузки модели:', error);
    }
);

// Анимация вращения
let isAnimating = false;
let animationStartTime = 0;
let animationDuration = 1200;
let startRotation = { x: 0, y: 0, z: 0 };
let targetRotation = { x: 0, y: 0, z: 0 };

function animateRotation(timestamp) {
    if (!isAnimating) return;

    const elapsed = timestamp - animationStartTime;
    let progress = Math.min(1, elapsed / animationDuration);
    const easeProgress = 1 - Math.pow(1 - progress, 3);

    diceGroup.rotation.x = startRotation.x + (targetRotation.x - startRotation.x) * easeProgress;
    diceGroup.rotation.y = startRotation.y + (targetRotation.y - startRotation.y) * easeProgress;
    diceGroup.rotation.z = startRotation.z + (targetRotation.z - startRotation.z) * easeProgress;

    if (progress < 1) {
        requestAnimationFrame(animateRotation);
    } else {
        isAnimating = false;
        diceGroup.rotation.x = targetRotation.x;
        diceGroup.rotation.y = targetRotation.y;
        diceGroup.rotation.z = targetRotation.z;
    }
}

function rollDiceToNumber(targetNumber) {
    if (isAnimating) return;

    const targetRot = getRotationForNumber(targetNumber);

    const fullRotations = {
        x: (Math.floor(Math.random() * 4) + 3) * Math.PI * 2,
        y: (Math.floor(Math.random() * 4) + 3) * Math.PI * 2,
        z: (Math.floor(Math.random() * 4) + 3) * Math.PI * 2
    };

    startRotation = {
        x: diceGroup.rotation.x,
        y: diceGroup.rotation.y,
        z: diceGroup.rotation.z
    };

    targetRotation = {
        x: targetRot.x + fullRotations.x,
        y: targetRot.y + fullRotations.y,
        z: targetRot.z + fullRotations.z
    };

    isAnimating = true;
    animationStartTime = performance.now();
    requestAnimationFrame(animateRotation);
}

function rotateDiceToNumber(number) {
    if (isAnimating) return;

    const targetRot = getRotationForNumber(number);

    startRotation = {
        x: diceGroup.rotation.x,
        y: diceGroup.rotation.y,
        z: diceGroup.rotation.z
    };

    targetRotation = targetRot;

    isAnimating = true;
    animationStartTime = performance.now();
    requestAnimationFrame(animateRotation);
}

function render() {
    renderer.render(scene, camera);
    requestAnimationFrame(render);
}
render();

const resizeObserver = new ResizeObserver(() => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
});
resizeObserver.observe(container);

window.dice3d = {
    rotateToNumber: rotateDiceToNumber,
    rollToNumber: rollDiceToNumber
};

console.log('🎲 D20 кубик готов! Освещение как в режиме настройки');