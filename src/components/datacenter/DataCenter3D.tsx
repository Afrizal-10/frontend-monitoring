"use client";

import {useEffect, useRef, useState} from "react";
import * as THREE from "three";
import {PointerLockControls} from "three/examples/jsm/controls/PointerLockControls.js";

import {
  API_BASE,
  POLL_INTERVAL_MS,
  STATUS_COLORS,
  CORRIDOR_HALF,
  FRONT_DOOR_Z,
  BACK_DOOR_Z,
} from "./constants";
import {OverviewItem, ConnectionStatus, RackData} from "./types";
import {tempToStatus, humidityToStatus, hexColor} from "./utils/status";
import {drawTempLabel} from "./utils/labels";
import {createLights} from "./builders/lights";
import {createFloor} from "./builders/floor";
import {createDoors, updateDoors} from "./builders/doors";
import {createRackBuilder} from "./builders/rack";
import UIOverlay from "./UIOverlay";

type SensorKey = keyof RackData["sensors"];
type SensorEntry = RackData["sensors"][SensorKey];
type SensorStatus = keyof typeof STATUS_COLORS;

const ALL_SENSOR_KEYS = ["top", "middle", "bottom"] as SensorKey[];

// Parameter pergerakan kamera — dikumpulkan di sini biar gampang di-tuning.
const EYE_HEIGHT = 1.7;
const WALK_SPEED = 3.4;
const FLY_SPEED = 6.0;
const WALK_EDGE_PADDING = 0.35;
const WALK_DOOR_BUFFER = 4;
const FLY_BOUNDS_X = 18;
const FLY_BOUNDS_Y = [0.3, 22] as const;
const FLY_BOUNDS_Z_BUFFER = 18;

// Pemetaan tombol gerak -> field di objek `move`, dipakai di keydown & keyup.
const MOVE_KEY_MAP: Record<string, "forward" | "backward" | "left" | "right"> =
  {
    KeyW: "forward",
    KeyS: "backward",
    KeyA: "left",
    KeyD: "right",
  };

const PANEL_FOOTNOTE =
  "Warna LED & tint rack 3D mengikuti status suhu. Status kelembapan dihitung terpisah, hanya untuk info di panel ini.";

const ICON_THERMOMETER =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M15 13V5a3 3 0 00-6 0v8a5 5 0 106 0zm-3-9a1 1 0 011 1v7.28a3 3 0 11-2 0V5a1 1 0 011-1z"/></svg>';
const ICON_HUMIDITY =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.7C12 2.7 6 9.2 6 13.5A6 6 0 0018 13.5C18 9.2 12 2.7 12 2.7z"/></svg>';

interface MovementState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

// Satu bacaan (suhu dan humidity) untuk satu posisi sensor
interface SensorReading {
  temperature: number | null;
  humidity: number | null;
}

type RackReadings = Record<SensorKey, SensorReading>;

interface RawOverviewItem {
  rack: string;
  topTemperature?: number | null;
  middleTemperature?: number | null;
  bottomTemperature?: number | null;
  topHumidity?: number | null;
  middleHumidity?: number | null;
  bottomHumidity?: number | null;
}

interface OverviewResponse {
  data?: RawOverviewItem[];
}

function mapOverviewItem(raw: RawOverviewItem): OverviewItem {
  return {
    rack: raw.rack,
    top: raw.topTemperature ?? null,
    middle: raw.middleTemperature ?? null,
    bottom: raw.bottomTemperature ?? null,
    topHumidity: raw.topHumidity ?? null,
    middleHumidity: raw.middleHumidity ?? null,
    bottomHumidity: raw.bottomHumidity ?? null,
  };
}

function toRackReadings(item: OverviewItem): RackReadings {
  return {
    top: {temperature: item.top, humidity: item.topHumidity},
    middle: {temperature: item.middle, humidity: item.middleHumidity},
    bottom: {temperature: item.bottom, humidity: item.bottomHumidity},
  };
}

