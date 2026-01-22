import Subscriber from "../models/subscriberModel.js";

// Abone numarası doğrulama (Belediye veritabanı simülasyonu)
export const verifySubscriber = async (req, res) => {
  try {
    const { subscriberNumber } = req.body;

    if (!subscriberNumber || subscriberNumber.trim() === "") {
      return res.status(400).json({
        succeeded: false,
        error: "Abone numarası gereklidir",
      });
    }

    // Belediye veritabanında abone numarasını ara
    const subscriber = await Subscriber.findOne({
      subscriberNumber: subscriberNumber.trim(),
      isActive: true,
    });

    if (!subscriber) {
      return res.status(404).json({
        succeeded: false,
        error: "Abone numarası bulunamadı veya aktif değil",
      });
    }

    const maskValue = (value, visibleStart = 2, visibleEnd = 2) => {
      const trimmed = value.trim();
      if (trimmed.length <= visibleStart + visibleEnd) {
        return `${trimmed[0] || ""}***${trimmed[trimmed.length - 1] || ""}`;
      }
      const start = trimmed.slice(0, visibleStart);
      const end = trimmed.slice(-visibleEnd);
      return `${start}${"*".repeat(trimmed.length - visibleStart - visibleEnd)}${end}`;
    };

    const maskedFullName = subscriber.fullName
      .split(" ")
      .filter(Boolean)
      .map((part) => maskValue(part, 1, 1))
      .join(" ");

    const maskedAddress = maskValue(subscriber.address, 2, 2);

    // Güvenlik: sadece maskelenmiş veri döndür
    res.json({
      succeeded: true,
      masked: {
        fullName: maskedFullName,
        address: maskedAddress,
      },
    });
  } catch (error) {
    res.status(500).json({
      succeeded: false,
      error: error.message,
    });
  }
};

// Tüm aboneleri listele (Admin için)
export const getAllSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.json({
      succeeded: true,
      subscribers,
    });
  } catch (error) {
    res.status(500).json({
      succeeded: false,
      error: error.message,
    });
  }
};
