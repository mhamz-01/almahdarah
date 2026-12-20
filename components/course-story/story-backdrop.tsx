"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERT = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uNight;
  uniform sampler2D uLight;
  uniform sampler2D uNightSoft;
  uniform sampler2D uLightSoft;
  uniform vec2 uRes;
  uniform float uMix, uBlur, uZoom, uTime, uAspect;

  vec3 scene(vec2 uv) {
    return mix(texture2D(uNight, uv).rgb, texture2D(uLight, uv).rgb, uMix);
  }

  void main() {
    vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    // cover the screen, keeping the floor in view; phones see the middle of the scene
    // (an upright picture is not blown up to fill a wide screen: its blurred edges carry on to the sides)
    bool upright = uAspect < 1.0;
    float cover = max(uRes.y, uRes.x / uAspect);
    float h = (upright ? min(cover, uRes.y * 1.25) : cover) * uZoom;
    float w = h * uAspect;
    float u = (px.x - uRes.x * 0.5) / w + 0.5;
    // on a wide screen an upright picture sits a little low, so its figure stays under the words
    float drop = upright && uRes.x > uRes.y ? h * 0.08 : 0.0;
    float v = (px.y - (uRes.y - h) - drop) / h;
    vec2 uv = vec2(u, 1.0 - v);

    vec3 soft = mix(texture2D(uNightSoft, uv).rgb, texture2D(uLightSoft, uv).rgb, uMix);
    vec3 col = mix(scene(uv), soft, smoothstep(0.0, 1.0, uBlur));

    if (upright && w < uRes.x - 1.0) {
      // the sides reflect only the outermost strip, so the figure is never repeated there
      float edge = u < 0.0 ? -u * 0.4 : u > 1.0 ? 1.0 - (u - 1.0) * 0.4 : u;
      vec2 at = vec2(edge, uv.y);
      vec3 side = mix(texture2D(uNightSoft, at).rgb, texture2D(uLightSoft, at).rgb, uMix);
      col = mix(col, side * (1.0 - 0.2 * uBlur), smoothstep(0.38, 0.5, abs(u - 0.5)));
    }

    // slow shafts of light from the window once the scene turns golden
    float beam = sin((u * 9.0 + v * 6.0) + uTime * 0.25) * sin((u * 17.0 + v * 11.0) - uTime * 0.17);
    float window = smoothstep(1.1, 0.0, distance(vec2(u, v), vec2(0.6, 0.3)));
    col += vec3(1.0, 0.76, 0.36) * max(beam, 0.0) * window * 0.16 * uMix * (1.0 - uBlur) * (upright ? 0.0 : 1.0);

    col *= mix(0.55, 1.0, smoothstep(0.4, 0.78, v)); // calmer behind the words
    col *= 1.0 - uBlur * 0.3;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */ `
  uniform float uTime, uScroll, uPixel;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec2 p = position.xy;
    p.x += sin(uTime * 0.2 + aSeed * 40.0) * 0.04;
    p.y = mod(p.y + uTime * (0.012 + aSeed * 0.02) + uScroll * (0.2 + aSeed * 0.5) + 1.0, 2.0) - 1.0;
    gl_Position = vec4(p, 0.0, 1.0);
    gl_PointSize = (1.5 + aSeed * 3.5) * uPixel;
    vAlpha = 0.25 + 0.6 * abs(sin(uTime * (0.3 + aSeed) + aSeed * 20.0));
  }
`;

const DUST_FRAG = /* glsl */ `
  precision highp float;
  uniform float uMix;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha * mix(0.3, 0.8, uMix);
    gl_FragColor = vec4(vec3(0.95, 0.82, 0.52), a);
  }
`;

const SOFTEN_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec3 col = texture2D(uMap, vUv).rgb * 0.227;
    for (int i = 1; i <= 4; i++) {
      float weight = i == 1 ? 0.1945 : i == 2 ? 0.1216 : i == 3 ? 0.054 : 0.0162;
      col += (texture2D(uMap, vUv + uStep * float(i)).rgb + texture2D(uMap, vUv - uStep * float(i)).rgb) * weight;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** A blurred copy of a picture, made once: a horizontal then a vertical Gaussian pass at low resolution. */
function soften(renderer: THREE.WebGLRenderer, source: THREE.Texture) {
  const { width, height } = source.image as HTMLImageElement;
  const [w, h] = width < height ? [400, 500] : [640, 400];
  const [first, second] = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }));
  const material = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: source }, uStep: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: SOFTEN_FRAG,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  const camera = new THREE.Camera();
  const pass = (map: THREE.Texture, target: THREE.WebGLRenderTarget, x: number, y: number) => {
    material.uniforms.uMap.value = map;
    material.uniforms.uStep.value.set(x, y);
    renderer.setRenderTarget(target);
    renderer.render(mesh, camera);
  };
  pass(source, first, 1.6 / w, 0);
  pass(first.texture, second, 0, 1.6 / h);
  renderer.setRenderTarget(null);
  first.dispose();
  material.dispose();
  mesh.geometry.dispose();
  return second;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The page background: the carousel's mosque scene, held behind the story. It turns from night to
 * golden light as the reader reaches `#story-light`, and softens once the reader starts scrolling.
 */
