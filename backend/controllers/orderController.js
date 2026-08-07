import Order from "../models/Order.js"; 

// Create new order
export const createOrder = async (req, res) => {
  try {
    // Ensure order is associated with authenticated user (fallback to req.body.userId if provided)
    const orderData = { ...req.body };
    if (!orderData.userId && req.user?.id) {
      orderData.userId = req.user.id;
    }

    console.log('Order request headers:', req.headers.authorization ? '[REDACTED]' : 'no-auth-header');
    console.log('Order request body preview:', {
      userId: orderData.userId,
      itemsCount: Array.isArray(orderData.items) ? orderData.items.length : 0,
      totalAmount: orderData.totalAmount,
    });

    const order = new Order(orderData);
    console.log('Creating order for user:', orderData.userId);
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: "Error creating order", error: error.message });
  }
};

// Get all orders
export const getOrders = async (req, res) => {
  try {
    console.log('getOrders called by:', req.user ? { id: req.user.id, role: req.user.role } : 'unauthenticated');
    const orders = await Order.find().populate("userId").populate("items.productId");
    console.log(`Fetched ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error });
  }
};

// Get single order by ID
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("userId").populate("items.productId");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Error fetching order", error });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: "Error updating order", error });
  }
};

// Delete order
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting order", error });
  }
};

// Get orders by user ID
export const getOrdersByUser = async (req, res) => {
  try {
    console.log('getOrdersByUser called with params:', req.params, 'by user:', req.user ? { id: req.user.id, role: req.user.role } : 'unauthenticated');
    const orders = await Order.find({ userId: req.params.userId }).populate("userId").populate("items.productId").sort({ createdAt: -1 });
    console.log(`Found ${orders.length} orders for user ${req.params.userId}`);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error });
  }
};
