export type KundliChartStatus = "ready" | "pending_engine";

export type KundliGenerateRequest = {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  birthPlace: {
    label: string;
    latitude: number;
    longitude: number;
  };
};

export type KundliChart = {
  lagna: string;
  moonSign: string;
  birthPlace: string;
  sunSign?: string;
  nakshatra?: string;
  currentDasha?: string;
  dashas?: string[];
};

export type KundliGenerateResponse = {
  status: KundliChartStatus;
  message: string;
  chart: KundliChart;
};
