<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import * as THREE from 'three';

const props = defineProps({
  payload: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['bar-hover', 'bar-click']);

const containerRef = ref(null);
const canvasRef = ref(null);
const focused = ref(false);
const pointer = new THREE.Vector2();
const raycaster = new THREE.Raycaster();

let renderer;
let scene;
let camera;
let animationFrame;
let barsGroup;
let labelGroup;
let currentIntersectId = null;
let isDragging = false;
let previousPointerX = 0;
let dragDistance = 0;
let userRotationY = 0;

const parsedPayload = computed(() => JSON.parse(props.payload));

function makeTextSprite(text) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 256;
  canvas.height = 96;

  context.fillStyle = 'rgba(15, 23, 42, 0.88)';
  context.roundRect(0, 0, 256, 96, 14);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = '700 32px Arial';
  context.textAlign = 'center';
  context.fillText(text, 128, 58);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.35, 0.5, 1);
  return sprite;
}

function clearGroup(group) {
  group.children.forEach((child) => {
    if (child.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      if (child.material.map) {
        child.material.map.dispose();
      }
      child.material.dispose();
    }
  });
  group.clear();
}

function updateData(jsonData) {
  if (!barsGroup || !labelGroup) {
    return;
  }

  const data = JSON.parse(jsonData);
  clearGroup(barsGroup);
  clearGroup(labelGroup);

  const spacing = 1.45;
  const startX = -((data.items.length - 1) * spacing) / 2;

  data.items.forEach((item, index) => {
    const height = 0.55 + (item.value / data.maxValue) * 4.2;
    const isSelected = data.selectedId === item.id;
    const geometry = new THREE.BoxGeometry(0.8, height, 0.8);
    const material = new THREE.MeshStandardMaterial({
      color: item.color,
      roughness: 0.48,
      metalness: 0.08,
      transparent: true,
      opacity: data.selectedId && !isSelected ? 0.34 : 1,
    });
    const bar = new THREE.Mesh(geometry, material);

    bar.position.set(startX + index * spacing, height / 2, 0);
    bar.userData = { id: item.id, index, label: item.label, value: item.value };
    barsGroup.add(bar);

    const label = makeTextSprite(item.label);
    label.position.set(bar.position.x, -0.22, 0.72);
    labelGroup.add(label);
  });
}

function setupScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color('#f8fafc');

  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 5.2, 8.8);
  camera.lookAt(0, 1.6, 0);

  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const ambient = new THREE.AmbientLight('#ffffff', 1.7);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.1);
  keyLight.position.set(3, 6, 5);
  scene.add(keyLight);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.12, 2.7),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 }),
  );
  base.position.y = -0.08;
  scene.add(base);

  const grid = new THREE.GridHelper(10, 10, '#94a3b8', '#cbd5e1');
  grid.position.y = 0.02;
  scene.add(grid);

  barsGroup = new THREE.Group();
  labelGroup = new THREE.Group();
  scene.add(barsGroup);
  scene.add(labelGroup);

  updateData(props.payload);
}

function resizeRenderer() {
  if (!renderer || !containerRef.value) {
    return;
  }

  const { clientWidth, clientHeight } = containerRef.value;
  renderer.setSize(clientWidth, clientHeight, false);
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
}

function animate() {
  animationFrame = requestAnimationFrame(animate);
  barsGroup.rotation.y = userRotationY;
  labelGroup.rotation.y = userRotationY;
  renderer.render(scene, camera);
}

function setPointer(event) {
  const rect = canvasRef.value.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function handlePointerMove(event) {
  setPointer(event);
  raycaster.setFromCamera(pointer, camera);

  const [hit] = raycaster.intersectObjects(barsGroup.children, false);
  const nextId = hit?.object.userData.id ?? null;

  if (nextId !== currentIntersectId) {
    currentIntersectId = nextId;
    if (hit) {
      emit('bar-hover', hit.object.userData.index, hit.object.userData.value);
    } else {
      emit('bar-hover', null, null);
    }
  }
}

function handleClick(event) {
  if (dragDistance > 4) {
    return;
  }

  setPointer(event);
  raycaster.setFromCamera(pointer, camera);
  const [hit] = raycaster.intersectObjects(barsGroup.children, false);

  if (hit) {
    emit('bar-click', hit.object.userData.id);
  }
}

function handlePointerLeave() {
  isDragging = false;
  currentIntersectId = null;
  emit('bar-hover', null, null);
}

function handlePointerDown(event) {
  isDragging = true;
  previousPointerX = event.clientX;
  dragDistance = 0;
  canvasRef.value?.setPointerCapture(event.pointerId);
  focusCanvas();
}

function handlePointerUp(event) {
  isDragging = false;
  canvasRef.value?.releasePointerCapture(event.pointerId);
}

function handlePointerDrag(event) {
  if (!isDragging) {
    handlePointerMove(event);
    return;
  }

  const deltaX = event.clientX - previousPointerX;
  previousPointerX = event.clientX;
  dragDistance += Math.abs(deltaX);
  userRotationY += deltaX * 0.01;
}

function focusCanvas() {
  canvasRef.value?.focus();
  focused.value = true;
}

function handleBlur() {
  focused.value = false;
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    canvasRef.value?.blur();
    focused.value = false;
  }
}

watch(
  () => props.payload,
  (payload) => updateData(payload),
);

onMounted(() => {
  window.UpdateData = updateData;
  setupScene();
  resizeRenderer();
  animate();

  window.addEventListener('resize', resizeRenderer);
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  cancelAnimationFrame(animationFrame);
  window.removeEventListener('resize', resizeRenderer);
  window.removeEventListener('keydown', handleKeydown);
  delete window.UpdateData;

  clearGroup(barsGroup);
  clearGroup(labelGroup);
  renderer?.dispose();
});
</script>

<template>
  <section class="panel webgl-panel">
    <div class="panel-heading">
      <div>
        <h2>3D-визуализация данных</h2>
      </div>
      <span v-if="focused" class="focus-pill">ESC</span>
    </div>

    <div ref="containerRef" class="webgl-stage">
      <canvas
        ref="canvasRef"
        tabindex="0"
        aria-label="3D столбчатая диаграмма"
        @click="handleClick"
        @focus="focusCanvas"
        @blur="handleBlur"
        @pointerdown="handlePointerDown"
        @pointerup="handlePointerUp"
        @pointermove="handlePointerDrag"
        @pointerleave="handlePointerLeave"
      />
    </div>
  </section>
</template>
