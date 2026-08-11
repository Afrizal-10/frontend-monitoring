export interface Summary {
  totalRack: number;
  latestTemperature: number;
  averageTemperature: number;
  totalData: number;
}

export interface TemperatureTrend {
  rack: string;
  time: string;
  top: number;
  middle: number;
  bottom: number;
}

export interface LatestTemperature {
  rack: string;
  top: number;
  middle: number;
  bottom: number;
}

export interface AverageRack {
  rack: string;
  average: number;
}

export interface Activity {
  rack: string;
  message: string;
  time: string;
}
