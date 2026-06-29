export interface ChartPoint {
  x: number;
  y: number;
}

export interface BankCurve {
  bankName: string;
  logo?: string;
  color: string;
  points: ChartPoint[];
}

export interface ProgressiveLineChartProps {
  curves: BankCurve[];

  height?: number;
}