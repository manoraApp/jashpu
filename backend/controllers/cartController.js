import Cart from "../models/Cart.js";

// Add item to cart
export const addToCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items: [{ productId, quantity: 1 }] });
    } else {
      const item = cart.items.find((i) => i.productId.toString() === productId);
      if (item) {
        item.quantity += 1;
      } else {
        cart.items.push({ productId, quantity: 1 });
      }
    }

    await cart.save();
    res.json({
      message: "Item added to cart",
      cart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Remove item from cart
export const removeItem = async (req, res) => {
  try {
    const { userId, productId, itemId } = req.body;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    if (itemId) {
      // Remove by cart item id
      cart.items = cart.items.filter((i) => i._id.toString() !== itemId);
    } else {
      // Remove by productId (handle null productId safely)
      cart.items = cart.items.filter((i) => {
        if (!i.productId) return true; // keep items where productId is null unless it matches requested productId
        return i.productId.toString() !== productId;
      });
    }

    await cart.save();
    res.json({
      message: "Item removed from cart",
      cart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Update item quantity in cart

export const updateQuantity = async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Try to find by productId first (handle nulls), otherwise try by item _id
    let item = null;
    if (productId) {
      item = cart.items.find((i) => i.productId && i.productId.toString() === productId);
    }
    // If not found by productId, try matching item._id sent as productId (some clients may send itemId)
    if (!item) {
      item = cart.items.find((i) => i._id && i._id.toString() === productId);
    }

    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = quantity;

    await cart.save();
    res.json({
      message: "Item quantity updated",
      cart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Get cart by user ID
export const getCart = async (req, res) => {
  try {
    const { userId } = req.params;

    let cart = await Cart.findOne({ userId }).populate("items.productId");

    // If no cart exists for the user, return an empty cart object (and create one)
    if (!cart) {
      cart = new Cart({ userId, items: [] });
      await cart.save();
      cart = await Cart.findById(cart._id).populate("items.productId");
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    const { userId } = req.body;

    const cart = await Cart.findOneAndUpdate({ userId }, { items: [] }, { new: true });

    res.json({ message: "Cart cleared", cart });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};
