import { useEffect, useRef } from "react";

// Moves the plant picture like a plant: the stem bends from the soil, twigs
// follow with a delay and leaves tremble on their own. Without WebGL or with
// reduced motion the still picture underneath stays visible.
/** A hand or brush moving through the leaves, in drawing units. */
export const breeze = { x: 160, y: 150, dx: 0, dy: 0 };
const PAD = 12;
export const BOX = { x: 40, y: -20, w: 240, h: 280 };
const vertex =
  "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}";
const fragment = `precision highp float;
varying vec2 v;uniform sampler2D pic;uniform float t,kick,soft,droop,candle;uniform vec4 hand;
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define H(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453)
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
void main(){
  // Drawing units; the soil line is y 230 and the stem stands at x 160.
  vec2 p=vec2(${BOX.x - PAD}.+v.x*${BOX.w + 2 * PAD}.,${BOX.y - PAD}.+(1.-v.y)*${BOX.h + 2 * PAD}.);
  float h=clamp((230.-p.y)/210.,0.,1.),out_=smoothstep(3.,60.,abs(p.x-160.)+h*26.);
  float gust=.55+.45*sin(t*.23+sin(t*.11)*2.);
  float bend=(sin(t*.9)+.45*sin(t*1.7+1.3))*gust*2.6+kick*9.;
  vec2 q=p;
  q.x-=bend*h*h*soft;
  q.y-=abs(bend)*h*h*.12*soft+droop*(h*h*7.+out_*h*9.);
  q.x-=droop*h*h*5.;
  vec2 cell=p*.045;
  float a=n(cell+vec2(t*.35,0.))-.5,b=n(cell*1.3+vec2(9.,t*.4))-.5,c=n(p*.16+vec2(t*1.1,4.))-.5;
  q+=vec2(a*2.6+c*.9,b*2.2+c*.7)*out_*soft*(.45+gust*.8+abs(kick));
  // Leaves give way to the brush.
  vec2 away=p-hand.xy;q-=hand.zw*exp(-dot(away,away)/1100.)*smoothstep(.05,.5,h)*(.25+.75*soft);
  vec2 uv=vec2((q.x-${BOX.x}.)/${BOX.w}.,(q.y-(${BOX.y}.))/${BOX.h}.);
  vec4 o=uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.?vec4(0.):texture2D(pic,uv);
  // Candlelight reaches the right-hand side after dark.
  float lee=candle*smoothstep(150.,238.,p.x)*.95*(.93+.07*sin(t*7.+sin(t*3.1)*3.));
  o.rgb=mix(o.rgb,min(vec3(1.)*o.a,o.rgb*vec3(2.5,1.8,1.05)+vec3(.14,.06,0.)*o.a),lee);
  gl_FragColor=o;
}`;

type Props = {
  src: string;
  /** Top edge of the drawing's view box; its bottom is y 333. */
  top: number;
  reaction: number;
  droop: boolean;
  candle: boolean;
  /** 1 bends freely, 0 is as stiff as a cactus. */
  soft: number;
};
export default function LivingPlant(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef(props);
  const kick = useRef(-9);
  live.current = props;
  const { src, top, reaction } = props;

  useEffect(() => {
    if (reaction) kick.current = performance.now() / 1000;
  }, [reaction]);

  // Lies exactly over the plant in the drawing, whatever the screen size.
  useEffect(() => {
    const c = canvas.current!,
      host = c.parentElement!;
    const place = () => {
      const W = host.clientWidth,
        H = host.clientHeight,
        k = Math.min(W / 228, H / (333 - top)),
        w = (BOX.w + 2 * PAD) * k,
        h = (BOX.h + 2 * PAD) * k,
        dpr = Math.min(2, window.devicePixelRatio || 1);
      Object.assign(c.style, {
        width: w + "px",
        height: h + "px",
        left: W / 2 + (BOX.x - PAD - 160) * k + "px",
        top: H / 2 + (BOX.y - PAD - (333 + top) / 2) * k + "px",
      });
      c.width = Math.min(1400, Math.round(w * dpr));
      c.height = Math.round((c.width * h) / w) || 1;
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(host);
    return () => watch.disconnect();
  }, [top]);

  useEffect(() => {
    const c = canvas.current!,
      host = c.parentElement!,
      calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const gl = c.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    let frame = 0,
      gone = false,
      ready = false;
    const rest = () => host.classList.remove("alive");
    const part = (type: number, code: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, part(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, part(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const quad = gl.createBuffer(),
      picture = gl.createTexture();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(
      ["t", "kick", "soft", "droop", "candle", "hand"].map((n) => [n, gl.getUniformLocation(program, n)]),
    );
    let sag = live.current.droop ? 1 : 0;
    const draw = (ms: number) => {
      frame = requestAnimationFrame(draw);
      if (!ready || gl.isContextLost()) return;
      if (calm.matches || document.body.classList.contains("still")) return rest();
      const now = ms / 1000,
        since = now - kick.current,
        p = live.current;
      sag += ((p.droop ? 1 : 0) - sag) * 0.03;
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform1f(u.t, now % 5000);
      gl.uniform1f(u.kick, since >= 0 && since < 3 ? Math.sin(since * 8) * Math.exp(-since * 2.1) : 0);
      gl.uniform1f(u.soft, p.soft);
      gl.uniform1f(u.droop, sag);
      gl.uniform4f(u.hand, breeze.x, breeze.y, breeze.dx, breeze.dy);
      gl.uniform1f(u.candle, p.candle ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      host.classList.add("alive");
    };
    const img = new Image();
    img.onload = () => {
      if (gone) return;
      // Mipmaps need a power-of-two picture in WebGL 1.
      const pot = document.createElement("canvas");
      pot.width = pot.height = 1024;
      const pen = pot.getContext("2d");
      if (!pen) return;
      pen.imageSmoothingQuality = "high";
      pen.drawImage(img, 0, 0, 1024, 1024);
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pot);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      ready = true;
    };
    img.src = src;
    c.addEventListener("webglcontextlost", rest);
    frame = requestAnimationFrame(draw);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      c.removeEventListener("webglcontextlost", rest);
      rest();
      gl.deleteTexture(picture);
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    };
  }, [src]);

  return <canvas ref={canvas} className="livingPlant" aria-hidden="true" />;
}
