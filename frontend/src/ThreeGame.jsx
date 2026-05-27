import React, { useState, useEffect, useRef, useMemo, useCallback, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Stars,
  Text,
  PerspectiveCamera,
} from "@react-three/drei";
import * as THREE from "three";

// ─── 2D SIDE-SCROLLER CONTROLLER ───
function PlatformerController({ onUpdate, onJump }) {
  const { camera } = useThree();
  const playerRef = useRef(new THREE.Vector3(0, 20, 0));
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const keys = useRef({});
  const isGrounded = useRef(false);

  // Constants
  const GRAVITY = -1500;
  const JUMP_FORCE = 650;
  const SPEED = 450;

  useEffect(() => {
    const down = (e) => (keys.current[e.key.toLowerCase()] = true);
    const up = (e) => (keys.current[e.key.toLowerCase()] = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((state, delta) => {
    // Horizontal Movement
    if (keys.current["a"] || keys.current["arrowleft"]) velocity.current.x = -SPEED;
    else if (keys.current["d"] || keys.current["arrowright"]) velocity.current.x = SPEED;
    else velocity.current.x *= 0.85; // Friction

    // Vertical Movement (Gravity)
    velocity.current.y += GRAVITY * delta;

    // Jump
    if ((keys.current[" "] || keys.current["w"] || keys.current["arrowup"]) && isGrounded.current) {
      velocity.current.y = JUMP_FORCE;
      isGrounded.current = false;
      if (onJump) onJump();
    }

    // Apply Velocity
    playerRef.current.x += velocity.current.x * delta;
    playerRef.current.y += velocity.current.y * delta;

    // Ground Collision
    if (playerRef.current.y < 20) {
      playerRef.current.y = 20;
      velocity.current.y = 0;
      isGrounded.current = true;
    }

    // Camera Follow
    camera.position.x = playerRef.current.x;
    camera.position.y = Math.max(playerRef.current.y + 100, 150);
    camera.position.z = 800;
    camera.lookAt(playerRef.current.x, playerRef.current.y + 50, 0);

    onUpdate(playerRef.current.clone());
  });

  return (
    <group position={playerRef.current}>
      <mesh castShadow>
        <sphereGeometry args={[25, 32, 32]} />
        <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[15, 5, 12]}>
         <sphereGeometry args={[6, 16, 16]} />
         <meshBasicMaterial color="white" />
      </mesh>
      <mesh position={[15, 5, -12]}>
         <sphereGeometry args={[6, 16, 16]} />
         <meshBasicMaterial color="white" />
      </mesh>
    </group>
  );
}

// ─── STAGE CHECKPOINT ───
function StageCheckpoint({ node, playerPos, openModal }) {
  const mesh = useRef();
  const dist = Math.abs(node.x - playerPos.x);
  const isNear = dist < 70 && Math.abs(playerPos.y - 20) < 100;

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y += 0.04;
      mesh.current.position.y = 60 + Math.sin(state.clock.elapsedTime * 3) * 20;
    }
  });

  useEffect(() => {
    if (isNear) openModal(node);
  }, [isNear, node, openModal]);

  return (
    <group position={[node.x, 0, 0]}>
      <mesh ref={mesh} position={[0, 60, 0]} castShadow>
        <octahedronGeometry args={[45, 0]} />
        <meshStandardMaterial 
          color={node.isFinish ? "#ef4444" : "#fbbf24"} 
          emissive={node.isFinish ? "#ef4444" : "#fbbf24"} 
          emissiveIntensity={2}
        />
      </mesh>

      <Text 
        position={[0, 150, 0]} 
        fontSize={32} 
        color="white" 
        outlineWidth={2}
        outlineColor="#000"
      >
        {node.name}
      </Text>

      <mesh position={[0, 80, -20]}>
        <cylinderGeometry args={[4, 4, 160]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[150, 10, 150]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export default function ThreeGame({ sessionData, onEvent, onFinish, onExit }) {
  const [playerPos, setPlayerPos] = useState(new THREE.Vector3(0, 20, 0));
  const [hud, setHud] = useState({ stage: 0, total: 0 });
  const [modal, setModal] = useState(null);
  const [uiMode, setUiMode] = useState("world");
  const [freeText, setFreeText] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  
  const stateRef = useRef({
    answers: [],
    visitedNodes: {},
    telemetry: { start_time: Date.now() }
  });

  const stages = useMemo(() => {
    const rawStages = sessionData?.case?.story?.stages || [];
    return rawStages.map((stage, idx) => {
      const isFinish = idx === rawStages.length - 1;
      return {
        id: stage.id,
        stage,
        x: 1200 + idx * 1600,
        isFinish,
        name: isFinish ? "FINISH" : (["Guide", "Watcher", "Spirit", "Guardian"][idx % 4]),
      };
    });
  }, [sessionData]);

  useEffect(() => {
    setHud(h => ({ ...h, total: stages.length }));
  }, [stages]);

  const openStageModal = useCallback((node) => {
    if (stateRef.current.visitedNodes[node.id]) return;
    stateRef.current.visitedNodes[node.id] = true;
    setModal({ node, stage: node.stage, openedAt: Date.now() });
    setUiMode("dialogue");
    onEvent({ type: "talk_opened", node_id: node.id, at: Date.now() });
  }, [onEvent]);

  const chooseOption = (option) => {
    const responseMs = Date.now() - modal.openedAt;
    const answer = {
      stage_id: modal.stage.id,
      choice_id: option.id,
      choice_text: option.text,
      response_ms: responseMs,
      free_text: freeText,
      answer_source: "choice",
    };
    stateRef.current.answers.push(answer);
    onEvent({ type: "choice_selected", ...answer });
    
    setModal(null);
    setUiMode("world");
    setFreeText("");
    setHud(h => ({ ...h, stage: stateRef.current.answers.length }));

    if (stateRef.current.answers.length >= stages.length) {
      const playTime = Date.now() - stateRef.current.telemetry.start_time;
      onFinish({
        telemetry: { total_play_ms: playTime },
        answers: stateRef.current.answers,
        notes: "2.5D Platformer Refined Session",
      }).then(() => setIsFinished(true));
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'fixed', inset: 0, background: '#020617', overflow: 'hidden' }}>
      {/* HUD */}
      <div className="g-botw-topbar" style={{ zIndex: 100 }}>
        <div className="g-botw-titlecard" style={{ background: 'rgba(255,255,255,0.9)', border: '4px solid #3b82f6' }}>
          <div style={{ fontFamily: 'var(--font-hud)', fontSize: '12px', color: '#1e3a8a' }}>WORLD MAP</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', color: '#3b82f6', fontWeight: 900 }}>{sessionData?.case?.story?.title}</div>
        </div>
        <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: '#fbbf24', padding: '10px 20px', borderRadius: '12px', color: '#1e3a8a', fontWeight: 'bold' }}>
            PROGRESS: {hud.stage} / {hud.total}
          </div>
          <button className="g-btn-primary" style={{ background: '#ef4444' }} onClick={onExit}>EXIT</button>
        </div>
      </div>

      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 200, 800]} fov={50} />
        <color attach="background" args={["#020617"]} />
        <Suspense fallback={null}>
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          
          <ambientLight intensity={0.8} />
          <directionalLight position={[100, 200, 100]} intensity={1.5} castShadow />
          
          {/* Main Path */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5000, 0, 0]} receiveShadow>
            <planeGeometry args={[20000, 600]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>

          {/* Grid Helper for visual depth */}
          <gridHelper args={[20000, 100, "#3b82f6", "#1e293b"]} position={[5000, 1, 0]} />

          {stages.map((node) => (
            <StageCheckpoint 
              key={node.id} 
              node={node} 
              playerPos={playerPos} 
              openModal={openStageModal} 
            />
          ))}
          
          <PlatformerController onUpdate={setPlayerPos} />
        </Suspense>
      </Canvas>

      <div style={{ position: 'fixed', bottom: '40px', left: '50%', transform: 'translateX(-50%)', zIndex: 100, color: '#fff', fontWeight: 'bold', textShadow: '0 0 10px #3b82f6' }}>
        {uiMode === "world" ? "A / D TO MOVE • SPACE TO JUMP" : ""}
      </div>

      {modal && (
        <div style={{ zIndex: 1000, position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}>
          <div className="g-botw-dialogue-panel" style={{ maxWidth: '800px', width: '90%', border: '6px solid #3b82f6' }}>
            <h2 style={{ color: '#3b82f6', marginBottom: '20px' }}>{modal.stage.title}</h2>
            <div style={{ fontSize: '20px', marginBottom: '30px', color: '#fff', lineHeight: '1.6' }}>
              {modal.stage.checkpoint.narrative}
            </div>
            
            <textarea 
              value={freeText} 
              onChange={(e) => setFreeText(e.target.value)} 
              placeholder="Your response..."
              rows={2}
              style={{ width: '100%', padding: '20px', borderRadius: '15px', border: 'none', marginBottom: '20px', fontSize: '18px' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {modal.stage.checkpoint.options.map((opt) => (
                <button key={opt.id} className="g-botw-option" onClick={() => chooseOption(opt)}>
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isFinished && (
        <div style={{ zIndex: 2000, position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(59, 130, 246, 0.95)' }}>
          <div className="g-botw-dialogue-panel" style={{ textAlign: 'center', background: 'white', padding: '60px' }}>
             <h1 style={{ color: '#1e3a8a', fontSize: '48px', marginBottom: '20px' }}>LEVEL COMPLETE!</h1>
             <button className="g-btn-primary" style={{ padding: '20px 40px', fontSize: '20px' }} onClick={onExit}>RETURN TO DASHBOARD</button>
          </div>
        </div>
      )}
    </div>
  );
}
