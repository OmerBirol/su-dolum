import WaterLoad from "../models/waterLoadModel.js";
import Subscriber from "../models/subscriberModel.js";
import User from "../models/userModel.js";
import crypto from "crypto";

// Kredi kartı numarasını maskele (sadece son 4 haneyi göster)
const maskCardNumber = (cardNumber) => {
  const cleaned = cardNumber.replace(/\s/g, "");
  if (cleaned.length < 4) return "****";
  return "**** **** **** " + cleaned.slice(-4);
};

// Ödeme simülasyonu (Gerçek uygulamada ödeme gateway API kullanılır)
const processPayment = async (cardNumber, cardHolder, expiryDate, cvv, amount) => {
  // Burada gerçek bir ödeme gateway entegrasyonu olur
  // Şimdilik simüle ediyoruz
  
  // Basit validasyon
  const cleanedCard = cardNumber.replace(/\s/g, "");
  if (cleanedCard.length < 13 || cleanedCard.length > 19) {
    return { success: false, error: "Geçersiz kart numarası" };
  }

  if (!cardHolder || cardHolder.trim().length < 3) {
    return { success: false, error: "Geçersiz kart sahibi adı" };
  }

  // Simüle edilmiş ödeme başarısı (gerçek uygulamada API çağrısı yapılır)
  // %95 başarı oranı ile simüle ediyoruz
  const isSuccess = Math.random() > 0.05;

  if (isSuccess) {
    const transactionId = "TXN" + crypto.randomBytes(8).toString("hex").toUpperCase();
    return {
      success: true,
      transactionId,
      message: "Ödeme başarıyla tamamlandı",
    };
  } else {
    return {
      success: false,
      error: "Ödeme işlemi başarısız. Lütfen kart bilgilerinizi kontrol edin.",
    };
  }
};

