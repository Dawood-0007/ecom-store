"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
} from "@/components/ui/select";

const MainDisplay = (props: any) => {
  const orders = props.orders;
  const [period, setPeriod] = useState("week");
  const [totalSales, setTotalSales] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    if (!orders || orders.length === 0) return;

    const now = new Date();

    const filtered = orders.filter((order: any) => {
      if (!order.createdAt) return false;

      let date: Date;

      if (typeof order.createdAt === "number") {
        date = new Date(order.createdAt);
      } else if (order.createdAt?.seconds) {
        date = new Date(order.createdAt.seconds * 1000);
      } else {
        date = new Date(order.createdAt);
      }

      if (isNaN(date.getTime())) {
        console.warn("Invalid createdAt:", order.createdAt);
        return false;
      }

      if (period === "day") {
        return (
          date.getDate() === now.getDate() &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (period === "week") {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return date >= oneWeekAgo;
      }

      if (period === "month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      return true;
    });

    const sales = filtered.reduce(
      (sum: number, o: any) => sum + (Number(o.total) || 0),
      0
    );

    const users = new Set(filtered.map((o: any) => o.userEmail)).size;

    setTotalSales(sales);
    setTotalUsers(users);
  }, [period, orders]);

  return (
    <div className="w-[75vw] mx-auto my-10 text-white flex justify-between items-center">
      <div className="px-5">
        <Select defaultValue="week" onValueChange={(val) => setPeriod(val)}>
          <SelectTrigger className="w-[180px] text-white bg-black border border-neutral-700">
            <SelectValue placeholder="Select a Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className="text-white bg-black border border-neutral-800">
              <SelectLabel className="text-gray-300">Period</SelectLabel>
              <SelectItem value="day">This Day</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <div className="my-2">
          <h1 className="text-4xl font-bold">${totalSales}</h1>
          <p className="px-1 text-gray-300">Total Sales</p>
        </div>
      </div>

      <div className="my-2 mt-10">
        <h1 className="text-4xl font-bold">{totalUsers}</h1>
        <p className="px-1 text-gray-300">Total Users</p>
      </div>
    </div>
  );
};

export default MainDisplay;
