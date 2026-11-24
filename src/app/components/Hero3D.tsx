import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { SERVICES } from "../constants";
import { CoveragePlan, ZONES } from "./CoveragePlan";

/**
 * The hero object: the six-room floor plan as a physical model on a dark stage.
 * Rooms rise once on load while the camera settles; hi-vis staff then patrol the roofs.
 * Drag to orbit, hover or tap a room to light it, click to open that service.
 * Rooms are also reachable as plain links in the legend below, so the canvas itself is decorative for keyboard and screen-reader users.
 */

const S = 1 / 40;                  // plan units -> world units
const CX = 260, CY = 210;          // plan centre
const HEIGHT: Record<string, number> = { housekeeping: 2.2, pantry: 1.4, technical: 1.8, "data-entry": 1.2, payroll: 1.6, staffing: 1.0 };
const INK = 0x0b2540, HIVIS = 0xffc20e, WHITE = 0xffffff;
const STAFF_PER_ROOM = 3;

const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

function labelTexture(code: string, name: string) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const g = c.getContext("2d")!;
  const draw = () => {
    g.clearRect(0, 0, 512, 256);
    g.fillStyle = "#0B2540";
    g.textBaseline = "alphabetic";
    g.font = "800 130px 'Archivo Variable', Archivo, Arial, sans-serif";
    g.fillText(code, 8, 130);
    g.font = "600 52px 'Public Sans Variable', Arial, sans-serif";
    g.fillText(name, 10, 206);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  document.fonts?.ready.then(() => { draw(); tex.needsUpdate = true; });
  return tex;
}

type Props = { active: string | null; onActive: (slug: string | null) => void };

