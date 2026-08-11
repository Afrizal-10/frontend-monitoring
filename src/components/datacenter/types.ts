import type {BufferGeometry, Mesh, MeshBasicMaterial} from "three";
import type {TempLabel} from "./utils/labels";

export type TemperatureStatus = "normal" | "warning" | "critical" | "offline";

export type SensorKey = "top" | "middle" | "bottom";

type StatusMesh = Mesh<BufferGeometry, MeshBasicMaterial>;

export type OverviewItem = {
  rack: string;
  top: number | null;
  middle: number | null;
  bottom: number | null;
  topHumidity: number | null;
  middleHumidity: number | null;
  bottomHumidity: number | null;
};

export type ConnectionStatus = "connecting" | "live" | "error";

export type SensorData = {
  led: StatusMesh;
  zone: StatusMesh;
  status: TemperatureStatus;
  temp: number | null;
  humidity: number | null;
  _rackName: string;
  tempLabel: TempLabel;
};

export type RackData = {
  name: string;
  sensors: Record<SensorKey, SensorData>;
};
