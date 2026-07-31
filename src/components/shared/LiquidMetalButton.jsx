import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export default function LiquidMetalButton({
  label = "Get Started",
  onClick,
  viewMode = "text",
  className = "",
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState([]);
  const [shaderFailed, setShaderFailed] = useState(false);
  const shaderRef = useRef(null);
  const shaderMount = useRef(null);
  const buttonRef = useRef(null);
  const rippleId = useRef(0);

  const dimensions = useMemo(() => {
    if (viewMode === "icon") {
      return { width: 46, height: 46, innerWidth: 42, innerHeight: 42, shaderWidth: 46, shaderHeight: 46 };
    }
    return { width: 142, height: 46, innerWidth: 138, innerHeight: 42, shaderWidth: 142, shaderHeight: 46 };
  }, [viewMode]);

  useEffect(() => {
    const styleId = "shader-canvas-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        .shader-canvas canvas {
          width: 100% !important; height: 100% !important;
          display: block !important; position: absolute !important;
          top: 0 !important; left: 0 !important; border-radius: 100px !important;
        }
        @keyframes lm-ripple {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0.6; }
          100% { transform: translate(-50%, -50%) scale(4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    try {
      if (shaderRef.current) {
        shaderMount.current = new ShaderMount(shaderRef.current, liquidMetalFragmentShader, {
          u_repetition: 4, u_softness: 0.5, u_shiftRed: 0.3, u_shiftBlue: 0.3,
          u_distortion: 0, u_contour: 0, u_angle: 45, u_scale: 8, u_shape: 1,
          u_offsetX: 0.1, u_offsetY: -0.1,
        }, undefined, 0.6);
      }
    } catch {
      setShaderFailed(true);
    }

    return () => {
      try { shaderMount.current?.destroy(); } catch {}
    };
  }, []);

  const handleMouseEnter = () => { setIsHovered(true); shaderMount.current?.setSpeed?.(1); };
  const handleMouseLeave = () => { setIsHovered(false); setIsPressed(false); shaderMount.current?.setSpeed?.(0.6); };

  const handleClick = (e) => {
    shaderMount.current?.setSpeed?.(2.4);
    setTimeout(() => { shaderMount.current?.setSpeed?.(isHovered ? 1 : 0.6); }, 300);
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const ripple = { x: e.clientX - rect.left, y: e.clientY - rect.top, id: rippleId.current++ };
      setRipples(prev => [...prev, ripple]);
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== ripple.id)), 600);
    }
    onClick?.();
  };

  // Fallback: plain premium button when shader fails
  if (shaderFailed) {
    return (
      <button onClick={onClick}
        className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#202020] to-black border border-white/10 px-5 py-2.5 text-sm text-white/60 hover:text-white hover:border-white/20 transition-all ${className}`}
        style={{ boxShadow: '0px 4px 16px rgba(0,0,0,0.3)' }}
      >
        {viewMode === "icon" ? <Sparkles size={16} /> : label}
      </button>
    );
  }

  return (
    <div className={`relative inline-block ${className}`}>
      <div style={{ perspective: "1000px", perspectiveOrigin: "50% 50%" }}>
        <div style={{
          position: "relative", width: `${dimensions.width}px`, height: `${dimensions.height}px`,
          transformStyle: "preserve-3d",
          transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
        }}>
          {/* Label layer */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            width: `${dimensions.width}px`, height: `${dimensions.height}px`,
            display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
            transformStyle: "preserve-3d", transform: "translateZ(20px)", zIndex: 30,
            pointerEvents: "none",
            transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease",
          }}>
            {viewMode === "icon" && (
              <Sparkles size={16} style={{
                color: "#999", filter: "drop-shadow(0px 1px 2px rgba(0,0,0,0.5))",
                transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }} />
            )}
            {viewMode === "text" && (
              <span style={{
                fontSize: "14px", color: "#999", fontWeight: 400,
                textShadow: "0px 1px 2px rgba(0,0,0,0.5)", whiteSpace: "nowrap",
                transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}>{label}</span>
            )}
          </div>

          {/* Inner background */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            width: `${dimensions.width}px`, height: `${dimensions.height}px`,
            transformStyle: "preserve-3d", zIndex: 20,
            transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
            transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4,0,0.2,1)",
          }}>
            <div style={{
              width: `${dimensions.innerWidth}px`, height: `${dimensions.innerHeight}px`, margin: "2px",
              borderRadius: "100px",
              background: "linear-gradient(180deg, #202020 0%, #000000 100%)",
              boxShadow: isPressed
                ? "inset 0px 2px 4px rgba(0,0,0,0.4), inset 0px 1px 2px rgba(0,0,0,0.3)"
                : "none",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4,0,0.2,1)",
            }} />
          </div>

          {/* Shader layer */}
          <div style={{
            position: "absolute", top: 0, left: 0,
            width: `${dimensions.width}px`, height: `${dimensions.height}px`,
            transformStyle: "preserve-3d", zIndex: 10,
            transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
            transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
          }}>
            <div style={{
              height: `${dimensions.height}px`, width: `${dimensions.width}px`,
              borderRadius: "100px",
              boxShadow: isPressed
                ? "0px 0px 0px 1px rgba(0,0,0,0.5), 0px 1px 2px 0px rgba(0,0,0,0.3)"
                : isHovered
                  ? "0px 0px 0px 1px rgba(0,0,0,0.4), 0px 12px 6px 0px rgba(0,0,0,0.05), 0px 8px 5px 0px rgba(0,0,0,0.1), 0px 4px 4px 0px rgba(0,0,0,0.15), 0px 1px 2px 0px rgba(0,0,0,0.2)"
                  : "0px 0px 0px 1px rgba(0,0,0,0.3), 0px 36px 14px 0px rgba(0,0,0,0.02), 0px 20px 12px 0px rgba(0,0,0,0.08), 0px 9px 9px 0px rgba(0,0,0,0.12), 0px 2px 5px 0px rgba(0,0,0,0.15)",
              background: "rgb(0 0 0 / 0)",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4,0,0.2,1)",
            }}>
              <div ref={shaderRef} className="shader-canvas" style={{
                borderRadius: "100px", overflow: "hidden", position: "relative",
                width: `${dimensions.shaderWidth}px`, maxWidth: `${dimensions.shaderWidth}px`,
                height: `${dimensions.shaderHeight}px`,
                transition: "width 0.4s ease, height 0.4s ease",
              }} />
            </div>
          </div>

          {/* Clickable button */}
          <button ref={buttonRef} onClick={handleClick}
            onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}
            onMouseDown={() => setIsPressed(true)} onMouseUp={() => setIsPressed(false)}
            style={{
              position: "absolute", top: 0, left: 0,
              width: `${dimensions.width}px`, height: `${dimensions.height}px`,
              background: "transparent", border: "none", cursor: "pointer",
              outline: "none", zIndex: 40, transformStyle: "preserve-3d",
              transform: "translateZ(25px)", overflow: "hidden", borderRadius: "100px",
              transition: "all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",
            }}
            aria-label={label}
          >
            {ripples.map(ripple => (
              <span key={ripple.id} style={{
                position: "absolute", left: `${ripple.x}px`, top: `${ripple.y}px`,
                width: "20px", height: "20px", borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 70%)",
                pointerEvents: "none", animation: "lm-ripple 0.6s ease-out",
              }} />
            ))}
          </button>
        </div>
      </div>
    </div>
  );
}
