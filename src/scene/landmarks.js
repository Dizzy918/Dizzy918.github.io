import * as THREE from 'three';
import { glowTexture } from './textures.js';

// One 3D "landmark" per remaining section, placed at the depth the camera
// reaches when that section is on screen: about crystal, project asteroids,
// experience ring, contact sun.
export function createLandmarks() {
  const group = new THREE.Group();
  const spin = [];

  // About — floating violet crystal
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.6, 0),
    new THREE.MeshStandardMaterial({
      color: 0x18234f,
      flatShading: true,
      metalness: 0.7,
      roughness: 0.25,
      emissive: 0x27104a,
      emissiveIntensity: 0.9,
    })
  );
  crystal.position.set(-9, 2.5, -72);
  const crystalShell = new THREE.Mesh(
    new THREE.OctahedronGeometry(3.2, 0),
    new THREE.MeshBasicMaterial({ color: 0xb18cff, wireframe: true, transparent: true, opacity: 0.3 })
  );
  crystalShell.position.copy(crystal.position);
  group.add(crystal, crystalShell);
  spin.push({ obj: crystal, ry: 0.3, bobAmp: 0.6, bobSpd: 0.7, baseY: crystal.position.y });
  spin.push({ obj: crystalShell, ry: -0.15, bobAmp: 0.6, bobSpd: 0.7, baseY: crystalShell.position.y });

  // Projects — scattered asteroid field
  for (let i = 0; i < 8; i++) {
    const size = 0.8 + Math.random() * 1.5;
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(size, 0),
      new THREE.MeshStandardMaterial({
        color: 0x2a3355,
        flatShading: true,
        metalness: 0.4,
        roughness: 0.7,
      })
    );
    rock.position.set(
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 14,
      -105 - Math.random() * 30
    );
    rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    group.add(rock);
    spin.push({
      obj: rock,
      ry: (Math.random() - 0.5) * 0.4,
      bobAmp: 0.3 + Math.random() * 0.4,
      bobSpd: 0.3 + Math.random() * 0.5,
      baseY: rock.position.y,
    });
  }

  // Experience — wireframe portal ring
  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(6, 0.18, 8, 72),
    new THREE.MeshBasicMaterial({
      color: 0x6ee7ff,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    })
  );
  portal.position.set(10, 1, -228);
  portal.rotation.y = -0.5;
  group.add(portal);
  spin.push({ obj: portal, rz: 0.12, baseY: portal.position.y, bobAmp: 0, bobSpd: 0 });

  // Contact — the sun you fly toward
  const sun = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,214,160,0.95)'),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  sun.position.set(0, 24, -312);
  sun.scale.setScalar(70);
  group.add(sun);
  const sunCore = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture('rgba(255,255,255,1)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
  );
  sunCore.position.copy(sun.position);
  sunCore.scale.setScalar(14);
  group.add(sunCore);

  return {
    group,
    // Sun brightness ramps up only as the camera approaches the final section,
    // so it doesn't wash out the skills/experience views (it ignores fog).
    tick(dt, t, camZ = 0, reduced = false) {
      if (!reduced) {
        for (const s of spin) {
          if (s.ry) s.obj.rotation.y += dt * s.ry;
          if (s.rz) s.obj.rotation.z += dt * s.rz;
          if (s.bobAmp) s.obj.position.y = s.baseY + Math.sin(t * s.bobSpd) * s.bobAmp;
        }
      }
      const approach = THREE.MathUtils.clamp((-camZ - 150) / 80, 0, 1);
      sun.material.opacity = (0.12 + 0.88 * approach) * (0.9 + 0.1 * Math.sin(t * 0.8));
      sunCore.material.opacity = approach;
    },
  };
}
