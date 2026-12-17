import { initSuperCounterViewer } from './viewer3d.js';

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

// =========================================================================
// 1. APPLE VISION PRO STICKY HERO SCRIM + MULTI-LAYER PARALLAX ENGINE (60fps)
// =========================================================================
const navEl = document.getElementById('site-nav');
const progressEl = document.getElementById('scroll-progress');
const heroTrack = document.getElementById('vp-hero-track');
const heroMedia = document.getElementById('vp-hero-media');
const heroVideo = document.getElementById('vp-hero-video');
const heroLockup = document.getElementById('vp-hero-lockup');
const cornerVignette = document.getElementById('vp-corner-vignette');
const heroScrim = document.getElementById('vp-hero-scrim');
const heroReveal = document.getElementById('vp-hero-reveal');
const parallaxImgs = [...document.querySelectorAll('img[data-parallax]')];
const keynoteEl = document.querySelector('[data-keynote-scale]');

// Scroll Spy section-to-nav mapping (syncs both desktop nav & mobile drawer)
const SPY_SECTIONS = [
  { id: 'pains', key: 'pains' },
  { id: 'explore-3d', key: 'explore-3d' },
  { id: 'modes', key: 'modes' },
  { id: 'sensory', key: 'modes' },
  { id: 'materials', key: 'materials' },
  { id: 'modular', key: 'materials' },
  { id: 'decoupling', key: 'decoupling' },
  { id: 'scale', key: 'scale' },
  { id: 'resources', key: 'scale' },
]
  .map((item) => ({ ...item, el: document.getElementById(item.id) }))
  .filter((item) => item.el);
const spyLinks = [...document.querySelectorAll('[data-spy]')];
let activeSpyKey = '';

function updateScrollSpy(vh) {
  let nextKey = '';
  const threshold = Math.max(96, vh * 0.34);
  for (const sec of SPY_SECTIONS) {
    const top = sec.el.getBoundingClientRect().top;
    if (top <= threshold) nextKey = sec.key;
  }
  if (nextKey === activeSpyKey) return;
  activeSpyKey = nextKey;
  for (const a of spyLinks) {
    const isMatch = a.dataset.spy === activeSpyKey;
    a.classList.toggle('active', isMatch);
    if (isMatch) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}

// Mobile Nav Drawer Toggle
const menuToggleBtn = document.getElementById('nav-menu-toggle');
const mobileDrawer = document.getElementById('mobile-nav-drawer');
function setMobileMenu(open) {
  if (!navEl || !menuToggleBtn || !mobileDrawer) return;
  navEl.classList.toggle('menu-open', open);
  menuToggleBtn.setAttribute('aria-expanded', String(open));
  menuToggleBtn.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
  mobileDrawer.setAttribute('aria-hidden', String(!open));
}
if (menuToggleBtn && mobileDrawer) {
  menuToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMobileMenu(!navEl.classList.contains('menu-open'));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });
  document.addEventListener('click', (e) => {
    if (navEl.classList.contains('menu-open') && !navEl.contains(e.target)) {
      setMobileMenu(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navEl.classList.contains('menu-open')) {
      setMobileMenu(false);
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && navEl.classList.contains('menu-open')) {
      setMobileMenu(false);
    }
  });
}

