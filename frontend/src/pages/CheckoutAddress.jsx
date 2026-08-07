import { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router";

export default function CheckoutAddress() {
    const userId = localStorage.getItem("userId");
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get("edit");

    const [addresses, setAddresses] = useState([]);
    const [selectedId, setSelectedId] = useState(null);

    const [form , setForm] = useState({
        fullName:"",
        phone:"",
        addressLine: "",
        city: "",
        state: "",
        pincode: ""
    });

    useEffect(() => {
        if (!userId) {
            navigate('/login');
            return;
        }
        const load = async () => {
            try {
                const res = await api.get('/address');
                setAddresses(res.data);
                const stored = localStorage.getItem('selectedAddressId');
                if (stored) setSelectedId(stored);

                if (editId) {
                    const address = res.data.find(addr => addr._id === editId);
                    if (address) {
                        setForm({
                            fullName: address.fullName,
                            phone: address.phone,
                            addressLine: address.addressLine,
                            city: address.city,
                            state: address.state,
                            pincode: address.pincode
                        });
                    }
                }
            } catch (error) {
                if (error.response?.status === 401) {
                    navigate('/login');
                }
            }
        };

        load();
    }, [editId, userId, navigate]);

    const deleteAddress = async (id) => {
        if (!confirm('Are you sure you want to delete this address?')) return;
        try {
            await api.delete(`/address/delete/${id}`);
            const remaining = addresses.filter(a => a._id !== id);
            setAddresses(remaining);
            if (selectedId === id) {
                localStorage.removeItem('selectedAddressId');
                setSelectedId(null);
            }
        } catch (error) {
            if (error.response?.status === 401) navigate('/login');
            else alert('Error deleting address');
        }
    };

    const handleSelect = (id) => {
        setSelectedId(id);
        localStorage.setItem('selectedAddressId', id);
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    const saveOrUpdateAddress = async (e) => {
        try {
            if (editId) {
                await api.put(`/address/update/${editId}`, form);
            } else {
                await api.post("/address/add", {
                    ...form,
                    userId,
                });
            }
            navigate("/checkout");
        } catch (error) {
            if (error.response?.status === 401) {
                navigate('/login');
            } else {
                alert('Error saving address');
            }
        }
    }

    return(
        <div className="max-w-xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-4">{editId ? "Edit Delivery Address" : "Delivery Address"}</h1>
            {/* Existing addresses list */}
            {addresses.length > 0 && (
                <div className="mb-6">
                    <h2 className="font-semibold mb-2">Your Saved Addresses</h2>
                    <div className="space-y-3">
                        {addresses.map(addr => (
                            <div key={addr._id} className="border p-3 rounded flex justify-between items-center">
                                <label className="flex-1 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="address"
                                        checked={selectedId === addr._id}
                                        onChange={() => handleSelect(addr._id)}
                                        className="mr-2"
                                    />
                                    <strong>{addr.fullName}</strong>
                                    <p className="text-sm">{addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}</p>
                                    <p className="text-sm">📞 {addr.phone}</p>
                                </label>
                                <div className="flex space-x-2">
                                    <button onClick={() => navigate(`/checkout-address?edit=${addr._id}`)} className="bg-blue-500 text-white px-3 py-1 rounded text-sm">Edit</button>
                                    <button onClick={() => deleteAddress(addr._id)} className="bg-red-500 text-white px-3 py-1 rounded text-sm">Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {
                Object.keys(form).map((key) => (
                    <input 
                        key={key}
                        name = {key}
                        placeholder={key}
                        value={form[key]}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded mb-4"
                    />
                ))
            }
            <button
                onClick={saveOrUpdateAddress}
                className="w-full bg-blue-500 text-white p-2 rounded"
            >
                {editId ? "Update Address" : "Save Address"}
            </button>
            <button
                onClick={() => navigate('/checkout')}
                className="w-full mt-3 bg-green-600 text-white p-2 rounded"
            >
                Go To Checkout
            </button>
        </div>
    )
}