import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export default function Checkout() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [cart, setCart] = useState(null);

  // Load cart + addresses
  useEffect(() => {
    if (!userId) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        const cartRes = await api.get(`/cart/${userId}`);
        setCart(cartRes.data);

        const addressRes = await api.get(`/address`);
        setAddresses(addressRes.data);
        const saved = localStorage.getItem('selectedAddressId');
        if (saved) {
          const found = addressRes.data.find(a => a._id === saved);
          setSelectedAddress(found || addressRes.data[0]);
        } else {
          setSelectedAddress(addressRes.data[0]);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          navigate('/login');
        } else {
          console.error('Error loading data:', error);
        }
      }
    };

    loadData();
  }, []);

  const deleteAddress = async (id) => {
    if (confirm("Are you sure you want to delete this address?")) {
      try {
        await api.delete(`/address/delete/${id}`);
        const remaining = addresses.filter(addr => addr._id !== id);
        setAddresses(remaining);
        if (selectedAddress?._id === id) {
          localStorage.removeItem('selectedAddressId');
          setSelectedAddress(remaining.length > 0 ? remaining[0] : null);
        }
      } catch (error) {
        if (error.response?.status === 401) {
          navigate('/login');
        } else {
          alert('Error deleting address');
        }
      }
    }
  };

  if (!cart) return <div className="p-6">Loading...</div>;

  const total = (cart.items || []).reduce((sum, item) => {
    const price = item?.productId?.price ?? item?.price ?? 0;
    const qty = item?.quantity ?? 0;
    return sum + price * qty;
  }, 0);

  // ✅ PLACE ORDER + CLEAR CART
  const placeOrder = async () => {
    if (!selectedAddress) {
      alert("Please select address");
      return;
    }

    const itemsToOrder = (cart.items || []).filter(item => item.productId && item.productId._id);

    if (itemsToOrder.length === 0) {
      alert('Your cart has no valid products to order. Please update your cart.');
      return;
    }

    const orderData = {
      userId,
      items: itemsToOrder.map(item => ({
        productId: item.productId._id,
        quantity: item.quantity,
        price: item.productId.price ?? item.price ?? 0
      })),
      address: selectedAddress,
      totalAmount: total
    };

    try {
      const res = await api.post("/order", orderData);

      // Clear cart after placing order
      await api.post("/cart/clear", { userId });

      navigate(`/order-success/${res.data._id}`);
    } catch (error) {
      console.error('Place order failed:', error);
      const msg = error.response?.data?.message || 'Failed to place order.';
      alert(msg);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>

      {/* Address Selection */}
      <h2 className="font-semibold mb-2">Select Delivery Address</h2>

      <div className="space-y-3">
        {addresses.map((addr) => (
          <div key={addr._id} className="border p-3 rounded flex justify-between items-center">
            <label className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="address"
                checked={selectedAddress?._id === addr._id}
                onChange={() => setSelectedAddress(addr)}
                className="mr-2"
              />
              <strong>{addr.fullName}</strong>
              <p className="text-sm">
                {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
              </p>
              <p className="text-sm">📞 {addr.phone}</p>
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => navigate(`/checkout-address?edit=${addr._id}`)}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => deleteAddress(addr._id)}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <h2 className="font-semibold mt-6 mb-2">Order Summary</h2>
      <p className="text-lg font-bold">Total: ₹{total}</p>

      <button
        onClick={placeOrder}
        className="mt-6 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
      >
        Place Order (COD)
      </button>
    </div>
  );
}
