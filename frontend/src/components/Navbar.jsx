import {Link, useNavigate, useSearchParams} from "react-router";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Navbar() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
    const [category, setCategory] = useState(searchParams.get("category") || "");
    const [cartCount, setCartCount] = useState(0);
    const userId = localStorage.getItem("userId");
    const role = localStorage.getItem("role");
    const userName = localStorage.getItem("userName");

    useEffect(() => {
        const loadCart = async () => {
            if (!userId) return setCartCount(0);

            try {
                const res = await api.get(`/cart/${userId}`);
                const cartData = res.data || { items: [] };
                const total = (cartData.items || []).reduce(
                    (sum,item) => sum + (item.quantity || 0), 0
                );
                setCartCount(total);
            } catch (err) {
                console.error('Error loading cart count', err);
                setCartCount(0);
            }
        }
        loadCart();
        window.addEventListener("cartUpdated", loadCart);
        
        return () => {
            window.removeEventListener("cartUpdated", loadCart);
        }
    }, [userId]);

    useEffect(() => {
        setSearchQuery(searchParams.get("search") || "");
        setCategory(searchParams.get("category") || "");
    }, [searchParams]);

    const setQueryParams = (newSearch, newCategory) => {
        const params = {};
        if (newSearch) params.search = newSearch;
        if (newCategory) params.category = newCategory;
        setSearchParams(params, { replace: true });
        const queryString = Object.keys(params)
            .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join("&");
        navigate(`/${queryString ? `?${queryString}` : ""}`, { replace: true });
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        setQueryParams(value, category);
    };

    const handleCategoryChange = (e) => {
        const value = e.target.value;
        setCategory(value);
        setQueryParams(searchQuery, value);
    };

    const logout = () => {
        localStorage.clear();
        setCartCount(0);
        navigate("/login");
    }

    return (
        <nav className="sticky top-0 z-50 flex flex-col md:flex-row md:items-center justify-between p-4 shadow bg-blue-600 text-white gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <Link to="/" className="font-bold text-xl">ManoraApp</Link>
                <input
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search products..."
                    className="w-full sm:w-80 px-3 py-2 rounded border border-white/30 bg-blue-500 text-white placeholder-white/80"
                />
                <select
                    value={category}
                    onChange={handleCategoryChange}
                    className="w-full sm:w-52 px-3 py-2 rounded border border-white/30 bg-blue-500 text-white"
                >
                    <option value="">All Categories</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Mobiles">Mobiles</option>
                    <option value="Tablets">Tablets</option>
                </select>
            </div>

            <div className="flex gap-4 items-center">
                <Link to="/cart" className="relative text-xl">
                 🛒
                 {
                    cartCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-1 rounded">
                            {cartCount}
                        </span>
                    )
                 }
                </Link>

                {
                    !userId ?(
                        <>
                            <Link to="/login" className="text-lg ">Login</Link>
                            <Link to="/signup" className="text-lg">Signup</Link>
                        </>
                    ) : (
                        <>
                            <span className="text-lg font-semibold">Welcome, {userName}</span>
                            {role === 'admin' && (
                                <>
                                    <Link to="/admin/products" className="text-lg">Admin Products</Link>
                                    <Link to="/admin/orders" className="text-lg">Admin Orders</Link>
                                </>
                            )}
                            <Link to="/order-history" className="text-lg">My Orders</Link>
                            <button onClick={logout} className="text-lg">Logout</button>
                        </>
                    )
                }
            </div>
        </nav>
    )
}