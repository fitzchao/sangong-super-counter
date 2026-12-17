import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * 6 Subsystems + Overview camera & 3D spatial hotspot coordinates
 * Note: Blender Z-up -> glTF Y-up: (x, y, z)_blender => (x, z, -y)_three
 * Normalized desk bounds in Three.js: X in [-0.96, 0.96], Y in [0, 1.33], Z in [-1.35, 1.35]
 */
export const HOTSPOTS = {
  overview: {
    id: 'overview',
    num: '0',
    label: '整机全景',
    badge: '全景概览 · 6 大系统 · 28 项集成',
    title: '把整个窗口，做成一件产品',
    desc: '以桌体本体为产品，将 28 项常用设备、桌下双资料收纳与强弱电走线统筹集成。自由拖拽 360° 旋转，或点击空间热点平滑聚焦。',
    items: [
      '基准面宽 1500–1600 mm · 进深 2000–3000 mm · 台面高 750–780 mm',
      '碳纤维造型层 + 钣金金属骨架 + 92% 透光亚克力 + 实体面材台面',
      '无醛无苯无 TVOC · 交付即可投用'
    ],
    camPos: [2.7, 1.85, 2.75],
    target: [0.0, 0.56, 0.0],
    pinPos: null,
  },
  sys1: {
    id: 'sys1',
    num: '1',
    label: '桌面收纳 A–C',
    badge: '01 桌面收纳系统 · A–C',
    title: '6S 桌面秩序，台面只留必要操作区',
    desc: '显示器支架(A)、圆形走线孔(B)与翻盖走线槽(C)一体化布置，常用设备各有固定定位，桌面为材料递交与签字留出充裕空间。',
    items: [
      'A 显示器支架：释放台面下方操作空间',
      'B 圆形走线孔：桌面与强弱电共用通道',
      'C 翻盖走线槽：线束隐蔽收口，视觉清爽'
    ],
    camPos: [0.45, 1.75, 1.65],
    target: [-0.08, 0.85, 0.05],
    pinPos: [-0.08, 0.95, 0.08],
  },
  sys2: {
    id: 'sys2',
    num: '2',
    label: '业务受理 D–L',
    badge: '02 业务受理系统 · D–L',
    title: '人机自然对位，告别扭身凑摄像头',
    desc: '将透明 LED 叫号屏、好差评评价器、电容笔、双目识别、高拍仪与内置香氛自然嵌入受理动线，兼顾效率与温度。',
    items: [
      'D 好差评评价器 / E 电容笔 / F 扬声器 / G 透明 LED 叫号屏',
      'H 内置香氛模块 / I 双向摄像头 / J 拾音器',
      'K 二维码与双目识别 / L 高拍仪与身份证识别器'
    ],
    camPos: [-1.45, 1.48, 1.65],
    target: [-0.45, 0.86, 0.55],
    pinPos: [-0.48, 0.86, 0.62],
  },
  sys3: {
    id: 'sys3',
    num: '3',
    label: '办公设备 M–R',
    badge: '03 办公设备组件 · M–R',
    title: '集成是选项，既有 6 类外设开放利旧',
    desc: '液晶显示器、无线键鼠、电话机、电脑主机与打印机均有专属工位与接口预留；未达报废年限的既有信创/Windows 设备可直接平移沿用。',
    items: [
      'N 液晶显示器 / M 电话机 / O 无线鼠标 / P 无线键盘',
      'Q 电脑主机 / R 打印机专属收纳工位',
      '软硬彻底解耦：硬件品牌自选，不捆绑业务软件'
    ],
    camPos: [1.75, 1.55, -1.65],
    target: [0.18, 0.82, -0.35],
    pinPos: [0.16, 1.05, -0.32],
  },
  sys4: {
    id: 'sys4',
    num: '4',
    label: '桌下收纳 S–U',
    badge: '04 桌下收纳系统 · S–U',
    title: '小体积做足大容量，文件随手可取',
    desc: '在 1.5m 紧凑面宽约束下设置两处独立资料与宣传册收纳区及独立文具收纳区，不必在窗口外另接柜体占用大厅通道。',
    items: [
      'S 宣传册收纳 / T 双区文件收纳 / U 独立文具收纳',
      '搭配半透明磨砂亚克力侧板，轻盈通透不显压迫',
      '有限尺度下存量文件就近归置'
    ],
    camPos: [2.15, 1.05, -1.95],
    target: [0.22, 0.45, -0.58],
    pinPos: [0.45, 0.48, -0.52],
  },
  sys5: {
    id: 'sys5',
    num: '5',
    label: '强弱电空腔 V–Z',
    badge: '05 强弱电线路由 · V–Z',
    title: '10–15 根线缆全暗藏，桌与桌手拉手连线',
    desc: '整理舱盖、主机托架、集成插排、斜五孔强电面板与四孔网络面板全部收进桌体空腔，地面免明管明线，强弱电规范分区检修便利。',
    items: [
      'V 整理舱盖 / W 主机托架 / X 集成插排',
      'Y 斜五孔强电面板 / Z 四孔网络面板',
      '旧厅微更新墙顶地不动，打开舱盖窗口间隙即可检修'
    ],
    camPos: [-1.85, 0.92, 1.55],
    target: [-0.12, 0.42, 0.15],
    pinPos: [-0.08, 0.42, 0.25],
  },
  sys6: {
    id: 'sys6',
    num: '6',
    label: '活动家具 α/β',
    badge: '06 活动家具系统 · α / β',
    title: '三模式随席位切换，久坐站立皆自然',
    desc: '受理对象坐凳(α)与工作人员座椅(β)随桌体协同设计，移动席位即可从面对面受办自然过渡至肩并肩帮办或双席位联办。',
    items: [
      'α 受理对象坐凳 · 柔和圆润体量，适配大厅动线',
      'β 工作人员座椅 · 匹配 750–780 mm 无级台面高',
      '切换服务模式只动席位，绝不拆柜台'
    ],
    camPos: [2.45, 1.25, 1.95],
    target: [0.25, 0.42, 0.45],
    pinPos: [0.25, 0.48, 0.72],
  },
};

