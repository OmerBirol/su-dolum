import Address from "../models/addressModel.js";

// Adres oluştur
export const createAddress = async (req, res) => {
  try {
    const { title, addressLine, district, city, postalCode, phone, isDefault } =
      req.body;

    // Eğer varsayılan adres olarak işaretleniyorsa, diğer adresleri varsayılan olmaktan çıkar
    if (isDefault) {
      await Address.updateMany(
        { user: res.locals.user._id },
        { isDefault: false }
      );
    }

    const address = await Address.create({
      user: res.locals.user._id,
      title,
      addressLine,
      district,
      city,
      postalCode,
      phone,
      isDefault: isDefault === "on" || isDefault === true,
    });

    res.redirect("/addresses");
  } catch (error) {
    res.status(400).render("addresses/new", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Kullanıcının adreslerini listele
export const getUserAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: res.locals.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    res.render("addresses/index", {
      addresses,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Adres düzenleme sayfası
export const getEditAddressPage = async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address || String(address.user) !== String(res.locals.user._id)) {
      return res.status(404).render("error", {
        error: "Adres bulunamadı",
        user: res.locals.user,
      });
    }

    res.render("addresses/edit", {
      address,
      user: res.locals.user,
    });
  } catch (error) {
    res.status(500).render("error", {
      error: error.message,
      user: res.locals.user,
    });
  }
};

// Adres güncelle
export const updateAddress = async (req, res) => {
  try {
    const { title, addressLine, district, city, postalCode, phone, isDefault } =
      req.body;

    const address = await Address.findById(req.params.id);

    if (!address || String(address.user) !== String(res.locals.user._id)) {
      return res.status(404).render("error", {
        error: "Adres bulunamadı",
        user: res.locals.user,
      });
    }

    // Eğer varsayılan adres olarak işaretleniyorsa, diğer adresleri varsayılan olmaktan çıkar
    if (isDefault === "on" || isDefault === true) {
      await Address.updateMany(
        { user: res.locals.user._id, _id: { $ne: req.params.id } },
        { isDefault: false }
      );
    }

    address.title = title;
    address.addressLine = addressLine;
    address.district = district;
    address.city = city;
    address.postalCode = postalCode;
    address.phone = phone;
    address.isDefault = isDefault === "on" || isDefault === true;

    await address.save();

    res.redirect("/addresses");
  } catch (error) {
    res.status(400).render("addresses/edit", {
      error: error.message,
      user: res.locals.user,
      address: await Address.findById(req.params.id),
    });
  }
};

// Adres sil
export const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address || String(address.user) !== String(res.locals.user._id)) {
      return res.status(404).json({
        succeeded: false,
        error: "Adres bulunamadı",
      });
    }

    await Address.findByIdAndDelete(req.params.id);
    res.redirect("/addresses");
  } catch (error) {
    res.status(500).json({
      succeeded: false,
      error: error.message,
    });
  }
};