function formatTemperature(temp: number | null | undefined): string {
  return temp === null || temp === undefined ? "—" : `${temp.toFixed(1)}°C`;
}

function formatHumidity(humidity: number | null | undefined): string {
  return humidity === null || humidity === undefined
    ? "—"
    : `${humidity.toFixed(0)}%`;
}

function renderSensorRow(key: SensorKey, sensor: SensorEntry): string {
  const tempColor = hexColor(
    STATUS_COLORS[sensor.status] ?? STATUS_COLORS.offline,
  );
  const humidityStatus = humidityToStatus(sensor.humidity);
  const humidityColor = hexColor(
    STATUS_COLORS[humidityStatus] ?? STATUS_COLORS.offline,
  );

  return `
    <div style="margin-bottom:6px;">
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="width:8px;height:8px;border-radius:50%;background:${tempColor}"></span>
        <span style="min-width:56px;font-weight:600;">${key.toUpperCase()}</span>
      </div>
      <div style="display:flex;align-items:center;padding-left:14px;color:${tempColor};font-weight:600;gap:6px;">
        ${ICON_THERMOMETER}
        <span>${formatTemperature(sensor.temp)} · ${sensor.status.toUpperCase()}</span>
      </div>
      <div style="display:flex;align-items:center;padding-left:14px;color:${humidityColor};font-weight:600;gap:6px;">
        ${ICON_HUMIDITY}
        <span>${formatHumidity(sensor.humidity)} · ${humidityStatus.toUpperCase()}</span>
      </div>
    </div>`;
}