let ticking = false;
function updateScrollEffects() {
  ticking = false;
  const vh = window.innerHeight || 1;
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

  // Top progress hairline & transparent header at initial unscrolled top
  progressEl.style.width = `${clamp(scrollY / maxScroll) * 100}%`;
  navEl.classList.toggle('nav-at-top', scrollY <= 16);

  // Apple Vision Pro Sticky Hero Choreography
  if (heroTrack) {
    const rect = heroTrack.getBoundingClientRect();
    const totalScrollable = Math.max(1, heroTrack.offsetHeight - vh);
    const p = clamp(-rect.top / totalScrollable);

    // Subtle slow zoom on full-bleed product photography
    const zoom = 1 + p * 0.09;
    heroMedia.style.transform = `scale(${zoom.toFixed(4)}) translate3d(0, ${(p * -14).toFixed(1)}px, 0)`;

    // Bottom-left product lockup glides up & fades cleanly (0% -> 30%)
    const lockupFade = 1 - smoothstep(0.04, 0.30, p);
    heroLockup.style.opacity = lockupFade.toFixed(3);
    heroLockup.style.transform = `translate3d(0, ${((1 - lockupFade) * -32).toFixed(1)}px, 0)`;
    cornerVignette.style.opacity = lockupFade.toFixed(3);

    // Dark frosted scrim fades smoothly in (18% -> 56%)
    const scrimOp = smoothstep(0.16, 0.56, p);
    heroScrim.style.opacity = scrimOp.toFixed(3);

    // Statement & CTAs emerge from below (32% -> 72%)
    const rev = smoothstep(0.30, 0.72, p);
    heroReveal.style.opacity = rev.toFixed(3);
    heroReveal.style.transform = `translate3d(0, ${((1 - rev) * 56).toFixed(1)}px, 0) scale(${(0.95 + rev * 0.05).toFixed(4)})`;
    heroReveal.classList.toggle('interactive', rev > 0.55);

    // Adapt top glass nav over dark scrim + pause hero video when fully offscreen (battery friendly)
    if (heroVideo) {
      if (rect.bottom < -120 && !heroVideo.paused) heroVideo.pause();
      else if (rect.bottom >= -120 && heroVideo.paused) heroVideo.play().catch(() => {});
    }
    const overDarkHero = rect.bottom > 80 && scrimOp > 0.45;
    const exploreRect = document.getElementById('explore-3d')?.getBoundingClientRect();
    const sensoryRect = document.getElementById('sensory')?.getBoundingClientRect();
    const overDarkSec =
      (exploreRect && exploreRect.top <= 56 && exploreRect.bottom > 56) ||
      (sensoryRect && sensoryRect.top <= 56 && sensoryRect.bottom > 56);
    navEl.classList.toggle('nav-over-dark', Boolean(overDarkHero || overDarkSec));
  }

  // Multi-layer image scroll parallax
  for (const img of parallaxImgs) {
    const frame = img.closest('.parallax-frame');
    if (!frame) continue;
    const r = frame.getBoundingClientRect();
    if (r.bottom < -80 || r.top > vh + 80) continue;
    const speed = parseFloat(img.dataset.parallax || '0.14');
    const centerNorm = (r.top + r.height * 0.5 - vh * 0.5) / vh;
    const offset = centerNorm * speed * -180;
    img.style.transform = `scale(1.13) translate3d(0, ${offset.toFixed(1)}px, 0)`;
  }

  // Scroll Spy active section highlight
  updateScrollSpy(vh);

  // Keynote-style gentle scale-in on the 3D Stage container
  if (keynoteEl) {
    const r = keynoteEl.getBoundingClientRect();
    const t = clamp(1 - Math.abs((r.top + r.height * 0.45 - vh * 0.5) / (vh * 0.95)));
    const sc = 0.945 + smoothstep(0, 1, t) * 0.055;
    keynoteEl.style.transform = `scale(${sc.toFixed(4)})`;
  }
}

window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  },
  { passive: true }
);
window.addEventListener('resize', updateScrollEffects);
updateScrollEffects();

