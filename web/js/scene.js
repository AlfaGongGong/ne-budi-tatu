/* Crtani alati: boje, materijali, obrubi i oblici (THREE r128, globalni). */
window.NBT = window.NBT || {};
(function (N) {
  const T = THREE;
  const grad = new T.DataTexture(new Uint8Array([105,105,105, 175,175,175, 225,225,225, 255,255,255]), 4, 1, T.RGBFormat);
  grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
  const kes = {};
  N.mat = (boja, opt) => {
    if (opt) return new T.MeshToonMaterial(Object.assign({ color: boja, gradientMap: grad }, opt));
    return kes[boja] || (kes[boja] = new T.MeshToonMaterial({ color: boja, gradientMap: grad }));
  };
  const obrubi = {};
  const obrubMat = d => obrubi[d] || (obrubi[d] = new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*' + d.toFixed(3) + ',1.0);}',
    fragmentShader: 'void main(){gl_FragColor=vec4(0.11,0.06,0.13,1.0);}'
  }));
  /* mesh + pozicija + tamni obrub + sjene */
  N.dio = (kam, geo, boja, x, y, z, o) => {
    o = o || {};
    const m = new T.Mesh(geo, boja.isMaterial ? boja : N.mat(boja));
    m.position.set(x || 0, y || 0, z || 0);
    if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
    if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
    m.castShadow = o.sjena !== false; m.receiveShadow = true;
    if (o.obrub !== 0) {
      const d = o.obrub || 0.055;
      const k = o.s ? d / Math.max(0.35, (o.s[0] + o.s[1] + o.s[2]) / 3) : d;
      m.add(new T.Mesh(geo, obrubMat(Math.round(k * 1000) / 1000)));
    }
    kam.add(m); return m;
  };
  /* kutija zaobljenih rubova (glatke normale, pa obrub nema rupa) */
  N.kutija = (w, h, d, r) => {
    r = Math.min(r === undefined ? 0.18 : r, w / 2, h / 2, d / 2);
    const s = 6, g = new T.BoxGeometry(w, h, d, s, s, s);
    const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3();
    const pol = [w / 2, h / 2, d / 2];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      ['x', 'y', 'z'].forEach((a, j) => {
        const u = pol[j] - r, k = Math.round((v[a] / pol[j] + 1) * s / 2);
        /* mreza: po tri reda za svaki zaobljeni rub */
        v[a] = [-pol[j], -u - r * 0.7, -u, 0, u, u + r * 0.7, pol[j]][k];
        c[a] = Math.max(-u, Math.min(u, v[a]));
      });
      const smj = v.clone().sub(c).normalize();
      v.copy(c).addScaledVector(smj, r);
      p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, smj.x, smj.y, smj.z);
    }
    return g;
  };
  N.kugla = r => new T.SphereGeometry(r, 28, 20);
  N.valjak = (a, b, h) => new T.CylinderGeometry(a, b, h, 28);
  N.tokar = tocke => new T.LatheGeometry(tocke.map(t => new T.Vector2(t[0], t[1])), 32);
  N.cijev = (tocke, r) => new T.TubeGeometry(new T.CatmullRomCurve3(tocke.map(t => new T.Vector3(t[0], t[1], t[2]))), 40, r, 10, false);
  /* crtana tekstura na platnu */
  N.platno = (w, h, crtaj, ponovi) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    crtaj(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.anisotropy = 8;
    if (ponovi) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(ponovi[0], ponovi[1]); }
    return t;
  };
  /* ponovljiv "slucaj" da soba uvijek izgleda isto */
  let sjeme = 7;
  N.slucaj = () => (sjeme = (sjeme * 16807) % 2147483647) / 2147483647;
})(window.NBT);
