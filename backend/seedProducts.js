import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/product.js";

dotenv.config();

const sampleProducts = [
  {
    title: "Slim Gaming Laptop",
    description: "High performance laptop with RGB keyboard and fast SSD.",
    price: 999,
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80",
    stock: 16,
  },
  {
    title: "Ultra Thin Notebook",
    description: "Lightweight laptop built for speed and portability.",
    price: 799,
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=500&q=80",
    stock: 12,
  },
  {
    title: "Pro Business Laptop",
    description: "Reliable laptop with long battery life and professional design.",
    price: 1199,
    category: "Laptops",
    image: "https://images.unsplash.com/photo-1527430253228-e93688616381?auto=format&fit=crop&w=500&q=80",
    stock: 8,
  },
  {
    title: "Smartphone X",
    description: "Latest smartphone with advanced camera and fast charging.",
    price: 699,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80",
    stock: 30,
  },
  {
    title: "Pocket Smartphone",
    description: "Compact mobile phone with excellent display and battery.",
    price: 499,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80",
    stock: 25,
  },
  {
    title: "Flagship Phone",
    description: "High-end mobile with premium build and powerful chipset.",
    price: 899,
    category: "Mobiles",
    image: "https://images.unsplash.com/photo-1510557880182-3d4d3e18b46a?auto=format&fit=crop&w=500&q=80",
    stock: 18,
  },
  {
    title: "10-inch Tablet",
    description: "Portable tablet for streaming, reading and everyday use.",
    price: 349,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=500&q=80",
    stock: 22,
  },
  {
    title: "Pro Creative Tablet",
    description: "Tablet with stylus support for design and drawing.",
    price: 549,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?auto=format&fit=crop&w=500&q=80",
    stock: 10,
  },
  {
    title: "Family Tablet",
    description: "Large tablet with a vivid display for movies and games.",
    price: 429,
    category: "Tablets",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80",
    stock: 14,
  },
  {
    title: "Wireless Headphones",
    description: "Noise-cancelling headphones with crystal clear sound.",
    price: 149,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1512446817872-f0bdf5268c86?auto=format&fit=crop&w=500&q=80",
    stock: 40,
  },
  {
    title: "Bluetooth Speaker",
    description: "Portable speaker with deep bass and long battery life.",
    price: 89,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1499257398700-8cc271f80db4?auto=format&fit=crop&w=500&q=80",
    stock: 35,
  },
  {
    title: "USB-C Hub",
    description: "Multiport adapter for laptops with HDMI, USB and card reader.",
    price: 59,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=500&q=80",
    stock: 54,
  },
  {
    title: "Gaming Mouse",
    description: "Ergonomic mouse with RGB lighting and programmable buttons.",
    price: 49,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80",
    stock: 45,
  },
  {
    title: "Mechanical Keyboard",
    description: "High-performance keyboard with tactile switches.",
    price: 129,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80",
    stock: 28,
  },
  {
    title: "Travel Power Bank",
    description: "Fast charging power bank for phones and tablets.",
    price: 39,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80",
    stock: 60,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();
    await Product.deleteMany();
    await Product.insertMany(sampleProducts);
    console.log("Seed complete: 15 sample products added.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
};

seedProducts();