export function initSuperCounterViewer({ container, loaderEl, loaderTextEl, hotspotLayerEl, onSelect }) {
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    36,
    container.clientWidth / container.clientHeight,
    0.05,
    60
  );
  camera.position.set(...HOTSPOTS.overview.camPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Studio PMREM reflections (Apple hardware studio sheen)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.72;

  // Soft 3-point studio lighting
  const hemi = new THREE.HemisphereLight(0xf6f9fc, 0x1b2026, 0.65);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfffcf8, 1.65);
  keyLight.position.set(3.4, 4.6, 3.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x88e5d8, 0.95);
  rimLight.position.set(-3.2, 2.8, -3.4);
  scene.add(rimLight);

  // Subtle dark studio ground disc with soft contact shadow
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(6, 64),
    new THREE.ShadowMaterial({ opacity: 0.38 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.001;
  ground.receiveShadow = true;
  scene.add(ground);

  // Apple-style silky damped OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.rotateSpeed = 0.68;
  controls.zoomSpeed = 0.75;
  controls.enablePan = false;
  controls.minDistance = 1.35;
  controls.maxDistance = 6.2;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.14;
  controls.target.set(...HOTSPOTS.overview.target);

  // Smooth Apple-style cubic ease-out camera fly-to tween
  let flyAnim = null;
  let autoSpin = true;

  controls.addEventListener('start', () => {
    flyAnim = null;
    autoSpin = false;
  });

  function flyTo(hotspotId) {
    const hs = HOTSPOTS[hotspotId] || HOTSPOTS.overview;
    autoSpin = hotspotId === 'overview';
    flyAnim = {
      startTime: performance.now(),
      duration: 950,
      fromPos: camera.position.clone(),
      toPos: new THREE.Vector3(...hs.camPos),
      fromTarget: controls.target.clone(),
      toTarget: new THREE.Vector3(...hs.target),
    };
    updatePinActive(hs.id);
    if (onSelect) onSelect(hs);
  }

  // Create projected 3D hotspot DOM pins
  const pinEntries = [];
  for (const hs of Object.values(HOTSPOTS)) {
    if (!hs.pinPos) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hs-pin';
    btn.dataset.id = hs.id;
    btn.innerHTML = `<span class="hs-num">${hs.num}</span><span>${hs.label}</span>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      flyTo(hs.id);
    });
    hotspotLayerEl.appendChild(btn);
    pinEntries.push({ id: hs.id, el: btn, world: new THREE.Vector3(...hs.pinPos) });
  }

  function updatePinActive(activeId) {
    for (const p of pinEntries) {
      p.el.classList.toggle('active', p.id === activeId);
    }
  }

  // Load Draco-compressed Web GLB locally
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  gltfLoader.load(
    './models/super-counter.glb',
    (gltf) => {
      const model = gltf.scene;
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      scene.add(model);
      loaderEl.classList.add('hidden');
    },
    (xhr) => {
      if (xhr.total) {
        const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
        loaderTextEl.textContent = `正在加载一体式超级柜台 3D 模型… ${pct}%`;
      }
    },
    (err) => {
      console.error('GLB load failed:', err);
      loaderTextEl.textContent = '3D 模型加载失败，请刷新重试。';
    }
  );

  // Resize handling
  const onResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const projVec = new THREE.Vector3();
  function animate(now) {
    requestAnimationFrame(animate);

    if (flyAnim) {
      const t = Math.min(1, (now - flyAnim.startTime) / flyAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(flyAnim.fromPos, flyAnim.toPos, ease);
      controls.target.lerpVectors(flyAnim.fromTarget, flyAnim.toTarget, ease);
      if (t >= 1) flyAnim = null;
    } else if (autoSpin) {
      // Gentle museum turntable drift until user interacts
      const angle = 0.0014;
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      camera.position.copy(controls.target).add(offset);
    }

    controls.update();
    renderer.render(scene, camera);

    // Project 3D hotspot anchors -> 2D screen coordinates
    const w = container.clientWidth;
    const h = container.clientHeight;
    for (const p of pinEntries) {
      projVec.copy(p.world).project(camera);
      const visible = projVec.z < 1;
      if (visible) {
        const x = (projVec.x * 0.5 + 0.5) * w;
        const y = (-projVec.y * 0.5 + 0.5) * h;
        p.el.style.left = `${x}px`;
        p.el.style.top = `${y}px`;
        p.el.style.display = 'inline-flex';
      } else {
        p.el.style.display = 'none';
      }
    }
  }
  requestAnimationFrame(animate);

  return {
    flyTo,
    reset: () => flyTo('overview'),
    togglePins: (show) => hotspotLayerEl.classList.toggle('pins-hidden', !show),
  };
}
