import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import type {
  ProgressiveLineChartProps,
} from "./types";

import "./ProgressiveLineChart.css";

export default function ProgressiveLineChart({
  curves,
  height = 420,
}: ProgressiveLineChartProps) {

  // Empty state
  if (curves.length === 0) {
    return (
      <div className="chart-empty">
        Select a bank to start comparison
      </div>
    );
  }

  /*
      Merge all bank datasets into a single
      Recharts-compatible array.
  */

  const mergedData = curves[0].points.map((point, index) => {

    const row: Record<string, number> = {
      month: point.x,
    };

    curves.forEach((curve) => {
      row[curve.bankName] = curve.points[index].y;
    });

    return row;
  });

  return (

    <div className="chart-wrapper">

      {/* ---------- Legend ---------- */}

      <div className="chart-legend">

        {curves.map((curve) => (

          <div
            key={curve.bankName}
            className="legend-item"
          >

            <span
              className="legend-color"
              style={{
                background: curve.color,
              }}
            />

            {

              curve.logo && (

                <img
                  src={curve.logo}
                  alt={curve.bankName}
                  className="legend-logo"
                />

              )

            }

            <span className="legend-text">

              {curve.bankName}

            </span>

          </div>

        ))}

      </div>

      {/* ---------- Chart ---------- */}

      <ResponsiveContainer
        width="100%"
        height={height}
      >

        <LineChart
          data={mergedData}
          margin={{
            top: 20,
            right: 20,
            left: 10,
            bottom: 10,
          }}
        >

          <CartesianGrid
            strokeDasharray="4 4"
          />

          <XAxis
            dataKey="month"
            label={{
              value: "Months",
              position: "insideBottom",
              dy: 12,
            }}
          />

          <YAxis
            tickFormatter={(value) =>
              `₹${Math.round(value / 1000)}k`
            }
          />

          <Tooltip />

          {

            curves.map((curve) => (

              <Line

                key={curve.bankName}

                type="basis"

                dataKey={curve.bankName}

                stroke={curve.color}

                strokeWidth={3}

                dot={false}

                animationDuration={1000}

                animationEasing="ease"

              />

            ))

          }

        </LineChart>

      </ResponsiveContainer>

    </div>

  );

}