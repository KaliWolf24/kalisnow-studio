"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OrdersBoard } from "@/components/OrdersBoard";
import { listLocalOrders } from "@/lib/localOrders";
import type { StoredOrder } from "@/lib/types";

export function OrdersClient() {
  const [orders, setOrders] = useState<StoredOrder[]>([]);

  useEffect(() => {
    setOrders(listLocalOrders());
  }, []);

  return (
    <main className="orders-page">
      <header className="orders-head">
        <div>
          <p className="eyebrow">KaliSnow Studio</p>
          <h1>Studio orders</h1>
          <p>Project requests saved from the studios on this device.</p>
        </div>
        <Link className="ghost-link" href="/">
          Back to studios
        </Link>
      </header>
      <OrdersBoard orders={orders} />
    </main>
  );
}
