import * as THREE from 'three';

/**
 * Self-contained stylised replacement for the original encoded cheetah mesh.
 * It uses no remote model files, so the 3D experience still runs offline when
 * mesh.bin.gz is absent. The original animated mesh remains preferred whenever
 * the complete asset set is present.
 */
export function createFallbackCheetah(scene) {
  const root = new THREE.Group();
  root.name = 'Cheetah_Fallback_Procedural';
  root.scale.setScalar(0.72);
  scene.add(root);

  const black = new THREE.MeshBasicMaterial({ color: '#030303', side: THREE.DoubleSide, toneMapped: false });
  const whiteLines = new THREE.LineBasicMaterial({ color: '#f7f7f7', transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false });
  const accent = new THREE.MeshBasicMaterial({ color: '#f7f7f7', toneMapped: false });
  const legs = [];
  const tempY = new THREE.Vector3(0, 1, 0);

  function addWireEllipsoid(parent, name, position, radii, latitudeCount = 9, longitudeCount = 12) {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(...position);
    parent.add(group);

    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), black);
    body.scale.set(...radii);
    body.renderOrder = 1;
    group.add(body);

    const [rx, ry, rz] = radii;
    const lineScale = 1.004;
    const addCurve = (name, coords) => {
      const points = coords.map(([x, y, z]) => new THREE.Vector3(x * lineScale, y * lineScale, z * lineScale));
      const curveGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(curveGeometry, whiteLines);
      line.name = `${name}_wire`;
      line.renderOrder = 3;
      group.add(line);
    };

    for (let lat = 1; lat < latitudeCount; lat += 1) {
      const phi = Math.PI * lat / latitudeCount;
      const coords = [];
      for (let i = 0; i <= 80; i += 1) {
        const theta = i / 80 * Math.PI * 2;
        coords.push([rx * Math.sin(phi) * Math.cos(theta), ry * Math.sin(phi) * Math.sin(theta), rz * Math.cos(phi)]);
      }
      addCurve(`${name}_latitude_${lat}`, coords);
    }
    for (let lon = 0; lon < longitudeCount; lon += 1) {
      const theta = Math.PI * 2 * lon / longitudeCount;
      const coords = [];
      for (let i = 0; i <= 80; i += 1) {
        const phi = i / 80 * Math.PI;
        coords.push([rx * Math.sin(phi) * Math.cos(theta), ry * Math.sin(phi) * Math.sin(theta), rz * Math.cos(phi)]);
      }
      addCurve(`${name}_longitude_${lon}`, coords);
    }
    return group;
  }

  function addWireSegment(parent, name, start, end, radius) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const delta = new THREE.Vector3().subVectors(b, a);
    const length = delta.length();
    const group = new THREE.Group();
    group.name = name;
    group.position.copy(a).add(b).multiplyScalar(0.5);
    group.quaternion.setFromUnitVectors(tempY, delta.normalize());
    parent.add(group);

    const geometry = new THREE.CylinderGeometry(radius * 0.72, radius, length, 16, 5, false);
    const mesh = new THREE.Mesh(geometry, black);
    mesh.renderOrder = 1;
    group.add(mesh);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), whiteLines);
    wire.scale.setScalar(1.006);
    wire.renderOrder = 3;
    group.add(wire);
    return group;
  }

  // Torso, haunches, shoulder mass, neck, head and muzzle.
  addWireEllipsoid(root, 'Cheetah_Torso', [0, 0.02, -0.03], [0.205, 0.16, 0.48], 10, 16);
  addWireEllipsoid(root, 'Cheetah_Haunches', [0, 0.005, -0.34], [0.19, 0.17, 0.24], 8, 12);
  addWireEllipsoid(root, 'Cheetah_Chest', [0, 0.025, 0.30], [0.215, 0.18, 0.24], 8, 12);
  addWireSegment(root, 'Cheetah_Neck', [0, 0.08, 0.39], [0, 0.17, 0.59], 0.105);
  addWireEllipsoid(root, 'Cheetah_Head', [0, 0.18, 0.66], [0.13, 0.115, 0.16], 8, 12);
  addWireEllipsoid(root, 'Cheetah_Muzzle', [0, 0.115, 0.785], [0.095, 0.067, 0.12], 7, 10);
  for (const side of [-1, 1]) {
    addWireEllipsoid(root, `Cheetah_Ear_${side}`, [side * 0.09, 0.268, 0.61], [0.048, 0.055, 0.045], 5, 8);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), accent);
    eye.name = `Cheetah_Eye_${side}`;
    eye.position.set(side * 0.112, 0.205, 0.728);
    root.add(eye);
  }

  // Tail curve with a ringed black-and-white wire appearance.
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.055, -0.46),
    new THREE.Vector3(0, 0.09, -0.64),
    new THREE.Vector3(0.015, 0.17, -0.80),
    new THREE.Vector3(0.04, 0.24, -0.94),
    new THREE.Vector3(0.04, 0.21, -1.08),
  ]);
  const tailGeometry = new THREE.TubeGeometry(tailCurve, 36, 0.045, 10, false);
  const tail = new THREE.Mesh(tailGeometry, black);
  tail.name = 'Cheetah_Tail';
  root.add(tail);
  const tailWire = new THREE.LineSegments(new THREE.WireframeGeometry(tailGeometry), whiteLines);
  tailWire.name = 'Cheetah_Tail_Wire';
  tailWire.scale.setScalar(1.008);
  tailWire.renderOrder = 3;
  root.add(tailWire);

  // Four articulated legs. The model silhouette remains readable without the original file.
  function createLeg(side, front) {
    const anchorZ = front ? 0.28 : -0.34;
    const anchorX = side * (front ? 0.145 : 0.135);
    const upperLength = front ? 0.235 : 0.255;
    const lowerLength = front ? 0.22 : 0.205;
    const width = front ? 0.055 : 0.068;
    const hip = new THREE.Group();
    hip.name = `Cheetah_${front ? 'Front' : 'Rear'}Leg_${side}`;
    hip.position.set(anchorX, -0.055, anchorZ);
    root.add(hip);
    addWireSegment(hip, 'upper', [0, 0, 0], [side * -0.012, -upperLength, front ? 0.015 : -0.055], width);
    addWireEllipsoid(hip, 'joint', [side * -0.012, -upperLength, front ? 0.015 : -0.055], [width * 0.9, width * 0.95, width * 0.9], 5, 8);

    const knee = new THREE.Group();
    knee.name = 'Cheetah_Knee';
    knee.position.set(side * -0.012, -upperLength, front ? 0.015 : -0.055);
    hip.add(knee);
    addWireSegment(knee, 'lower', [0, 0, 0], [side * 0.005, -lowerLength, front ? 0.07 : 0.11], width * 0.67);
    addWireEllipsoid(knee, 'ankle', [side * 0.005, -lowerLength, front ? 0.07 : 0.11], [width * 0.62, width * 0.6, width * 0.65], 5, 8);
    addWireEllipsoid(knee, 'paw', [side * 0.005, -lowerLength - 0.025, front ? 0.125 : 0.165], [0.06, 0.035, 0.095], 5, 8);
    legs.push({ hip, knee, front, side });
  }
  createLeg(-1, true);
  createLeg(1, true);
  createLeg(-1, false);
  createLeg(1, false);

  // A few small rosette marks on the shoulder make the anatomy read more like a cheetah.
  for (let i = 0; i < 11; i += 1) {
    const angle = i * Math.PI * 2 / 11;
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), accent);
    spot.name = `Cheetah_Rosette_${i}`;
    spot.position.set(Math.cos(angle) * 0.175, 0.045 + Math.sin(angle) * 0.12, 0.28 + Math.sin(angle * 1.7) * 0.13);
    root.add(spot);
  }

  const progressState = { rootZ: 0 };
  return {
    root,
    get rootZ() { return progressState.rootZ; },
    update(progress) {
      const t = THREE.MathUtils.clamp(progress, 0, 1);
      progressState.rootZ = t * 4.3333;
      root.position.set(0, -0.02, progressState.rootZ + 0.41955);
      const time = performance.now() * 0.001;
      const cycle = time * 5.2 + t * 7;
      legs.forEach(({ hip, knee, front, side }, index) => {
        const phase = cycle + (front ? 0 : Math.PI) + (side > 0 ? Math.PI : 0) + index * 0.12;
        hip.rotation.x = Math.sin(phase) * (front ? 0.54 : 0.64);
        knee.rotation.x = 0.28 + Math.max(0, Math.sin(phase + 1.1)) * 0.58;
      });
      tail.rotation.x = Math.sin(time * 2.1) * 0.12;
      tail.rotation.y = Math.sin(time * 1.4) * 0.05;
      return THREE.MathUtils.smoothstep(t, 0, 0.12);
    },
  };
}

export default createFallbackCheetah;
