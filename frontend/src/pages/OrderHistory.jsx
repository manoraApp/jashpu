import { useEffect, useState } from "react";
import api from "../api/axios";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const userId = localStorage.getItem("userId");

  const loadOrders = async () => {
    try {
      const response = await api.get(`/order/user/${userId}`);
      setOrders(response.data);
    } catch (error) {
      console.error("Error loading orders:", error);
    }
  };

  const handleCancel = async (orderId) => {
    try {
      await api.put(`/order/${orderId}`, { status: "Cancelled" });
      loadOrders();
    } catch (error) {
      console.error("Error cancelling order:", error);
    }
  };

  useEffect(() => {
    if (userId) {
      loadOrders();
    }
  }, [userId]);

  return (
    <div className="max-w-6xl mx-auto mt-10 p-6">
      <h1 className="text-3xl font-bold mb-6">Your Order History</h1>

      {orders.length === 0 ? (
        <p className="text-gray-600 text-center py-8">No orders found. Start shopping to see your order history!</p>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Order #{order._id.slice(-8)}</h2>
                  <p className="text-gray-600">Placed on: {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600">₹{order.totalAmount}</p>
                  <p className={`text-sm font-medium ${
                    order.status === 'Placed' ? 'text-blue-600' :
                    order.status === 'Shipped' ? 'text-orange-600' :
                    order.status === 'Delivered' ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {order.status}
                  </p>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <h3 className="font-semibold mb-2">Delivery Address:</h3>
                <p className="text-sm">
                  <strong>{order.address?.fullName ?? "-"}</strong><br />
                  {order.address?.addressLine ?? ""}
                  {order.address?.addressLine ? <br /> : null}
                  {order.address?.city ?? ""}{order.address?.city ? ", " : ""}{order.address?.state ?? ""}{order.address?.pincode ? ` - ${order.address.pincode}` : ""}
                  {order.address?.city || order.address?.state || order.address?.pincode ? <br /> : null}
                  {order.address?.phone ? `📞 ${order.address.phone}` : null}
                </p>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="font-semibold mb-3">Items Ordered:</h3>
                <div className="space-y-2">
                  {order.items.map((item, index) => {
                    const prod = item.productId;
                    const displayPrice = (item.price ?? prod?.price ?? 0) * (item.quantity ?? 0);
                    const key = item._id || prod?._id || index;
                    return (
                      <div key={key} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                        <div className="flex items-center gap-3">
                          {prod?.image ? (
                            <img
                              src={prod.image}
                              alt={prod.title}
                              className="w-12 h-12 object-cover rounded"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xs text-gray-500">No image</div>
                          )}
                          <div>
                            <p className="font-medium">{prod?.title ?? "Product removed"}</p>
                            <p className="text-sm text-gray-600">Quantity: {item.quantity ?? 0}</p>
                          </div>
                        </div>
                        <p className="font-semibold">₹{displayPrice}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {order.status !== "Delivered" && order.status !== "Cancelled" && order.status !== "Completed" ? (
                <div className="mt-4 flex justify-end">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCancel(order._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                      Cancel
                    </button>
                    <a href={`/order/${order._id}`} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">View</a>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}