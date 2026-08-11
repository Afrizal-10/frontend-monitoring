export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface TemperatureData {
  id: string;
  rack: string;
  packet: string;
  top: number;
  middle: number;
  bottom: number;
}

export interface TemperatureStatus {
  status: "Normal" | "Warning" | "Critical";
  color: "green" | "yellow" | "red";
  message: string;
}

export interface HumidityStatus {
  status: "Normal" | "Warning" | "Critical";
  color: "green" | "yellow" | "red";
  message: string;
}

export interface Rack {
  rack: string;
  packet: number;

  // Temperature
  topTemperature: number;
  middleTemperature: number;
  bottomTemperature: number;

  // Humidity
  topHumidity: number;
  middleHumidity: number;
  bottomHumidity: number;

  updatedAt: string;

  // Status keseluruhan rack
  temperatureStatus: TemperatureStatus;
  humidityStatus: HumidityStatus;

  // Status masing-masing sensor temperature
  topTemperatureStatus: TemperatureStatus;
  middleTemperatureStatus: TemperatureStatus;
  bottomTemperatureStatus: TemperatureStatus;

  // Status masing-masing sensor humidity
  topHumidityStatus: HumidityStatus;
  middleHumidityStatus: HumidityStatus;
  bottomHumidityStatus: HumidityStatus;
}

export interface History {
  id: string;
  rack: string;
  packet: number;
  top: number;
  middle: number;
  bottom: number;
  createdAt: string;
}
