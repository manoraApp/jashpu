import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function Cart() {
  const userId = localStorage.getItem("userId");
  const [cart, setCart] = useState(null);
  const navigate = useNavigate();

  // Load cart data
  const loadCart = async () => {
    if (!userId) return;
    try {
      const res = await api.get(`/cart/${userId}`);
      setCart(res.data || { items: [] });
    } catch (err) {
      console.error("Error loading cart:", err);
      setCart({ items: [] });
    }
  };

  useEffect(() => {
    loadCart();

    const handler = () => loadCart();
    window.addEventListener("cartUpdated", handler);
    return () => window.removeEventListener("cartUpdated", handler);
    // intentionally only watching userId for changes
  }, [userId]);

  const removeItem = async ({ productId, itemId }) => {
    try {
      await api.post(`/cart/remove`, { userId, productId, itemId });
    } catch (err) {
      console.error("Error removing item:", err);
    }
    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // Update item quantity
  const updateQty = async (productId, quantity) => {
    if (quantity === 0) {
      await removeItem({ productId });
      return;
    }

    try {
      await api.post(`/cart/update`, { userId, productId, quantity });
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
    loadCart();
    window.dispatchEvent(new Event("cartUpdated"));
  };

  if (!cart) {
    return <div>Loading...</div>;
  }

  const total = (cart.items || []).reduce((sum, item) => {
    const price = item?.productId?.price ?? 0;
    const qty = item?.quantity ?? 0;
    return sum + price * qty;
  }, 0);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>

      {(!cart.items || cart.items.length === 0) ? (
        <div>Your cart is empty.</div>
      ) : (
        <div className="space-y-4">
          {cart.items.map((item) => {
            const prod = item.productId;
            const key = item._id || prod?._id;
            return (
              <div
                key={key}
                className="flex items-center justify-between p-4 border rounded"
              >
                <div className="flex items-center gap-4">
                  {prod?.image ? (
                    <img
                      src={prod.image}
                      alt={prod.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded text-sm text-gray-500">No image</div>
                  )}
                  <div>
                    <h2 className="text-lg font-semibold">
                      {prod ? prod.title : "Product removed"}
                    </h2>
                    <p className="text-gray-600">
                      {prod ? `$${prod.price.toFixed(2)}` : "—"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQty(prod?._id, item.quantity - 1)}
                    className="px-2 py-1 bg-gray-200 rounded"
                    disabled={!prod}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQty(prod?._id, item.quantity + 1)}
                    className="px-2 py-1 bg-gray-200 rounded"
                    disabled={!prod}
                  >
                    +
                  </button>
                </div>
                <div>
                  <p className="font-semibold">
                    {prod ? `$${(prod.price * item.quantity).toFixed(2)}` : "—"}
                  </p>
                </div>
                <button
                  onClick={() => removeItem({ productId: prod?._id, itemId: item._id })}
                  className="text-red-500"
                  disabled={!prod && !item._id}
                >
                  Remove
                </button>
              </div>
            );
          })}

          <div className="text-right mt-4">
            <h2 className="text-xl font-bold">Total: ${total.toFixed(2)}</h2>
          </div>
          <button onClick={()=> navigate("/checkout-address")} className="w-full bg-blue-500 text-white p-2 rounded">
            Proceed to Checkout
          </button>
        </div>
      )}
    </div>
  );
}
