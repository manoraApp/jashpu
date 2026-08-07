import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import api from "../api/axios";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();

  const loadOrder = async () => {
    try {
      const res = await api.get(`/order/${id}`);
      setOrder(res.data);
    } catch (error) {
      console.error("Error loading order:", error);
    }
  };

  const handleCancel = async () => {
    try {
      await api.put(`/order/${id}`, { status: "Cancelled" });
      loadOrder();
    } catch (error) {
      console.error("Error cancelling order:", error);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  if (!order) return <div className="p-6">Loading order...</div>;

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm text-blue-600">← Back</button>
      <h1 className="text-2xl font-bold mb-4">Order Details — #{order._id.slice(-8)}</h1>

      <div className="border rounded-lg p-6 bg-white shadow-sm">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-gray-600">Placed on: {new Date(order.createdAt).toLocaleString()}</p>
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

        <div className="mb-4 p-3 bg-gray-50 rounded">
          <h3 className="font-semibold mb-2">Delivery Address:</h3>
          <p className="text-sm">
            <strong>{order.address.fullName}</strong><br />
            {order.address.addressLine}<br />
            {order.address.city}, {order.address.state} - {order.address.pincode}<br />
            📞 {order.address.phone}
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-3">Items Ordered:</h3>
          <div className="space-y-2">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center gap-3">
                  <img src={item.productId.image} alt={item.productId.title} className="w-16 h-16 object-cover rounded" />
                  <div>
                    <p className="font-medium">{item.productId.title}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-semibold">₹{item.price * item.quantity}</p>
              </div>
            ))}
          </div>
        </div>

        {order.status !== "Delivered" && order.status !== "Cancelled" && (
          <div className="mt-4 flex justify-end">
            <button onClick={handleCancel} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">Cancel Order</button>
          </div>
        )}
      </div>
    </div>
  );
}