export default function DataCenter3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const blockerRef = useRef<HTMLDivElement | null>(null);
  const instructionsRef = useRef<HTMLDivElement | null>(null);
  const crosshairRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const modeLabelRef = useRef<HTMLDivElement | null>(null);

  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    let disposed = false;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8e8e8);
    scene.fog = new THREE.Fog(0xe8e8e8, 18, 55);

    const camera = new THREE.PerspectiveCamera(
      72,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      200,
    );
    camera.position.set(0, EYE_HEIGHT, FRONT_DOOR_Z - 3);
    camera.rotation.y = Math.PI;

    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight,
    );
    mountRef.current.appendChild(renderer.domElement);

    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect =
        mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(
        mountRef.current.clientWidth,
        mountRef.current.clientHeight,
      );
    };
    window.addEventListener("resize", handleResize);

    // Build scene
    createLights(scene);
    createFloor(scene);
    const doorPortals = createDoors(scene);

    const rackRegistry = new Map<string, RackData>();
    const {createRacks} = createRackBuilder(rackRegistry);
    const racksGroup = createRacks(scene);

    // Status Sensor / Panel Seleksi
    let selectedRackName: string | null = null;
    let selectedSensorKey: SensorKey | null = null;

    function refreshPanel() {
      const panelEl = panelRef.current;
      if (!panelEl) return;

      const rack = selectedRackName
        ? rackRegistry.get(selectedRackName)
        : undefined;
      if (!rack) {
        panelEl.style.display = "none";
        return;
      }

      const keysToShow = selectedSensorKey
        ? [selectedSensorKey]
        : ALL_SENSOR_KEYS;
      const rows = keysToShow
        .map((key) => renderSensorRow(key, rack.sensors[key]))
        .join("");

      panelEl.innerHTML = `
        <div style="font-weight:700;margin-bottom:5px;color:#111;font-size:12.5px;">${selectedRackName}</div>
        ${rows}
        <div style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(0,0,0,0.08);color:#888;font-size:10px;">${PANEL_FOOTNOTE}</div>
      `;
      panelEl.style.display = "block";
    }

    function applySensorStatus(
      sensor: SensorEntry,
      status: SensorStatus,
      reading: SensorReading,
    ) {
      sensor.status = status;
      sensor.temp = reading.temperature;
      sensor.humidity = reading.humidity;

      const colorHex = STATUS_COLORS[status] ?? STATUS_COLORS.offline;
      sensor.led.material.color.setHex(colorHex);
      sensor.zone.material.color.setHex(colorHex);
      sensor.zone.material.opacity = status === "offline" ? 0.08 : 0.22;

      drawTempLabel(
        sensor.tempLabel,
        formatTemperature(sensor.temp),
        formatHumidity(sensor.humidity),
        colorHex,
      );

      if (selectedRackName === sensor._rackName) refreshPanel();
    }

    // Update ketiga sensor (top/middle/bottom) satu rack sekaligus dari satu set bacaan.
    function updateRackTemperature(rackName: string, readings: RackReadings) {
      const rack = rackRegistry.get(rackName);
      if (!rack) return;
      for (const key of ALL_SENSOR_KEYS) {
        const reading = readings[key];
        applySensorStatus(
          rack.sensors[key],
          tempToStatus(reading.temperature) as SensorStatus,
          reading,
        );
      }
    }

    // Fetch Data Suhu dan Humidity
    async function fetchAndApplyOverview() {
      try {
        const res = await fetch(`${API_BASE}/temperatures/overview`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: OverviewResponse = await res.json();
        const items: OverviewItem[] = Array.isArray(json?.data)
          ? json.data.map(mapOverviewItem)
          : [];

        const nameByUpper = new Map(
          Array.from(rackRegistry.keys()).map((n) => [n.toUpperCase(), n]),
        );

        for (const item of items) {
          const matchedName = nameByUpper.get(String(item.rack).toUpperCase());
          if (!matchedName) continue;
          updateRackTemperature(matchedName, toRackReadings(item));
        }

        if (!disposed) {
          setStatus("live");
          setLastUpdated(new Date());
        }
      } catch (err) {
        console.error("Gagal mengambil data suhu:", err);
        if (!disposed) setStatus("error");
      }
    }

    // Controls dan Pergerakan
    const controls = new PointerLockControls(camera, renderer.domElement);
    const blockerEl = blockerRef.current;
    const crosshairEl = crosshairRef.current;

    const handleBlockerClick = () => controls.lock();
    const handleLock = () => {
      if (blockerEl) blockerEl.style.display = "none";
      if (crosshairEl) crosshairEl.style.display = "block";
    };
    const handleUnlock = () => {
      if (blockerEl) blockerEl.style.display = "flex";
      if (crosshairEl) crosshairEl.style.display = "none";
    };

    blockerEl?.addEventListener("click", handleBlockerClick);
    controls.addEventListener("lock", handleLock);
    controls.addEventListener("unlock", handleUnlock);

    const move: MovementState = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      up: false,
      down: false,
    };
    let flyMode = false;

    function toggleFlyMode() {
      flyMode = !flyMode;
      if (modeLabelRef.current) {
        modeLabelRef.current.textContent = flyMode
          ? "Mode: Free Look (terbang)"
          : "Mode: Berjalan";
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const moveField = MOVE_KEY_MAP[e.code];
      if (moveField) {
        move[moveField] = true;
        return;
      }
      switch (e.code) {
        case "Space":
          move.up = true;
          e.preventDefault();
          break;
        case "ShiftLeft":
        case "ShiftRight":
          move.down = true;
          break;
        case "KeyF":
          toggleFlyMode();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const moveField = MOVE_KEY_MAP[e.code];
      if (moveField) {
        move[moveField] = false;
        return;
      }
      switch (e.code) {
        case "Space":
          move.up = false;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          move.down = false;
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);

    const clamp = (v: number, min: number, max: number) =>
      Math.max(min, Math.min(max, v));
    const _fwd = new THREE.Vector3();
    const _right = new THREE.Vector3();

    function updateMovement(delta: number) {
      const obj = controls.object;

      if (flyMode) {
        const step = FLY_SPEED * delta;
        camera.getWorldDirection(_fwd);
        _right.crossVectors(_fwd, camera.up).normalize();

        if (move.forward) obj.position.addScaledVector(_fwd, step);
        if (move.backward) obj.position.addScaledVector(_fwd, -step);
        if (move.right) obj.position.addScaledVector(_right, step);
        if (move.left) obj.position.addScaledVector(_right, -step);
        if (move.up) obj.position.y += step;
        if (move.down) obj.position.y -= step;

        obj.position.x = clamp(obj.position.x, -FLY_BOUNDS_X, FLY_BOUNDS_X);
        obj.position.y = clamp(
          obj.position.y,
          FLY_BOUNDS_Y[0],
          FLY_BOUNDS_Y[1],
        );
        obj.position.z = clamp(
          obj.position.z,
          FRONT_DOOR_Z - FLY_BOUNDS_Z_BUFFER,
          BACK_DOOR_Z + FLY_BOUNDS_Z_BUFFER,
        );
      } else {
        const step = WALK_SPEED * delta;
        if (move.forward) controls.moveForward(step);
        if (move.backward) controls.moveForward(-step);
        if (move.right) controls.moveRight(step);
        if (move.left) controls.moveRight(-step);

        obj.position.x = clamp(
          obj.position.x,
          -CORRIDOR_HALF + WALK_EDGE_PADDING,
          CORRIDOR_HALF - WALK_EDGE_PADDING,
        );
        obj.position.z = clamp(
          obj.position.z,
          FRONT_DOOR_Z - WALK_DOOR_BUFFER,
          BACK_DOOR_Z + WALK_DOOR_BUFFER,
        );
        obj.position.y = EYE_HEIGHT;
      }
    }

    // Raycasting / Interaksi Klik
    const raycaster = new THREE.Raycaster();

    function onSceneClick() {
      if (!controls.isLocked) {
        controls.lock();
        return;
      }

      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = raycaster.intersectObject(racksGroup, true);

      if (hits.length === 0) {
        selectedRackName = null;
        selectedSensorKey = null;
        refreshPanel();
        return;
      }

      const hitObject = hits[0].object;
      if (hitObject.userData?.isSensorLed) {
        selectedRackName = hitObject.userData.rackName as string;
        selectedSensorKey = hitObject.userData.sensorKey as SensorKey;
      } else {
        let parent: THREE.Object3D | null = hitObject;
        while (parent && !parent.userData?.name) parent = parent.parent;
        if (!parent) return;
        selectedRackName = parent.userData.name as string;
        selectedSensorKey = null;
      }
      refreshPanel();
    }
    renderer.domElement.addEventListener("click", onSceneClick);

    // Animation Loop
    const clock = new THREE.Clock();
    let rafId = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.1);
      if (controls.isLocked) updateMovement(delta);
      updateDoors(doorPortals, camera.position.z);
      renderer.render(scene, camera);
    }
    animate();

    fetchAndApplyOverview();
    const pollId = setInterval(fetchAndApplyOverview, POLL_INTERVAL_MS);

    // Cleanup
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearInterval(pollId);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keyup", handleKeyUp);
      blockerEl?.removeEventListener("click", handleBlockerClick);
      renderer.domElement.removeEventListener("click", onSceneClick);
      controls.removeEventListener("lock", handleLock);
      controls.removeEventListener("unlock", handleUnlock);
      controls.dispose();
      renderer.dispose();
      if (
        mountRef.current &&
        renderer.domElement.parentNode === mountRef.current
      ) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div style={{position: "relative", width: "100%", height: "100vh"}}>
      <div ref={mountRef} style={{width: "100%", height: "100%"}} />
      <UIOverlay
        blockerRef={blockerRef}
        instructionsRef={instructionsRef}
        crosshairRef={crosshairRef}
        panelRef={panelRef}
        modeLabelRef={modeLabelRef}
        status={status}
        lastUpdated={lastUpdated}
      />
    </div>
  );
}