// Su yükleme işlemi oluştur
export const createWaterLoad = async (req, res) => {
  try {
    let {
      subscriberNumber,
      amount,
      customAmount,
      cardNumber,
      cardHolder,
      expiryDate,
      cvv,
      notes,
    } = req.body;

    // Eğer amount bir radio button değilse, customAmount'dan al
    if (!amount || amount === '') {
      amount = customAmount;
    }

    // Kullanıcının kayıtlı abone numarasını kullan
    const userSubscriberNumber = res.locals.user.subscriberNumber;
    const finalSubscriberNumber = subscriberNumber?.trim() || userSubscriberNumber;

    if (!finalSubscriberNumber) {
      return res.status(400).render("water-load/new", {
        error: "Abone numarası bulunamadı. Lütfen kayıt olurken abone numaranızı girmiş olduğunuzdan emin olun.",
        user: res.locals.user,
        subscriberNumber: "",
        amount,
      });
    }

    // Abone numarası doğrulama - kullanıcının kayıtlı abone numarası ile eşleşmeli
    const subscriber = await Subscriber.findOne({
      subscriberNumber: finalSubscriberNumber,
      isActive: true,
    });

    if (!subscriber) {
      return res.status(400).render("water-load/new", {
        error: "Abone numarası bulunamadı veya aktif değil",
        user: res.locals.user,
        subscriberNumber: finalSubscriberNumber,
        amount,
      });
    }

    const normalizeSubscriberNumber = (value) => String(value || "").trim();

    // Kullanıcının abone numarası ile eşleşiyor mu kontrol et (DB'den güncel oku)
    const currentUser = await User.findById(res.locals.user._id);
    const currentSubscriberNumber = normalizeSubscriberNumber(
      currentUser?.subscriberNumber
    );
    const finalNormalized = normalizeSubscriberNumber(finalSubscriberNumber);

    if (!currentSubscriberNumber) {
      await User.updateOne(
        { _id: res.locals.user._id },
        { $set: { subscriberNumber: finalNormalized } }
      );
      res.locals.user.subscriberNumber = finalNormalized;
    } else if (currentSubscriberNumber !== finalNormalized) {
      return res.status(400).render("water-load/new", {
        error: "Bu abone numarası sizin hesabınıza bağlı değil",
        user: res.locals.user,
        subscriberNumber: finalNormalized,
        amount,
      });
    }

    const linkedSubscriberId =
      res.locals.user.subscriber && res.locals.user.subscriber._id
        ? res.locals.user.subscriber._id
        : res.locals.user.subscriber;

    if (!linkedSubscriberId || String(subscriber._id) !== String(linkedSubscriberId)) {
      await User.updateOne(
        { _id: res.locals.user._id },
        { $set: { subscriber: subscriber._id } }
      );
      res.locals.user.subscriber = subscriber._id;
    }

    const finalLinkedId =
      res.locals.user.subscriber && res.locals.user.subscriber._id
        ? res.locals.user.subscriber._id
        : res.locals.user.subscriber;
    if (String(subscriber._id) !== String(finalLinkedId)) {
      return res.status(400).render("water-load/new", {
        error: "Bu abone numarası sizin hesabınıza bağlı değil",
        user: res.locals.user,
        subscriberNumber: finalSubscriberNumber,
        amount,
      });
    }

    // Miktar kontrolü
    const loadAmount = parseFloat(amount);
    if (isNaN(loadAmount) || loadAmount < 50) {
      return res.status(400).render("water-load/new", {
        error: "Minimum yükleme miktarı 50₺ olmalıdır",
        user: res.locals.user,
        subscriberNumber,
        amount,
      });
    }

    // Ödeme işlemi
    const paymentResult = await processPayment(
      cardNumber,
      cardHolder,
      expiryDate,
      cvv,
      loadAmount
    );

    if (!paymentResult.success) {
      return res.status(400).render("water-load/new", {
        error: paymentResult.error,
        user: res.locals.user,
        subscriberNumber,
        amount,
      });
    }

    // Su yükleme kaydı oluştur
    const waterLoad = await WaterLoad.create({
      user: res.locals.user._id,
      subscriber: subscriber._id,
      subscriberNumber: finalSubscriberNumber,
      amount: loadAmount,
      cardLastFour: cardNumber.replace(/\s/g, "").slice(-4),
      paymentStatus: "completed",
      transactionId: paymentResult.transactionId,
      status: "processing",
      notes,
    });

    // Abone bakiyesini güncelle
    subscriber.currentBalance += loadAmount;
    await subscriber.save();

    // İşlemi tamamla
    waterLoad.status = "completed";
    await waterLoad.save();

    res.redirect(`/water-load/${waterLoad._id}`);
  } catch (error) {
    res.status(400).render("water-load/new", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Kullanıcının su yükleme geçmişini listele
export const getUserWaterLoads = async (req, res) => {
  try {
    const waterLoads = await WaterLoad.find({ user: res.locals.user._id })
      .populate("subscriber", "subscriberNumber fullName address")
      .sort({ createdAt: -1 });

    res.render("water-load/index", {
      waterLoads,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Su yükleme detayı
export const getWaterLoadDetail = async (req, res) => {
  try {
    const waterLoad = await WaterLoad.findById(req.params.id)
      .populate("subscriber")
      .populate("user", "username email");

    if (!waterLoad) {
      return res.status(404).render("error", {
        error: "Su yükleme kaydı bulunamadı",
        user: res.locals.user,
      });
    }

    // Sadece işlem sahibi veya admin görebilir
    if (
      String(waterLoad.user._id) !== String(res.locals.user._id) &&
      res.locals.user.role !== "admin"
    ) {
      return res.status(403).render("error", {
        error: "Bu işlemi görüntüleme yetkiniz yok",
        user: res.locals.user,
      });
    }

    res.render("water-load/detail", {
      waterLoad,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Admin - Tüm su yüklemelerini listele
export const getAllWaterLoads = async (req, res) => {
  try {
    const waterLoads = await WaterLoad.find()
      .populate("user", "username email phone")
      .populate("subscriber", "subscriberNumber fullName")
      .sort({ createdAt: -1 });

    res.render("admin/water-loads", {
      waterLoads,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};
