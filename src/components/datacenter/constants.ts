import {TemperatureStatus} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export const POLL_INTERVAL_MS = 4000;

export const RACK_WIDTH = 1.0;
export const RACK_GAP = 0.3;
export const RACK_SPACING = RACK_WIDTH + RACK_GAP;
export const RACK_DEPTH = 1.0;
export const RACK_HEIGHT = 2.4;
export const RACK_COUNT_PER_SIDE = 20;
export const CORRIDOR_HALF = 2.5;

export const START_Z = 4.0;
export const END_Z = START_Z + (RACK_COUNT_PER_SIDE - 1) * RACK_SPACING;
export const FRONT_DOOR_Z = START_Z - 2.5;
export const BACK_DOOR_Z = END_Z + 2.5;

export const STATUS_COLORS: Record<TemperatureStatus, number> = {
  normal: 0x2ecc71,
  warning: 0xf1c40f,
  critical: 0xe74c3c,
  offline: 0x8a8f98,
};