// =========================================================================
// 2. STAGGERED AOS-STYLE ENTRANCE ANIMATIONS + ANIMATED METRIC COUNTERS
// =========================================================================
const aosObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const delay = parseInt(e.target.dataset.aosDelay || '0', 10);
      if (delay > 0) e.target.style.transitionDelay = `${delay}ms`;
      e.target.classList.add('aos-in');
      aosObserver.unobserve(e.target);
    }
  },
  { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('[data-aos]').forEach((el) => aosObserver.observe(el));

// Ergonomic metric count-up animation
const countObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const target = parseInt(el.dataset.target || '0', 10);
      const start = performance.now();
      const dur = 900;
      const tick = (now) => {
        const t = clamp((now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    }
  },
  { threshold: 0.5 }
);
document.querySelectorAll('.count-num').forEach((el) => countObserver.observe(el));

// Subtle VisionOS 3D card tilt on desktop pointers
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// =========================================================================
// 3. APPLE-STYLE 3D VIEWER + HOTSPOT PANEL SYNC
// =========================================================================
const dockPills = [...document.querySelectorAll('.dock-pill')];
const hcBadge = document.getElementById('hc-badge');
const hcTitle = document.getElementById('hc-title');
const hcDesc = document.getElementById('hc-desc');
const hcItems = document.getElementById('hc-items');

function renderHotspotCard(hs) {
  hcBadge.textContent = hs.badge;
  hcTitle.textContent = hs.title;
  hcDesc.textContent = hs.desc;
  hcItems.innerHTML = hs.items.map((item) => `<li>${item}</li>`).join('');
  dockPills.forEach((btn) => {
    const isMatch = btn.dataset.hotspot === hs.id;
    btn.classList.toggle('active', isMatch);
    if (isMatch && window.innerWidth <= 960) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });
}

const viewer = initSuperCounterViewer({
  container: document.getElementById('three-container'),
  loaderEl: document.getElementById('three-loader'),
  loaderTextEl: document.getElementById('loader-text'),
  hotspotLayerEl: document.getElementById('hotspot-layer'),
  onSelect: renderHotspotCard,
});

dockPills.forEach((btn) => {
  btn.addEventListener('click', () => viewer.flyTo(btn.dataset.hotspot));
});
document.getElementById('btn-reset-cam').addEventListener('click', () => viewer.reset());
document.getElementById('hc-close').addEventListener('click', () => viewer.reset());

let pinsVisible = true;
const togglePinsBtn = document.getElementById('btn-toggle-pins');
togglePinsBtn.addEventListener('click', () => {
  pinsVisible = !pinsVisible;
  viewer.togglePins(pinsVisible);
  togglePinsBtn.textContent = pinsVisible ? '热点标注：开' : '热点标注：关';
  togglePinsBtn.classList.toggle('active', pinsVisible);
});

// =========================================================================
// 4. SERVICE MODES SWITCHER (S04)
// =========================================================================
const MODE_DATA = {
  face: {
    status: '已交付主力模式 · M001',
    heading: '面对面受办：常规高频业务的标准秩序',
    text: '工作人员与群众相对而坐，业务受理设备自然对位，适合咨询、递交材料、身份核验与电子签字确认；双侧操作区互不侵占。',
    img: './renders/02_citizen_view.jpg',
    caption: '当前视角：面对面受办 · 受理对象视角 (a)',
  },
  side: {
    status: '已交付主力模式 · M002',
    heading: '肩并肩帮办：无需拆柜台的协同服务',
    text: '调整席位配置即可让工作人员坐于群众身侧共同查看屏幕、协助网办填报，彻底告别“要做肩并肩先拆柜台”的改造困局。',
    img: './renders/01_hero_light.jpg',
    caption: '当前视角：肩并肩帮办 · 侧翼协同视角',
  },
  dual: {
    status: '已交付主力模式 · M003',
    heading: '双席位联办：跨部门综合窗口高效协同',
    text: '双工位一体化联排组合，强弱电桌体空腔手拉手贯通，高效承接复杂联办事项，并可根据潮汐客流动态增减席位。',
    img: './renders/03_staff_view.jpg',
    caption: '当前视角：双席位联办 · 工作人员与双收纳视角 (b)',
  },
};

const modePills = [...document.querySelectorAll('.mode-pill')];
const modeImg = document.getElementById('mode-img');
const modeHeading = document.getElementById('mode-heading');
const modeText = document.getElementById('mode-text');
const modeCaption = document.getElementById('mode-caption');
const modeStatus = document.querySelector('.mode-status');

modePills.forEach((btn) => {
  btn.addEventListener('click', () => {
    const d = MODE_DATA[btn.dataset.mode];
    if (!d) return;
    modePills.forEach((b) => b.classList.toggle('active', b === btn));
    modeStatus.textContent = d.status;
    modeHeading.textContent = d.heading;
    modeText.textContent = d.text;
    modeCaption.textContent = d.caption;
    modeImg.style.opacity = '0.35';
    setTimeout(() => {
      modeImg.src = d.img;
      modeImg.style.opacity = '1';
    }, 140);
  });
});

// =========================================================================
// 5. ACRYLIC COLORWAY SWITCHER (S06)
// =========================================================================
const SWATCH_DATA = {
  teal: {
    name: '烟熏青绿',
    hex: '#5a8f8e',
    accent: '#3e6e6d',
    finish: '半透磨砂工艺',
    caption: '烟熏青绿 · 半透磨砂亚克力',
    scene: '冷静通透的青绿层次，呼应现代政务大厅的理性秩序感',
  },
  olive: {
    name: '三工橄榄绿',
    hex: '#667d34',
    accent: '#546927',
    finish: '半透磨砂工艺',
    caption: '三工橄榄绿 · 品牌定制亚克力',
    scene: '温润自然的生态绿意，柔化公共空间冷硬氛围并契合绿色采购语境',
  },
  frost: {
    name: '雾白全透',
    hex: '#dce4e6',
    accent: '#5d6b73',
    finish: '92% 高透光轻雾工艺',
    caption: '雾白全透 · 92% 高透亚克力',
    scene: '极简纯净的轻盈视觉，零违和融入任意既有大理石、木饰面或素白大厅',
  },
  slate: {
    name: '莫兰迪灰蓝',
    hex: '#8a99a8',
    accent: '#506478',
    finish: '低饱和莫兰迪磨砂',
    caption: '莫兰迪灰蓝 · 半透磨砂亚克力',
    scene: '克制沉稳的建筑灰蓝色调，适合旗舰级政务中心与综合审批大厅',
  },
  apricot: {
    name: '暖杏活力色',
    hex: '#d98a5b',
    accent: '#b36132',
    finish: '水果多巴胺半透工艺',
    caption: '暖杏活力色 · 多巴胺定制亚克力',
    scene: '点亮素色老旧大厅的温暖活力焦点，显著提升群众办事的情绪温度',
  },
};

const swatchBtns = [...document.querySelectorAll('.swatch-bar .swatch')];
const materialLayers = [...document.querySelectorAll('#material-photo .material-layer')];
const swatchDotMini = document.getElementById('swatch-dot-mini');
const swatchCaptionText = document.getElementById('swatch-caption-text');
const swatchNameEl = document.getElementById('swatch-name');
const swatchFinishEl = document.getElementById('swatch-finish');
const swatchSceneEl = document.getElementById('swatch-scene');
const materialPillNote = document.getElementById('material-pill-note');

function selectMaterialColor(key) {
  const info = SWATCH_DATA[key];
  if (!info) return;
  swatchBtns.forEach((btn) => {
    const isMatch = btn.dataset.color === key;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
  });
  materialLayers.forEach((img) => {
    img.classList.toggle('is-active', img.dataset.color === key);
  });
  if (swatchDotMini) swatchDotMini.style.backgroundColor = info.hex;
  if (swatchCaptionText) swatchCaptionText.textContent = info.caption;
  if (swatchNameEl) swatchNameEl.textContent = info.name;
  if (swatchFinishEl) swatchFinishEl.textContent = info.finish;
  if (swatchSceneEl) swatchSceneEl.textContent = info.scene;
  if (materialPillNote) materialPillNote.style.color = info.accent;
}

swatchBtns.forEach((btn) => {
  btn.addEventListener('click', () => selectMaterialColor(btn.dataset.color));
});

// Preload all 5 acrylic renders once S06 enters near viewport for instant switching
const materialsSec = document.getElementById('materials');
if (materialsSec) {
  const preloadObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      materialLayers.forEach((img) => {
        img.loading = 'eager';
      });
      preloadObserver.disconnect();
    },
    { rootMargin: '400px 0px' }
  );
  preloadObserver.observe(materialsSec);
}

// =========================================================================
// 6. CONSULTATION MODAL
// =========================================================================
const modal = document.getElementById('consult-modal');
document.getElementById('btn-consult').addEventListener('click', () => (modal.hidden = false));
document.getElementById('modal-close').addEventListener('click', () => (modal.hidden = true));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.hidden = true;
});
document.getElementById('consult-form').addEventListener('submit', (e) => {
  e.preventDefault();
  alert('已收到您的项目咨询需求（原型演示），团队将携《产品特点说明》《快速指南》与 3D 排布试算与您联系。');
  modal.hidden = true;
  e.target.reset();
});
