import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useSearchParams } from "react-router-dom";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const search = searchParams.get("search") || "";

  const loadProducts = async () => {
    const res = await api.get(
      `/products?search=${search}&category=${category}`
    );
    setProducts(res.data);
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setCategory(value);
    const params = {};
    if (search) params.search = search;
    if (value) params.category = value;
    setSearchParams(params);
  };

  const loadLatestProducts = async () => {
    const res = await api.get(`/products`);
    setLatestProducts(res.data.slice(0, 8));
  };

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
  }, [searchParams]);

  useEffect(() => {
    loadProducts();
  }, [search, category]);

  useEffect(() => {
    loadLatestProducts();
  }, []);

  const addToCart = async (productId) => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please log in to add items to your cart.");
      return;
    }

    const res = await api.post(`/cart/add`, { userId, productId });

    // compute total item count (sum of quantities)
    const total = (res.data.cart.items || []).reduce(
      (sum, item) => sum + (item.quantity || 0),
      0
    );

    localStorage.setItem("cartCount", total);
    window.dispatchEvent(new Event("cartUpdated"));
  };
  return (
    <div className="container mx-auto p-4">

      {latestProducts.length > 0 && (
        <div className="mb-6 overflow-hidden rounded-lg bg-indigo-600 text-white shadow-sm">
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="font-semibold">Latest Products</span>
            <span className="text-sm text-indigo-100">New arrivals rolling now</span>
          </div>

          <div className="relative h-40 overflow-hidden">
            <style
              dangerouslySetInnerHTML={{
                __html: `@keyframes latestProductsMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`,
              }}
            />

            <div className="absolute inset-0 flex items-center whitespace-nowrap"
              style={{ animation: "latestProductsMarquee 18s linear infinite" }}
            >
              <div className="flex gap-6 pr-6">
                {[...latestProducts, ...latestProducts].map((product, idx) => (
                  <div
                    key={product._id ? `${product._id}-${idx}` : idx}
                    className="inline-flex min-w-[340px] items-center gap-5 rounded-lg border border-white/20 bg-white/10 px-6 py-5 text-lg"
                  >
                    {product?.image ? (
                      <img
                        src={product.image}
                        alt={product.title ?? ""}
                        className="h-28 w-28 rounded object-contain bg-white"
                      />
                    ) : (
                      <div className="h-28 w-28 bg-white rounded flex items-center justify-center text-sm text-gray-500">No image</div>
                    )}
                    <div>
                      <div className="font-semibold text-white">{product?.title ?? "Untitled"}</div>
                      <div className="text-indigo-100">{product?.price ?? "0"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {products.map((p, idx) => {
          const product = p || {};
          const key = product._id || idx;
          return (
            <div
              key={key}
              className="border p-3 rounded shadow hover:shadow-lg transition"
            >
              <Link to={`/product/${product._id ?? ""}`}>
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.title ?? ""}
                    className="w-full h-40 object-contain bg-white rounded"
                  />
                ) : (
                  <div className="w-full h-40 bg-gray-100 rounded flex items-center justify-center text-sm text-gray-500">No image</div>
                )}
                <h2 className="mt-2 font-semibold text-lg">{product.title ?? "Untitled"}</h2>
              </Link>

              {/* Price + Add to Cart (same line) */}
              <div className="mt-2 flex items-center justify-between">
                <p className="text-gray-700 font-semibold"> Rs.{product.price ?? "0"}</p>

                <button
                  onClick={() => addToCart(product._id)}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                  disabled={!product._id}
                >
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
