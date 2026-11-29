import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/** Cinematic gold mist + filament ribbons driven by scroll velocity. */
export default function ScrollAtmosphere({ className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const w = mount.clientWidth || window.innerWidth;
    const h = mount.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x171412, 0.045);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: '100%',
      height: '100%',
      display: 'block',
    });

    // Soft dust
    const dustCount = 220;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSpeed = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      dustSpeed[i] = 0.2 + Math.random() * 0.55;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: new THREE.Color('#d4b483'),
      size: 0.038,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Soft larger orbs
    const orbCount = 28;
    const orbPos = new Float32Array(orbCount * 3);
    for (let i = 0; i < orbCount; i++) {
      orbPos[i * 3] = (Math.random() - 0.5) * 10;
      orbPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      orbPos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    const orbGeo = new THREE.BufferGeometry();
    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPos, 3));
    const orbMat = new THREE.PointsMaterial({
      color: new THREE.Color('#a68456'),
      size: 0.22,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const orbs = new THREE.Points(orbGeo, orbMat);
    scene.add(orbs);

    // Filament ribbons (curved gold lines)
    const ribbons = [];
    for (let r = 0; r < 5; r++) {
      const pts = [];
      const offset = (r - 2) * 1.1;
      for (let i = 0; i < 40; i++) {
        const t = i / 39;
        pts.push(
          new THREE.Vector3(
            (t - 0.5) * 11,
            Math.sin(t * Math.PI * 2 + r) * 1.4 + offset * 0.35,
            Math.cos(t * Math.PI + r * 0.4) * 1.2 - 1
          )
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.TubeGeometry(curve, 64, 0.012, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#c9a66b'),
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(tube, mat);
      mesh.userData.phase = r * 0.7;
      scene.add(mesh);
      ribbons.push({ mesh, mat, tube });
    }

    let scrollY = window.scrollY;
    let targetScroll = scrollY;
    let lastScroll = scrollY;
    let velocity = 0;
    let raf = 0;
    let t = 0;

    const onScroll = () => {
      targetScroll = window.scrollY;
    };
    const onResize = () => {
      const nw = mount.clientWidth || window.innerWidth;
      const nh = mount.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const tick = () => {
      t += 0.005;
      scrollY += (targetScroll - scrollY) * 0.08;
      velocity += ((targetScroll - lastScroll) - velocity) * 0.08;
      lastScroll = targetScroll;
      const scrollNorm = scrollY * 0.001;
      const energy = Math.min(1.8, Math.abs(velocity) * 0.04);

      const dPos = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const ix = i * 3;
        dPos[ix + 1] += Math.sin(t * dustSpeed[i] + i) * (0.003 + energy * 0.01);
        dPos[ix] += Math.cos(t * 0.35 + i * 0.05) * 0.0015;
        if (dPos[ix + 1] > 4.5) dPos[ix + 1] = -4.5;
        if (dPos[ix + 1] < -4.5) dPos[ix + 1] = 4.5;
      }
      dustGeo.attributes.position.needsUpdate = true;

      dust.rotation.y = scrollNorm * 0.45 + t * 0.04;
      orbs.rotation.y = -scrollNorm * 0.25 + t * 0.02;
      orbs.rotation.x = Math.sin(scrollNorm) * 0.1;
      camera.position.y = scrollNorm * -0.7;
      camera.position.x = Math.sin(scrollNorm * 0.8) * 0.25;
      dustMat.opacity = 0.28 + Math.min(0.4, 0.2 + energy * 0.25);
      orbMat.opacity = 0.12 + energy * 0.08;

      ribbons.forEach(({ mesh, mat }, i) => {
        mesh.rotation.z = Math.sin(t * 0.3 + mesh.userData.phase) * 0.08;
        mesh.position.y = Math.sin(t * 0.2 + i) * 0.15 + scrollNorm * -0.3;
        mat.opacity = 0.12 + energy * 0.15 + Math.sin(t + i) * 0.05;
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      dustGeo.dispose();
      dustMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      ribbons.forEach(({ tube, mat }) => {
        tube.dispose();
        mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[1] overflow-hidden ${className}`}
    />
  );
}
