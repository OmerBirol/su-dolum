// Ana sayfa
export const getIndexPage = (req, res) => {
  res.render("index", {
    user: res.locals.user,
  });
};

// Hakkında sayfası
export const getAboutPage = (req, res) => {
  res.render("about", {
    user: res.locals.user,
  });
};

// İletişim sayfası
export const getContactPage = (req, res) => {
  res.render("contact", {
    user: res.locals.user,
  });
};

// Giriş sayfası
export const getLoginPage = (req, res) => {
  res.render("login", {
    user: res.locals.user,
  });
};

// Kayıt sayfası
export const getRegisterPage = (req, res) => {
  res.render("register", {
    user: res.locals.user,
  });
};

// Dashboard
export const getDashboardPage = async (req, res) => {
  try {
    const WaterLoad = (await import("../models/waterLoadModel.js")).default;

    const recentWaterLoads = await WaterLoad.find({ user: res.locals.user._id })
      .populate("subscriber", "subscriberNumber fullName currentBalance")
      .sort({ createdAt: -1 })
      .limit(5);

    // Toplam yüklenen miktar
    const totalLoaded = await WaterLoad.aggregate([
      { $match: { user: res.locals.user._id, status: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    res.render("dashboard", {
      user: res.locals.user,
      recentWaterLoads,
      totalLoaded: totalLoaded.length > 0 ? totalLoaded[0].total : 0,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Yeni su yükleme sayfası
export const getNewWaterLoadPage = async (req, res) => {
  try {
    // Kullanıcının kayıtlı abone numarasını getir
    const user = res.locals.user;
    
    // Eğer kullanıcının abone numarası varsa, abone bilgilerini getir
    let subscriber = null;
    let subscriberNumber = req.query.subscriberNumber || "";
    
    if (user && user.subscriber) {
      // user.subscriber zaten populate edilmiş olabilir (checkUser middleware'de)
      if (user.subscriber._id) {
        // Populate edilmiş
        subscriber = user.subscriber;
        subscriberNumber = user.subscriberNumber || subscriber.subscriberNumber;
      } else {
        // Sadece ObjectId, populate et
        const Subscriber = (await import("../models/subscriberModel.js")).default;
        subscriber = await Subscriber.findById(user.subscriber);
        subscriberNumber = user.subscriberNumber || (subscriber ? subscriber.subscriberNumber : "");
      }
    } else if (user && user.subscriberNumber) {
      // Abone numarası var ama subscriber referansı yok
      subscriberNumber = user.subscriberNumber;
      const Subscriber = (await import("../models/subscriberModel.js")).default;
      subscriber = await Subscriber.findOne({ subscriberNumber: user.subscriberNumber });
    }

    res.render("water-load/new", {
      user: res.locals.user,
      subscriberNumber,
      subscriber,
      amount: req.query.amount || "",
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Yeni adres sayfası
export const getNewAddressPage = (req, res) => {
  res.render("addresses/new", {
    user: res.locals.user,
    redirect: req.query.redirect,
  });
};
