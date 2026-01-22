import Order from "../models/orderModel.js";
import Address from "../models/addressModel.js";

// Fiyat hesaplama (örnek fiyatlar)
const calculatePrice = (waterType, quantity, unit) => {
  const prices = {
    normal: { "19lt": 15, "5lt": 8, "1lt": 5 },
    mineral: { "19lt": 20, "5lt": 12, "1lt": 8 },
    alkali: { "19lt": 25, "5lt": 15, "1lt": 10 },
  };
  return prices[waterType][unit] * quantity;
};

// Sipariş oluştur
export const createOrder = async (req, res) => {
  try {
    const { addressId, waterType, quantity, unit, scheduledDate, scheduledTime, notes } =
      req.body;

    const address = await Address.findById(addressId);
    if (!address || String(address.user) !== String(res.locals.user._id)) {
      return res.status(400).json({
        succeeded: false,
        error: "Geçersiz adres",
      });
    }

    const totalPrice = calculatePrice(waterType, parseInt(quantity), unit);

    const order = await Order.create({
      user: res.locals.user._id,
      address: addressId,
      waterType,
      quantity: parseInt(quantity),
      unit,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      totalPrice,
      notes,
    });

    res.redirect("/orders");
  } catch (error) {
    res.status(400).render("order/new", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Kullanıcının siparişlerini listele
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: res.locals.user._id })
      .populate("address")
      .sort({ createdAt: -1 });

    res.render("orders/index", {
      orders,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Sipariş detayı
export const getOrderDetail = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("address")
      .populate("user")
      .populate("deliveryPerson");

    if (!order) {
      return res.status(404).render("error", {
        error: "Sipariş bulunamadı",
        user: res.locals.user,
      });
    }

    // Sadece sipariş sahibi veya admin görebilir
    if (
      String(order.user._id) !== String(res.locals.user._id) &&
      res.locals.user.role !== "admin"
    ) {
      return res.status(403).render("error", {
        error: "Bu siparişi görüntüleme yetkiniz yok",
        user: res.locals.user,
      });
    }

    res.render("orders/detail", {
      order,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Sipariş iptal et
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        succeeded: false,
        error: "Sipariş bulunamadı",
      });
    }

    if (String(order.user._id) !== String(res.locals.user._id)) {
      return res.status(403).json({
        succeeded: false,
        error: "Bu siparişi iptal etme yetkiniz yok",
      });
    }

    if (order.status === "delivered" || order.status === "cancelled") {
      return res.status(400).json({
        succeeded: false,
        error: "Bu sipariş iptal edilemez",
      });
    }

    order.status = "cancelled";
    await order.save();

    res.redirect("/orders");
  } catch (error) {
    res.status(500).json({
      succeeded: false,
      error: error.message,
    });
  }
};

// Admin - Tüm siparişleri listele
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "username email phone")
      .populate("address")
      .populate("deliveryPerson", "username")
      .sort({ createdAt: -1 });

    res.render("admin/orders", {
      orders,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Admin - Sipariş durumunu güncelle
export const updateOrderStatus = async (req, res) => {
  try {
    const { status, deliveryPersonId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        succeeded: false,
        error: "Sipariş bulunamadı",
      });
    }

    order.status = status;
    if (deliveryPersonId) {
      order.deliveryPerson = deliveryPersonId;
    }

    await order.save();

    res.redirect("/admin/orders");
  } catch (error) {
    res.status(500).json({
      succeeded: false,
      error: error.message,
    });
  }
};