export default function Hero3D({ active, onActive }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const activeRef = useRef(active);
  activeRef.current = active;
  const cbs = useRef({ onActive, navigate });
  cbs.current = { onActive, navigate };
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = mount.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y"; // vertical swipes still scroll the page on phones

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    const home = new THREE.Vector3(8.5, 9.5, 11.5).multiplyScalar(1.7);
    const start = new THREE.Vector3(-9, 16, 14).multiplyScalar(1.7);
    camera.position.copy(reduce ? home : start);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.2;
    controls.minAzimuthAngle = -0.3;   // home view sits at ~0.64 rad; keep the back of the model out of frame
    controls.maxAzimuthAngle = 1.5;
    controls.enabled = reduce;
    controls.target.set(0, 0.3, 0);

    // Light: a soft sky, one sun that throws the rooms' shadows onto the stage.
    scene.add(new THREE.HemisphereLight(0xdbe8f5, 0x0b2540, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 3.2);
    sun.position.set(-6, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    // Stage: dark slab, faint grid, shadow catcher.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(30, 30, 0x4a6075, 0x4a6075);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    grid.position.y = 0.002;
    scene.add(grid);

    // Rooms.
    const unit = new THREE.BoxGeometry(1, 1, 1);
    unit.translate(0, 0.5, 0);
    const edgeGeo = new THREE.EdgesGeometry(unit);
    const edgeMat = new THREE.LineBasicMaterial({ color: INK });
    const colA = new THREE.Color(WHITE), colB = new THREE.Color(HIVIS);

    const rooms = ZONES.map((z, i) => {
      const w = z.w * S - 0.1, d = z.h * S - 0.1;
      const cx = (z.x + z.w / 2 - CX) * S, cz = (z.y + z.h / 2 - CY) * S;
      const mat = new THREE.MeshStandardMaterial({ color: WHITE, roughness: 0.85, metalness: 0 });
      const mesh = new THREE.Mesh(unit, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.position.set(cx, 0, cz);
      mesh.scale.set(w, 0.001, d);
      mesh.userData.slug = z.slug;
      mesh.add(new THREE.LineSegments(edgeGeo, edgeMat));
      scene.add(mesh);

      const name = SERVICES.find((s) => s.slug === z.slug)?.shortTitle ?? z.slug;
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, 1.4),
        new THREE.MeshBasicMaterial({ map: labelTexture(z.code, name), transparent: true, depthWrite: false }),
      );
      label.rotation.x = -Math.PI / 2;
      label.position.set(cx - w / 2 + 1.5, 0, cz - d / 2 + 0.85);
      scene.add(label);

      return { slug: z.slug, mesh, mat, label, base: HEIGHT[z.slug] ?? 1, cx, cz, w, d, delay: 0.25 + i * 0.12, lift: 0 };
    });

    // Entry post: the one thing every site has in common.
    const entry = new THREE.Mesh(unit, new THREE.MeshStandardMaterial({ color: HIVIS, roughness: 0.6 }));
    entry.scale.set(1.6, 0.001, 0.4);
    entry.position.set((430 - CX) * S, 0, (412 - CY) * S);
    entry.castShadow = true;
    entry.add(new THREE.LineSegments(edgeGeo, edgeMat));
    scene.add(entry);

    // Staff on patrol: small hi-vis posts walking ellipses across each roof.
    const staffGeo = new THREE.CapsuleGeometry(0.07, 0.16, 3, 8);
    const staff = new THREE.InstancedMesh(staffGeo, new THREE.MeshStandardMaterial({ color: HIVIS, roughness: 0.5 }), rooms.length * STAFF_PER_ROOM);
    staff.castShadow = true;
    scene.add(staff);
    const dummy = new THREE.Object3D();

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hover: string | null = null;
    let down: { x: number; y: number } | null = null;

    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(rooms.map((r) => r.mesh), false)[0];
      return (hit?.object.userData.slug as string | undefined) ?? null;
    };
    const el = renderer.domElement;
    const onMove = (e: PointerEvent) => {
      const s = pick(e);
      if (s !== hover) { hover = s; cbs.current.onActive(s); }
      el.style.cursor = s ? "pointer" : "grab";
    };
    const onLeave = () => { hover = null; cbs.current.onActive(null); };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return; // that was a drag
      const s = pick(e);
      if (s) cbs.current.navigate(`/services/${s}`);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      el.style.width = "100%"; el.style.height = "100%";
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = 28 * Math.max(1, 0.95 / aspect); // narrow screens: open the lens so the model still fits
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    // Render loop, paused while off-screen or in a background tab.
    let visible = true, raf = 0;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.01 });
    io.observe(host);
    const clock = new THREE.Clock();
    const INTRO = 2.2;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const k = reduce ? 1 : Math.min(t / INTRO, 1);

      if (!reduce && t < INTRO) {
        camera.position.lerpVectors(start, home, ease(t / INTRO));
        camera.lookAt(controls.target);
      } else if (!controls.enabled) {
        controls.enabled = true;
      }

      const act = activeRef.current;
      rooms.forEach((r) => {
        const rise = reduce ? 1 : ease((t - r.delay) / 1.1);
        r.lift += (((r.slug === act ? 0.4 : 0) - r.lift)) * Math.min(dt * 12, 1);
        const h = Math.max(0.001, (r.base + r.lift) * rise);
        r.mesh.scale.y = h;
        r.mat.color.copy(colA).lerp(colB, r.lift / 0.4);
        r.label.position.y = h + 0.012;
        (r.label.material as THREE.MeshBasicMaterial).opacity = rise;
      });
      entry.scale.y = Math.max(0.001, 0.22 * ease((t - 1.5) / 0.6) || 0.001);

      const show = ease((t - 1.3) / 0.8);
      let n = 0;
      rooms.forEach((r, ri) => {
        for (let j = 0; j < STAFF_PER_ROOM; j++, n++) {
          const a = t * (0.35 + 0.08 * j) + ri * 1.7 + j * 2.1;
          dummy.position.set(r.cx + Math.cos(a) * r.w * 0.34, (r.base + r.lift) + 0.16, r.cz + Math.sin(a * 1.3) * r.d * 0.28 + r.d * 0.1);
          dummy.scale.setScalar(show);
          dummy.updateMatrix();
          staff.setMatrixAt(n, dummy.matrix);
        }
      });
      staff.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); });
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) return <CoveragePlan active={active} onActive={onActive} />; // no WebGL: the flat plan

  return (
    <div>
      <div className="relative border-2 border-ink bg-ink">
        <div ref={mount} className="aspect-[4/4.6] w-full cursor-grab sm:aspect-[5/4.4] lg:aspect-[4/4.4]" role="img" aria-label="Interactive 3D model of one floor with six rooms, one for each Sentinel service. Drag to rotate. The service links are listed below the model." />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 border border-white/40 bg-ink/70 px-2 py-1 text-[12px] font-semibold text-white">Drag to turn the floor</span>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-[2px] border-2 border-ink bg-ink">
        {ZONES.map((z) => (
          <li key={z.slug} className="bg-white">
            <Link
              to={`/services/${z.slug}`}
              onMouseEnter={() => onActive(z.slug)} onMouseLeave={() => onActive(null)}
              onFocus={() => onActive(z.slug)} onBlur={() => onActive(null)}
              className={`flex min-h-[56px] flex-col items-start justify-center px-3 py-2 transition-colors ${active === z.slug ? "bg-hivis" : "hover:bg-concrete"}`}
            >
              <span className="display text-[1.25rem] leading-none">{z.code}</span>
              <span className="mt-1 text-[12px] font-semibold leading-tight text-steel">{SERVICES.find((s) => s.slug === z.slug)?.shortTitle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
