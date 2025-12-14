"use client";

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData,
} from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend);

const ChartComponent = (props: any) => {
  const orders = props.orders;

  const [chartData, setChartData] = useState<ChartData<"line">>({
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Revenue",
        data: [0, 0, 0, 0, 0, 0, 0],
        borderColor: "red",
        backgroundColor: "rgba(255, 99, 132, 0.5)",
        pointStyle: "rectRounded",
        pointRadius: 10,
        pointHoverRadius: 15,
      },
    ],
  });

  useEffect(() => {
    const fetchWeeklyRevenue = async () => {
      const today = new Date();
      const lastWeek = new Date();
      lastWeek.setDate(today.getDate() - 6);

      const lastWeekMs = lastWeek.getTime();

      const snap = orders.filter((o: any) => {
        if (!o.createdAt) return false;
        return o.createdAt >= lastWeekMs;
      });

      const dailyRevenue: Record<string, number> = {
        Mon: 0,
        Tue: 0,
        Wed: 0,
        Thu: 0,
        Fri: 0,
        Sat: 0,
        Sun: 0,
      };

      snap.forEach((order: any) => {
        const date = new Date(order.createdAt); 
        const day = date.toLocaleDateString("en-US", { weekday: "short" }); 

        if (dailyRevenue[day] !== undefined) {
          dailyRevenue[day] += Number(order.total) ?? 0;
        }
      });

      setChartData({
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
          {
            label: "Revenue",
            data: [
              dailyRevenue.Mon,
              dailyRevenue.Tue,
              dailyRevenue.Wed,
              dailyRevenue.Thu,
              dailyRevenue.Fri,
              dailyRevenue.Sat,
              dailyRevenue.Sun,
            ],
            borderColor: "red",
            backgroundColor: "rgba(255, 99, 132, 0.5)",
            pointStyle: "rectRounded",
            pointRadius: 10,
            pointHoverRadius: 15,
          },
        ],
      });
    };

    fetchWeeklyRevenue();
  }, [orders]);

  const options: ChartOptions<"line"> = {
    responsive: true,
    plugins: {
      title: { display: false },
      legend: { display: false },
    },
    scales: {
      x: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,0.2)" } },
      y: { ticks: { color: "white" }, grid: { color: "rgba(255,255,255,0.2)" } },
    },
  };

  return (
    <div className="w-[80vw] mx-auto my-10">
      <h1 className="text-4xl font-bold px-8 underline mb-5">Weekly Revenue</h1>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default ChartComponent;