export function StoryBackdrop({ night, light }: { night: string; light: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
    } catch {
      return; // the still image underneath stays
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.autoClear = false;

    const camera = new THREE.Camera();
    const scene = new THREE.Scene();

    const uniforms = {
      uNight: { value: null as THREE.Texture | null },
      uLight: { value: null as THREE.Texture | null },
      uNightSoft: { value: null as THREE.Texture | null },
      uLightSoft: { value: null as THREE.Texture | null },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 0 },
      uBlur: { value: 0 },
      uZoom: { value: 1 },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixel: { value: ratio },
      uAspect: { value: 1.6 },
    };

    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERT,
        fragmentShader: FRAG,
      }),
    );
    plane.frustumCulled = false;
    scene.add(plane);

    const count = window.innerWidth < 768 ? 90 : 220;
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        Array.from({ length: count * 3 }, (_, i) => (i % 3 === 2 ? 0 : Math.random() * 2 - 1)),
        3,
      ),
    );
    dustGeometry.setAttribute(
      "aSeed",
      new THREE.Float32BufferAttribute(Array.from({ length: count }, () => Math.random()), 1),
    );
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    dust.frustumCulled = false;
    dust.renderOrder = 1;
    scene.add(dust);

    let ready = false;
    let softened: THREE.WebGLRenderTarget[] = [];
    let disposed = false;
    const loader = new THREE.TextureLoader();
    Promise.all([loader.loadAsync(night), loader.loadAsync(light)])
      .then((textures) => {
        if (disposed) return textures.forEach((t) => t.dispose());
        for (const t of textures) {
          t.generateMipmaps = false;
          t.minFilter = THREE.LinearFilter;
        }
        [uniforms.uNight.value, uniforms.uLight.value] = textures;
        const picture = textures[0].image as HTMLImageElement;
        uniforms.uAspect.value = picture.width / picture.height;
        softened = textures.map((t) => soften(renderer, t));
        [uniforms.uNightSoft.value, uniforms.uLightSoft.value] = softened.map((s) => s.texture);
        ready = true;
        el.appendChild(renderer.domElement);
        renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      })
      .catch(() => {});

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      uniforms.uRes.value.set(el.clientWidth * ratio, el.clientHeight * ratio);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    /** 0 while the marker is below the screen, 1 once it has climbed to the upper third */
    const reached = (id: string) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      const vh = window.innerHeight;
      return top === undefined ? 0 : clamp((vh * 0.95 - top) / (vh * 0.65));
    };

    let frame = 0;
    const start = performance.now();
    const draw = () => {
      frame = requestAnimationFrame(draw);
      if (!ready) return;
      const mixTo = reached("story-light");
      // sharp for the opening screen, then softened so the words carry the page
      const blurTo = clamp(window.scrollY / (window.innerHeight * 0.6));
      const ease = still ? 1 : 0.08;
      uniforms.uMix.value += (mixTo - uniforms.uMix.value) * ease;
      uniforms.uBlur.value += (blurTo - uniforms.uBlur.value) * ease;
      const scrolled = window.scrollY / window.innerHeight;
      if (!still) {
        uniforms.uTime.value = (performance.now() - start) / 1000;
        uniforms.uScroll.value = scrolled * 0.25;
        uniforms.uZoom.value = 1 + Math.min(scrolled, 4) * 0.025;
      }
      renderer.clear();
      renderer.render(scene, camera);
    };
    draw();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      plane.geometry.dispose();
      (plane.material as THREE.Material).dispose();
      dustGeometry.dispose();
      (dust.material as THREE.Material).dispose();
      uniforms.uNight.value?.dispose();
      uniforms.uLight.value?.dispose();
      softened.forEach((s) => s.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [night, light]);

  return (
    <div
      ref={host}
      aria-hidden
      className="absolute inset-0 bg-cover bg-bottom"
      style={{ backgroundImage: `url(${night})` }}
    />
  );
}
