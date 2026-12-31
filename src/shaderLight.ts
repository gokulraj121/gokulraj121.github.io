export type LightMode = 'ring' | 'greeting';

export function initShaderLight(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) {
    return {
      setTheme: (_theme: 'light' | 'dark') => {},
      setMode: (_mode: LightMode) => {},
      setScroll: (_progress: number) => {},
    };
  }

  const vertexSrc = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragmentSrc = `
    precision highp float;
    varying vec2 v_uv;
    uniform float u_time;
    uniform vec2 u_resolution;
    uniform vec2 u_mouse;
    uniform float u_dark;
    uniform float u_scroll;
    uniform float u_morph;
    uniform sampler2D u_texGreeting;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p *= 2.02;
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);

      // Scroll-driven zoom-out portal choreography opening into the next page
      float zoomOut = smoothstep(0.0, 0.88, u_scroll);
      float endFade = 1.0 - smoothstep(0.72, 1.0, u_scroll);

      vec2 center = vec2(0.5, 0.5) + (u_mouse - 0.5) * 0.05 * (1.0 - zoomOut);
      vec2 dp = (v_uv - center) * aspect;

      float dist = length(dp);
      float angle = atan(dp.y, dp.x);
      float flow = fbm(dp * 2.6 + vec2(u_time * 0.18, -u_time * 0.14));

      // Morph progress: 0.0 = hollow ring only, 1.0 = crisp shader text only
      float m = smoothstep(0.0, 1.0, clamp(u_morph, 0.0, 1.0)) * (1.0 - smoothstep(0.0, 0.35, u_scroll));
      float ringWeight = 1.0 - smoothstep(0.0, 0.55, m);
      float textWeight = smoothstep(0.35, 1.0, m);

      // 1. Hollow Circle Ring expanding outward like a luminous portal on scroll
      // Avoid pow(0.0, ...) which is undefined (NaN) in GLSL ES 1.0 on some GPUs
      float zoomEase = zoomOut * zoomOut;
      float ringRadius = mix(0.24, 1.75, zoomEase) + (flow - 0.5) * mix(0.065, 0.12, zoomOut);
      float ringDist = abs(dist - ringRadius);
      float borderLight = exp(-ringDist * mix(14.0, 7.5, zoomOut)) * (0.68 + 0.45 * flow);
      float hollowMask = smoothstep(ringRadius * 0.25, ringRadius * 0.8, dist);
      float outerFade = 1.0 - smoothstep(ringRadius + 0.02, ringRadius + 0.38, dist);
      float ringIntensity = borderLight * hollowMask * ringWeight * outerFade * endFade;

      // 2. Luminous Light-Shader Text ("Hey there, / it's vgr.")
      float riseOffset = (1.0 - textWeight) * 0.04;
      vec2 texUv = vec2(dp.x / 0.96 + 0.5, 0.5 - (dp.y + riseOffset) / 0.42);
      float inBox = step(0.0, texUv.x) * step(texUv.x, 1.0) * step(0.0, texUv.y) * step(texUv.y, 1.0);
      vec2 clampedUv = clamp(texUv, 0.0, 1.0);

      // Sample crisp letter core (red) and soft colored halo (alpha)
      vec4 txtSample = texture2D(u_texGreeting, clampedUv);
      float textHalo = txtSample.a * inBox * textWeight;
      float textCore = txtSample.r * inBox * textWeight;

      // Flowing shader light color across both ring & text
      float colorShift = fbm(vec2(cos(angle) * 1.5 + u_time * 0.15, sin(angle) * 1.5 - u_time * 0.12));
      vec3 coral  = vec3(0.98, 0.28, 0.14);
      vec3 indigo = vec3(0.34, 0.32, 0.92);
      vec3 cyan   = vec3(0.08, 0.65, 0.92);
      vec3 lightCol = mix(coral, mix(indigo, cyan, colorShift), smoothstep(0.15, 0.85, flow));

      // Keep letter core vivid & saturated on white (no white washout), bright luminous glow on dark
      vec3 darkTextCol = mix(lightCol, vec3(1.0, 0.96, 0.92), textCore * 0.45);
      vec3 textCol = mix(lightCol * (0.95 + 0.15 * textCore), darkTextCol, u_dark);

      float ringAlpha = clamp(ringIntensity, 0.0, 1.0) * mix(0.56, 0.72, u_dark);
      float txtAlpha = clamp(textHalo * 0.65 + textCore * 0.95, 0.0, 1.0) * endFade;

      vec3 finalCol = mix(lightCol, textCol, smoothstep(0.0, 0.4, textWeight));
      float alpha = max(ringAlpha * endFade, txtAlpha);

      gl_FragColor = vec4(finalCol * alpha, alpha);
    }
  `;

  const compile = (type: number, src: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    }
    return shader;
  };

  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSrc));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSrc));
  gl.linkProgram(program);
  gl.useProgram(program);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  // High-resolution 2048x896 multi-bloom light texture ("Hey there, / it's vgr.")
  const off = document.createElement('canvas');
  off.width = 2048;
  off.height = 896;
  const ctx = off.getContext('2d')!;
  ctx.clearRect(0, 0, off.width, off.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 220px Syne, Inter, sans-serif';

  // Soft focused glow halo (alpha) + crisp letterform core (red = 1.0)
  ctx.shadowColor = 'rgba(0, 210, 255, 0.6)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(0, 210, 255, 0.35)';
  ctx.fillText('Hey there,', off.width / 2, off.height / 2 - 120);
  ctx.fillText("it's vgr.", off.width / 2, off.height / 2 + 125);

  ctx.shadowBlur = 3;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Hey there,', off.width / 2, off.height / 2 - 120);
  ctx.fillText("it's vgr.", off.width / 2, off.height / 2 + 125);

  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);

  const uTime = gl.getUniformLocation(program, 'u_time');
  const uRes = gl.getUniformLocation(program, 'u_resolution');
  const uMouse = gl.getUniformLocation(program, 'u_mouse');
  const uDark = gl.getUniformLocation(program, 'u_dark');
  const uScroll = gl.getUniformLocation(program, 'u_scroll');
  const uMorph = gl.getUniformLocation(program, 'u_morph');
  gl.uniform1i(gl.getUniformLocation(program, 'u_texGreeting'), 0);

  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetX = 0.5;
  let targetY = 0.5;
  let scrollProg = 0.0;
  let targetScroll = 0.0;
  let morphVal = 0.0;
  let targetMorph = 0.0;
  let isDark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1 : 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    targetX = e.clientX / Math.max(window.innerWidth, 1);
    targetY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  });

  const start = performance.now();
  let rafId = 0;
  const scheduleRender = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(render);
    }
  };

  const render = (now: number) => {
    rafId = 0;
    mouseX += (targetX - mouseX) * 0.06;
    mouseY += (targetY - mouseY) * 0.06;
    scrollProg += (targetScroll - scrollProg) * 0.14;
    morphVal += (targetMorph - morphVal) * (reducedMotion ? 1.0 : 0.045);

    if (scrollProg >= 0.99 && targetScroll >= 0.99) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }

    const elapsed = reducedMotion ? 1.5 : (now - start) * 0.001;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uDark, isDark);
    gl.uniform1f(uScroll, scrollProg);
    gl.uniform1f(uMorph, morphVal);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!reducedMotion) {
      scheduleRender();
    }
  };

  scheduleRender();

  return {
    setTheme: (theme: 'light' | 'dark') => {
      isDark = theme === 'dark' ? 1 : 0;
      if (reducedMotion || scrollProg < 0.99) scheduleRender();
    },
    setMode: (mode: LightMode) => {
      targetMorph = mode === 'greeting' ? 1.0 : 0.0;
      if (reducedMotion) {
        morphVal = targetMorph;
      }
      scheduleRender();
    },
    setScroll: (progress: number) => {
      targetScroll = Math.max(0, Math.min(1, progress));
      if (reducedMotion) {
        scrollProg = targetScroll;
      }
      if (targetScroll < 0.99 || scrollProg < 0.99) {
        scheduleRender();
      }
    },
  };
}
