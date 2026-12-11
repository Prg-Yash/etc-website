const FRAME_RATE = 24;

// The MP4 stores the image and its grayscale matte side by side. A single
// decoder keeps the two in sync during forward and backward seeks.
const vertexSource = [
  'attribute vec2 position;',
  'varying vec2 uv;',
  'void main() {',
  '  uv = position * 0.5 + 0.5;',
  '  gl_Position = vec4(position, 0.0, 1.0);',
  '}',
].join('\n');

const fragmentSource = [
  'precision highp float;',
  'uniform sampler2D frame;',
  'uniform float halfTexel;',
  'varying vec2 uv;',
  'void main() {',
  '  vec2 samplePoint = vec2(mix(halfTexel, 0.5 - halfTexel, uv.x), uv.y);',
  '  vec3 color = texture2D(frame, samplePoint).rgb;',
  '  float mask = texture2D(frame, samplePoint + vec2(0.5, 0.0)).r;',
  '  gl_FragColor = vec4(color, clamp((mask - 0.012) / 0.976, 0.0, 1.0));',
  '}',
].join('\n');

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return null;

  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  const quad = gl.createBuffer();
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteProgram(program);
    gl.deleteBuffer(quad);
    gl.deleteTexture(texture);
  };
  if (!vertex || !fragment || !program || !quad || !texture) {
    dispose();
    return null;
  }

  gl.shaderSource(vertex, vertexSource);
  gl.shaderSource(fragment, fragmentSource);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const halfTexel = gl.getUniformLocation(program, 'halfTexel');

  return {
    draw(video: HTMLVideoElement) {
      gl.uniform1f(halfTexel, 0.5 / video.videoWidth);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose,
  };
}

export function initNoodleVideoStage(stage: HTMLElement) {
  const video = stage.querySelector('video');
  const canvas = stage.querySelector('canvas');
  const source = video?.dataset.src;
  if (!video || !canvas || !source) return null;

  const renderer = createRenderer(canvas);
  if (!renderer) return null;

  let requestedFrame = 0;
  let displayedFrame = -1;
  let maxFrame = 0;
  let loading = false;
  let usable = true;
  stage.dataset.playback = 'waiting';

  const resizeCanvas = () => {
    const videoWidth = video.videoWidth / 2;
    if (!videoWidth) return;
    const width = Math.round(Math.min(videoWidth, stage.clientWidth * Math.min(devicePixelRatio, 2.5)));
    if (width < 1) return;
    canvas.width = width;
    canvas.height = Math.round(width * video.videoHeight / videoWidth);
  };

  const fallback = () => {
    usable = false;
    delete stage.dataset.playback;
  };

  const draw = () => {
    if (!usable || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || video.seeking || !video.videoWidth) return;
    try {
      renderer.draw(video);
      displayedFrame = Math.floor(video.currentTime * FRAME_RATE + 0.001);
      stage.dataset.playback = 'ready';
    } catch {
      fallback();
    }
  };

  const seek = () => {
    if (!usable || video.readyState < HTMLMediaElement.HAVE_METADATA || video.seeking) return;
    const target = Math.min(requestedFrame, maxFrame);
    if (target === displayedFrame) return;
    const current = Math.floor(video.currentTime * FRAME_RATE + 0.001);
    if (target === current) {
      draw();
    } else {
      video.currentTime = (target + 0.25) / FRAME_RATE;
    }
  };

  const load = () => {
    if (loading || !usable) return;
    loading = true;
    video.preload = 'auto';
    const mobileSource = matchMedia('(max-width: 720px)').matches && video.dataset.mobileSrc;
    video.src = mobileSource || source;
  };

  const near = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      load();
      near.disconnect();
    }
  }, { rootMargin: '1100px 0px' });
  near.observe(stage);

  const resized = new ResizeObserver(() => {
    resizeCanvas();
    draw();
  });
  resized.observe(stage);

  const onMetadata = () => {
    maxFrame = Math.max(0, Math.round(video.duration * FRAME_RATE) - 1);
    resizeCanvas();
    seek();
  };
  const onFrame = () => {
    draw();
    // Coalesce scroll updates while the decoder is seeking.
    seek();
  };

  video.addEventListener('loadedmetadata', onMetadata);
  video.addEventListener('loadeddata', onFrame);
  video.addEventListener('seeked', onFrame);
  video.addEventListener('error', fallback);
  canvas.addEventListener('webglcontextlost', fallback);

  return {
    requestTime(time: number) {
      requestedFrame = Math.max(0, Math.round(time * FRAME_RATE));
      if (requestedFrame > 0) load();
      seek();
    },
    dispose() {
      usable = false;
      near.disconnect();
      resized.disconnect();
      video.removeEventListener('loadedmetadata', onMetadata);
      video.removeEventListener('loadeddata', onFrame);
      video.removeEventListener('seeked', onFrame);
      video.removeEventListener('error', fallback);
      canvas.removeEventListener('webglcontextlost', fallback);
      video.removeAttribute('src');
      video.load();
      renderer.dispose();
      delete stage.dataset.playback;
    },
  };
}
