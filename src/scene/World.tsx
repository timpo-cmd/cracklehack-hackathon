import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as T from "three";
import { colors, Drawing, type ModelProps } from "./Plant";
function Ball({
  at,
  size,
  color,
  rot = 0,
}: {
  at: [number, number, number];
  size: [number, number, number];
  color: string;
  rot?: number;
}) {
  return (
    <mesh position={at} scale={size} rotation-z={rot} castShadow>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color={color} roughness={0.76} />
    </mesh>
  );
}
function Stem({
  points,
  r,
  color,
}: {
  points: number[][];
  r: number;
  color: string;
}) {
  const curve = useMemo(
    () =>
      new T.CatmullRomCurve3(
        points.map((v) => new T.Vector3(...(v as [number, number, number]))),
      ),
    [points],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, 12, r, 6, false]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
function Leaf({ i, n, sun }: { i: number; n: number; sun: boolean }) {
  const geo = useMemo(() => {
    const v = [],
      idx = [];
    for (let j = 0; j <= 16; j++) {
      const t = j / 16,
        w = Math.sin(Math.PI * t) ** 0.82 * 0.29;
      for (let k = -4; k <= 4; k++) {
        const f = k / 4;
        v.push(
          t * 0.92,
          0.32 * Math.sin(t * Math.PI) -
            0.1 * t -
            0.1 * Math.abs(f) * Math.sin(t * Math.PI),
          f * w,
        );
        if (j && k > -4) {
          const b = j * 9 + k + 4;
          idx.push(b - 10, b - 1, b, b - 10, b, b - 9);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const a = i * 2.4 + 0.35,
    scale = 1.12 - (i / n) * 0.48;
  return (
    <group
      position={[0, 0.19 + (i / n) * (sun ? 1.05 : 0.95), 0]}
      rotation={[0, a, 0.1 + (i / n) * 0.35]}
      scale={scale}
    >
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial
          side={T.DoubleSide}
          color={["#648d47", "#80a753", "#689b51", "#94b961"][i % 4]}
        />
      </mesh>
      <Stem
        points={[
          [0, 0.012, 0],
          [0.24, 0.21, 0],
          [0.46, 0.276, 0],
          [0.68, 0.16, 0],
          [0.88, -0.045, 0],
        ]}
        r={0.01}
        color="#a4bf70"
      />
    </group>
  );
}
function Character(p: ModelProps) {
  const body = useRef<T.Group>(null),
    eyes = useRef<T.Group>(null),
    top = useRef<T.Group>(null),
    start = useRef(-99);
  const can = useRef<T.Group>(null);
  const { clock } = useThree();
  useEffect(() => {
    if (p.reaction) start.current = clock.elapsedTime;
  }, [p.reaction, clock]);
  useFrame(({ clock: c }) => {
    const t = c.elapsedTime;
    if (!body.current || !eyes.current || !top.current) return;
    const moving = p.motion !== false;
    top.current.rotation.z =
      (p.sad ? 0.12 : 0) +
      (moving ? Math.sin(t * (p.playful ? 2 : 1.2)) * 0.035 : 0);
    eyes.current.scale.y = p.sleep ? 0.19 : moving && t % 4.8 < 0.16 ? 0.12 : 1;
    const phase = t - start.current;
    if (can.current) {
      can.current.visible = Boolean(
        moving && p.watering && p.reaction && phase >= 0 && phase < 1.5,
      );
      can.current.rotation.z = 0.45 + 0.15 * Math.sin(phase * 4);
    }
    body.current.position.y =
      -1.24 +
      (moving && phase >= 0 && phase < 0.7
        ? 0.14 * Math.sin((phase / 0.7) * Math.PI)
        : 0);
  });
  const pot = colors[p.pot || "clay"],
    size = [0.35, 0.45, 0.72, 0.93, 1][p.stage];
  const sun = p.species === "sunflower";
  return (
    <group ref={body} position-y={-1.24}>
      <group ref={can} visible={false} position={[0.9, 1.95, 0.1]}>
        <mesh>
          <cylinderGeometry args={[0.19, 0.17, 0.32, 18]} />
          <meshStandardMaterial color="#8ba9a3" />
        </mesh>
        <Stem
          points={[
            [-0.13, -0.08, 0],
            [-0.28, 0.06, 0],
            [-0.35, 0.12, 0],
          ]}
          r={0.045}
          color="#92b6ad"
        />
        <Stem
          points={[
            [0.12, 0.12, 0],
            [0.3, 0.14, 0],
            [0.31, -0.08, 0],
            [0.14, -0.11, 0],
          ]}
          r={0.027}
          color="#638d83"
        />
        {[0, 1, 2].map((i) => (
          <Ball
            key={i}
            at={[-0.38 - i * 0.07, -0.05 - i * 0.14, 0]}
            size={[0.022, 0.047, 0.022]}
            color="#9bd1d3"
          />
        ))}
      </group>
      <group position-y={0.15}>
        {p.wood && (
          <mesh>
            <cylinderGeometry args={[0.83, 0.86, 0.11, 48]} />
            <meshStandardMaterial color="#ab845a" />
          </mesh>
        )}
        <mesh position-y={0.52} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.54, 0.94, 56]} />
          <meshStandardMaterial color={pot} />
        </mesh>
        <mesh position-y={1.01} castShadow>
          <cylinderGeometry args={[0.77, 0.75, 0.19, 56]} />
          <meshStandardMaterial color={pot} />
        </mesh>
        <mesh position-y={1.112}>
          <cylinderGeometry args={[0.707, 0.707, 0.022, 56]} />
          <meshStandardMaterial
            color={(p.water ?? 55) > 70 ? "#503d2c" : "#70543c"}
          />
        </mesh>
        <group position={[0, 0.65, 0.655]} ref={eyes}>
          {[-1, 1].map((d) => (
            <group key={d} position={[d * 0.224, 0, -0.028]}>
              <Ball
                at={[0, 0, 0]}
                size={[0.051, 0.068, 0.03]}
                color="#362f27"
              />
              <Ball
                at={[-0.012, 0.022, 0.026]}
                size={[0.015, 0.015, 0.008]}
                color="#fff4d9"
              />
            </group>
          ))}
        </group>
        {[-1, 1].map((d) => (
          <group key={d}>
            <Ball
              at={[d * 0.31, 0.539, 0.595]}
              size={[0.085, 0.036, 0.022]}
              color="#db937a"
            />
            <Ball
              at={[d * 0.67, 0.42, 0.16]}
              size={[0.11, 0.19, 0.115]}
              color={pot}
              rot={d * 0.45}
            />
            <Ball
              at={[d * 0.29, 0.05, 0.17]}
              size={[0.158, 0.095, 0.195]}
              color={pot}
            />
          </group>
        ))}
        <Stem
          points={[
            [-0.078, 0.565, 0.66],
            [0, p.sad ? 0.58 : 0.52, 0.675],
            [0.078, 0.565, 0.66],
          ]}
          color="#533a2c"
          r={0.016}
        />
        <group position-y={1.13} ref={top}>
          {p.stage === 0 ? (
            <group>
              <Ball
                at={[0, 0.15, 0]}
                size={[0.2, 0.28, 0.16]}
                color="#af8852"
                rot={-0.22}
              />
              <Stem
                points={[
                  [-0.09, 0.05, 0.14],
                  [0, 0.19, 0.16],
                  [0.06, 0.37, 0.09],
                ]}
                r={0.012}
                color="#d2af72"
              />
            </group>
          ) : (
            <group scale={size}>
              {p.species === "chives" ? (
                Array.from({ length: p.stage === 1 ? 5 : 23 }, (_, i) => {
                  const a = i * 2.4,
                    r = ((i % 4) + 1) * 0.1,
                    x = Math.sin(a) * r,
                    z = Math.cos(a) * r,
                    h = 1.05 + ((i * 13) % 37) / 65;
                  return (
                    <group key={i}>
                      <Stem
                        points={[
                          [x * 0.5, 0, z * 0.5],
                          [x * 0.8, h * 0.5, z],
                          [x * 1.42, h, z * 1.42],
                        ]}
                        color={i % 2 ? "#719644" : "#8dab60"}
                        r={0.028}
                      />
                      {p.stage === 4 && i % 5 === 0 && (
                        <group position={[x * 1.42, h, z * 1.42]}>
                          {Array.from({ length: 13 }, (_, j) => (
                            <Ball
                              key={j}
                              at={[
                                Math.sin(j * 2.4) * 0.08,
                                Math.cos(j) * 0.06,
                                Math.cos(j * 2.4) * 0.08,
                              ]}
                              size={[0.055, 0.08, 0.055]}
                              color={j % 2 ? "#af86ae" : "#cba1c6"}
                            />
                          ))}
                        </group>
                      )}
                    </group>
                  );
                })
              ) : (
                <>
                  <Stem
                    points={[
                      [0, 0, 0],
                      [0.025, 0.65, 0],
                      [0, sun ? 1.48 : 1.23, 0],
                    ]}
                    r={0.035}
                    color="#789344"
                  />
                  {Array.from(
                    { length: p.stage === 1 ? 3 : sun ? 6 : 13 },
                    (_, i) => (
                      <Leaf
                        key={i}
                        i={i}
                        n={p.stage === 1 ? 3 : sun ? 6 : 13}
                        sun={sun}
                      />
                    ),
                  )}
                  {sun && p.stage >= 3 && (
                    <group position={[0, 1.46, 0]} rotation-x={-0.16}>
                      {Array.from({ length: 18 }, (_, i) => {
                        const a = (i * Math.PI) / 9;
                        return (
                          <Ball
                            key={i}
                            at={[Math.sin(a) * 0.275, Math.cos(a) * 0.275, 0]}
                            size={[0.09, 0.242, 0.048]}
                            rot={-a}
                            color={i % 2 ? "#f8ca53" : "#edb439"}
                          />
                        );
                      })}
                      <Ball
                        at={[0, 0, 0.05]}
                        size={[0.22, 0.22, 0.105]}
                        color="#946437"
                      />
                      {Array.from({ length: 25 }, (_, i) => (
                        <Ball
                          key={i}
                          at={[
                            Math.sin(i * 2.4) * Math.sqrt(i) * 0.035,
                            Math.cos(i * 2.4) * Math.sqrt(i) * 0.035,
                            0.13,
                          ]}
                          size={[0.017, 0.018, 0.014]}
                          color="#684a2e"
                        />
                      ))}
                    </group>
                  )}
                </>
              )}
            </group>
          )}
          {p.pest === "spider-mites" &&
            Array.from({ length: 5 }, (_, i) => (
              <Stem
                key={i}
                points={[
                  [-0.3, 0.4 + i * 0.04, 0.15],
                  [0, 0.35 + i * 0.055, 0.18],
                  [0.3, 0.5 + i * 0.04, 0.21],
                ]}
                r={0.009}
                color="#ece8ce"
              />
            ))}
          {p.pest === "root-rot" && (
            <Ball
              at={[0.19, 0.025, 0.28]}
              size={[0.22, 0.025, 0.15]}
              color="#433526"
            />
          )}
          {(p.pest === "aphids" || p.pest === "fungus-gnats") &&
            Array.from({ length: 6 }, (_, i) => (
              <Ball
                key={i}
                at={[
                  (i - 2) * 0.1,
                  0.1 +
                    Math.abs(Math.sin(i)) * (p.pest === "aphids" ? 0.48 : 0.12),
                  0.32,
                ]}
                size={[0.03, 0.038, 0.022]}
                color={p.pest === "aphids" ? "#496332" : "#41382f"}
              />
            ))}
        </group>
      </group>
    </group>
  );
}
function Pace({ active }: { active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
    if (!active) return;
    const id = setInterval(() => {
      if (!document.hidden) invalidate();
    }, 1000 / 24);
    return () => clearInterval(id);
  }, [active, invalidate]);
  return null;
}
let supported: boolean | undefined;
function supportsWebGL() {
  if (supported === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      supported = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}
export default function World(p: ModelProps) {
  const [lost, setLost] = useState(false),
    [visible, show] = useState(true),
    ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((e) => show(e[0].isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return lost || !supportsWebGL() ? (
    <Drawing {...p} />
  ) : (
    <div ref={ref} className="canvaswrap">
      <Canvas
        shadows={p.motion !== false}
        fallback={<Drawing {...p} />}
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0.2, 2.05, 5.5], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl, camera }) => {
          camera.lookAt(0, 0.32, 0);
          gl.domElement.addEventListener(
            "webglcontextlost",
            () => setLost(true),
            { once: true },
          );
        }}
      >
        <hemisphereLight
          args={[p.sleep ? "#d2dff0" : "#fff2d2", "#d3b195", 1.9]}
        />
        <directionalLight
          castShadow={p.motion !== false}
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
          shadow-normalBias={0.025}
          position={[-3, 5, 4]}
          intensity={2.15}
          color="#fff1d2"
        />
        <directionalLight position={[3, 3, -2]} intensity={1.1} />
        <mesh rotation-x={-Math.PI / 2} position-y={-1.14} receiveShadow>
          <planeGeometry args={[9, 9]} />
          <shadowMaterial transparent opacity={0.15} />
        </mesh>
        <Character {...p} />
        <Pace active={visible && p.motion !== false} />
      </Canvas>
    </div>
  );
}
