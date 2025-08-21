import Order from "../models/order.js";
import Cart from "../models/cart.js";
import Product from "../models/product.js";

async function createOrder(req, res, next) {
  try {
    const user = req.user.id;
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress || !paymentMethod) {
      return res
        .status(400)
        .json({ error: "Shipping address and payment method are required" });
    }

    const cart = await Cart.findOne({ user: user }).populate(
      "products.product"
    );

    if (!cart || cart.products.length === 0) {
      return res
        .status(400)
        .json({
          message: "Cart is empty. Add products before creating an order.",
        });
    }

    const subtotal = cart.products.reduce((total, item) => {
      return total + item.product.price * item.quantity;
    }, 0);

    const shippingCost = 50;
    const totalPrice = subtotal + shippingCost;

    const newOrder = await Order.create({
      user,
      products: cart.products.map((item) => ({
        productId: item.product._id,
        quantity: item.quantity,
        price: item.product.price,
      })),
      shippingAddress,
      paymentMethod,
      shippingCost,
      totalPrice,
      status: "pending",
      paymentStatus: "pending",
    });

    await Cart.findByIdAndDelete(cart._id);

    await newOrder.populate([
      { path: "user", select: "displayName email" },
      { path: "products.productId", select: "name price" },
    ]);

    res.status(201).json(newOrder);
  } catch (error) {
    next(error);
  }
}

async function getOrders(req, res, next) {
  try {
    const orders = await Order.find()
      .populate("user", "displayName email")
      .populate("products.productId", "name price")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const id = req.params.id;
    const order = await Order.findById(id)
      .populate("user", "displayName email")
      .populate("products.productId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      req.user.role !== "admin" &&
      order.user._id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function getOrdersByUser(req, res, next) {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ user: userId })
      .populate("products.productId", "name price imagesUrl")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function updateOrder(req, res, next) {
  try {
    const { id } = req.params;
    const updatedOrder = await Order.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "delivered" || order.status === "shipped") {
      return res
        .status(400)
        .json({
          message: "Cannot cancel an order that has been shipped or delivered.",
        });
    }

    order.status = "cancelled";
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }

    await order.save();
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
}

async function updatePaymentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;
    if (!paymentStatus) {
      return res.status(400).json({ message: "Payment status is required" });
    }
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    );
    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(updatedOrder);
  } catch (error) {
    next(error);
  }
}

async function deleteOrder(req, res, next) {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.status !== "cancelled") {
      return res
        .status(400)
        .json({ message: "Only cancelled orders can be deleted" });
    }
    await Order.findByIdAndDelete(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

// --- BLOQUE DE EXPORTACIÓN CORREGIDO Y COMPLETO ---
export {
  getOrders,
  getOrderById,
  getOrdersByUser,
  createOrder,
  updateOrder,
  cancelOrder,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
};
