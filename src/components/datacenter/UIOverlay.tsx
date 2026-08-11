import React, {RefObject} from "react";
import {ConnectionStatus} from "./types";

interface UIOverlayProps {
  blockerRef: RefObject<HTMLDivElement | null>;
  instructionsRef: RefObject<HTMLDivElement | null>;
  crosshairRef: RefObject<HTMLDivElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  modeLabelRef: RefObject<HTMLDivElement | null>;
  status: ConnectionStatus;
  lastUpdated: Date | null;
}

const Key = ({children}: {children: React.ReactNode}) => (
  <kbd
    style={{
      background: "#eee",
      border: "1px solid #ccc",
      borderRadius: 3,
      padding: "1px 4px",
      fontSize: 11,
      fontFamily: "monospace",
    }}
  >
    {children}
  </kbd>
);

export default function UIOverlay({
  blockerRef,
  instructionsRef,
  crosshairRef,
  panelRef,
  modeLabelRef,
  status,
  lastUpdated,
}: UIOverlayProps) {
  return (
    <>
      {/* Crosshair Center */}
      <div
        ref={crosshairRef}
        style={{
          display: "none",
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 8,
          height: 8,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.8)",
          backgroundColor: "rgba(0,0,0,0.3)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />

      {/* Blocker & Instructions */}
      <div
        ref={blockerRef}
        style={{
          position: "absolute",
          inset: 0,
          background: "transparent",
          cursor: "pointer",
          zIndex: 20,
          display: "flex",
        }}
      >
        <div
          ref={instructionsRef}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            color: "#2b2b2e",
            textAlign: "left",
            maxWidth: 210,
            padding: "10px 14px",
            background: "rgba(255,255,255,0.88)",
            border: "1px solid rgba(0,0,0,0.08)",
            borderRadius: 8,
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
            lineHeight: 1.55,
            fontSize: 12.5,
          }}
        >
          <h1
            style={{
              fontSize: 12,
              margin: "0 0 6px",
              textTransform: "uppercase",
              letterSpacing: 0.6,
              color: "#555",
            }}
          >
            Cara Pakai
          </h1>
          <p style={{fontSize: 12, margin: "2px 0"}}>Klik layar untuk mulai</p>
          <p style={{fontSize: 12, margin: "2px 0"}}>
            <Key>W</Key> <Key>A</Key> <Key>S</Key> <Key>D</Key> berjalan
          </p>
          <p style={{fontSize: 12, margin: "2px 0"}}>
            Mouse melihat sekeliling
          </p>
          <p style={{fontSize: 12, margin: "2px 0"}}>
            <Key>F</Key> mode freelook (terbang)
          </p>
          <p style={{fontSize: 12, margin: "2px 0"}}>
            <Key>Space</Key>/<Key>Shift</Key> naik/turun
          </p>
          <p style={{fontSize: 12, margin: "2px 0"}}>
            <Key>ESC</Key> keluar kontrol
          </p>

          {/* Legenda warna: LED & tint rack mengikuti status suhu, bukan kelembapan */}
          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: "1px solid rgba(0,0,0,0.08)",
            }}
          >
            <p
              style={{
                fontSize: 11,
                margin: "0 0 4px",
                color: "#555",
                fontWeight: 600,
              }}
            >
              🌡 Warna rack = status suhu
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 2,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#2ecc71",
                  display: "inline-block",
                }}
              />
              <span style={{fontSize: 10.5, color: "#666"}}>Normal</span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 2,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#f1c40f",
                  display: "inline-block",
                }}
              />
              <span style={{fontSize: 10.5, color: "#666"}}>
                Waspada (suhu naik)
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 2,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#e74c3c",
                  display: "inline-block",
                }}
              />
              <span style={{fontSize: 10.5, color: "#666"}}>Kritis</span>
            </div>
            <div style={{display: "flex", alignItems: "center", gap: 6}}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#8a8f98",
                  display: "inline-block",
                }}
              />
              <span style={{fontSize: 10.5, color: "#666"}}>Offline</span>
            </div>
            <p style={{fontSize: 10, margin: "6px 0 0", color: "#999"}}>
              💧 di label rack adalah kelembapan — hanya info, tidak memengaruhi
              warna
            </p>
          </div>
        </div>
      </div>

      {/* Status Bar Top Left */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 14,
          zIndex: 10,
          background: "rgba(255,255,255,0.88)",
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid rgba(0,0,0,0.08)",
          fontSize: 12,
          color: "#333",
        }}
      >
        <div style={{fontWeight: 600, marginBottom: 2}}>
          Status:{" "}
          <span
            style={{
              color:
                status === "live"
                  ? "#2ecc71"
                  : status === "error"
                    ? "#e74c3c"
                    : "#f1c40f",
            }}
          >
            {status.toUpperCase()}
          </span>
        </div>
        <div ref={modeLabelRef} style={{color: "#666", fontSize: 11}}>
          Mode: Berjalan
        </div>
        {lastUpdated && (
          <div style={{color: "#888", fontSize: 10, marginTop: 2}}>
            Updated: {lastUpdated.toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Selected Rack Panel Bottom Left */}
      <div
        ref={panelRef}
        style={{
          display: "none",
          position: "absolute",
          bottom: 14,
          left: 14,
          zIndex: 10,
          background: "rgba(255,255,255,0.92)",
          padding: "10px 14px",
          borderRadius: 8,
          border: "1px solid rgba(0,0,0,0.1)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          minWidth: 180,
          fontSize: 12,
        }}
      />
    </>
  );
}
