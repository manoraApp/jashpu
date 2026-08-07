import { useEffect, useState } from "react";
import api from "../api/axios";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const response = await api.get("/order");
      setOrders(response.data);
    } catch (error) {
      console.error("Error loading orders:", error);
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        setErrorMsg("Access denied. Please login as an admin.");
      } else {
        setErrorMsg("Error loading orders. Check console for details.");
      }
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/order/${orderId}`, { status });
      loadOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="max-w-6xl mx-auto mt-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Customer Orders</h2>
      </div>

      {loading ? (
        <p className="text-gray-600">Loading orders...</p>
      ) : errorMsg ? (
        <p className="text-red-600">{errorMsg}</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-600">No orders found.</p>
      ) : (
        <div className="overflow-x-auto bg-white shadow rounded">
          <table className="w-full table-auto border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="border border-gray-200 px-4 py-2">Order ID</th>
                <th className="border border-gray-200 px-4 py-2">Customer</th>
                <th className="border border-gray-200 px-4 py-2">Mobile No</th>
                <th className="border border-gray-200 px-4 py-2">Total</th>
                <th className="border border-gray-200 px-4 py-2">Status</th>
                <th className="border border-gray-200 px-4 py-2">Items</th>
                <th className="border border-gray-200 px-4 py-2">Placed At</th>
                <th className="border border-gray-200 px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-gray-200">
                  <td className="border border-gray-200 px-4 py-2 font-medium">{order._id}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    {order.userId?.name || order.userId?.email || "Unknown"}
                  </td>
                  <td className="border border-gray-200 px-4 py-2">{order.address?.phone || "N/A"}</td>
                  <td className="border border-gray-200 px-4 py-2">₹{order.totalAmount}</td>
                  <td className="border border-gray-200 px-4 py-2">{order.status}</td>
                  <td className="border border-gray-200 px-4 py-2">{order.items.length}</td>
                  <td className="border border-gray-200 px-4 py-2">{new Date(order.createdAt).toLocaleString()}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    {order.status === "Delivered" ? (
                      <button
                        onClick={() => updateOrderStatus(order._id, "Completed")}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Mark Completed
                      </button>
                    ) : order.status === "Cancelled" || order.status === "Completed" ? (
                      <span className="text-gray-600">{order.status}</span>
                    ) : (
                      <button
                        onClick={() => updateOrderStatus(order._id, "Delivered")}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
