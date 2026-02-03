import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;

    api.get("/orders/")
      .then(res => setOrders(res.data || []))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <div className="p-6 text-foreground">Please login to see your orders</div>;
  }

  if (loading) {
    return <div className="p-6 text-foreground">Loading orders...</div>;
  }

  if (!orders.length) {
    return <div className="p-6 text-foreground">No orders found</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold text-foreground">My Orders</h1>

      {orders.map(order => (
        <div key={order.id} className="border border-border rounded-xl p-4 bg-card">
          <div className="font-semibold text-foreground">
            Order #{order.id}
          </div>
          <div className="text-sm text-muted-foreground">
            ₹{order.total_amount} • {order.status}
          </div>
        </div>
      ))}
    </div>
  );
}
