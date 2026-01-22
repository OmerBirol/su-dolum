import mongoose from "mongoose";
import dotenv from "dotenv";
import Subscriber from "../models/subscriberModel.js";

dotenv.config();

const createSampleSubscribers = async () => {
  try {
    // MongoDB bağlantısı
    await mongoose.connect(process.env.DB_URI, {
      dbName: "water_filling_service",
    });

    console.log("Veritabanına bağlandı");

    // Örnek aboneler (12 adet)
    const sampleSubscribers = [
      {
        subscriberNumber: "128622",
        fullName: "Ömer Birol",
        address: "Servi mahallesi no:99 kat:4",
        district: "Merkez",
        city: "Kütahya",
        isActive: true,
        currentBalance: 150.50,
      },
      {
        subscriberNumber: "1017564",
        fullName: "Furkan Bal",
        address: "Oğzular apartman",
        district: "Merkez",
        city: "Kütahya",
        isActive: true,
        currentBalance: 125,
      },
      {
        subscriberNumber: "123456",
        fullName: "Hatice Sena Oral",
        address: "Laos apartman",
        district: "Merkez",
        city: "Kütahya",
        isActive: true,
        currentBalance: 31,
      },
      {
        subscriberNumber: "9876543210",
        fullName: "Ayşe Demir",
        address: "Cumhuriyet Caddesi No:42",
        district: "Tavşanlı",
        city: "Kütahya",
        isActive: true,
        currentBalance: 75.25,
      },
      {
        subscriberNumber: "5555555555",
        fullName: "Mehmet Kaya",
        address: "İnönü Mahallesi Su Sokak No:8",
        district: "Emet",
        city: "Kütahya",
        isActive: true,
        currentBalance: 0,
      },
      {
        subscriberNumber: "1111111111",
        fullName: "Fatma Şahin",
        address: "Zafer Mahallesi Çiçek Sokak No:25",
        district: "Simav",
        city: "Kütahya",
        isActive: true,
        currentBalance: 300.00,
      },
      {
        subscriberNumber: "9999999999",
        fullName: "Ali Öztürk",
        address: "Yeni Mahalle Barış Caddesi No:7",
        district: "Gediz",
        city: "Kütahya",
        isActive: true,
        currentBalance: 50.00,
      },
      {
        subscriberNumber: "2222222222",
        fullName: "Zeynep Arslan",
        address: "Kocatepe Mahallesi İstiklal Caddesi No:33",
        district: "Merkez",
        city: "Kütahya",
        isActive: true,
        currentBalance: 125.75,
      },
      {
        subscriberNumber: "3333333333",
        fullName: "Mustafa Çelik",
        address: "Fevzi Çakmak Mahallesi Gazi Sokak No:12",
        district: "Tavşanlı",
        city: "Kütahya",
        isActive: true,
        currentBalance: 200.00,
      },
      {
        subscriberNumber: "4444444444",
        fullName: "Elif Yıldız",
        address: "Şehitler Mahallesi Vatan Caddesi No:55",
        district: "Emet",
        city: "Kütahya",
        isActive: true,
        currentBalance: 80.50,
      },
      {
        subscriberNumber: "6666666666",
        fullName: "Can Aydın",
        address: "Cumhuriyet Mahallesi Atatürk Bulvarı No:88",
        district: "Simav",
        city: "Kütahya",
        isActive: true,
        currentBalance: 0,
      },
      {
        subscriberNumber: "7777777777",
        fullName: "Seda Kılıç",
        address: "Yıldırım Mahallesi Fatih Sokak No:21",
        district: "Gediz",
        city: "Kütahya",
        isActive: true,
        currentBalance: 250.00,
      },
    ];

    // Mevcut aboneleri kontrol et ve ekle
    for (const subscriberData of sampleSubscribers) {
      const existing = await Subscriber.findOne({
        subscriberNumber: subscriberData.subscriberNumber,
      });

      if (existing) {
        console.log(`Abone ${subscriberData.subscriberNumber} zaten mevcut, güncelleniyor...`);
        await Subscriber.updateOne(
          { subscriberNumber: subscriberData.subscriberNumber },
          subscriberData
        );
      } else {
        await Subscriber.create(subscriberData);
        console.log(`Abone ${subscriberData.subscriberNumber} oluşturuldu`);
      }
    }

    console.log("\n✅ Örnek aboneler başarıyla oluşturuldu!");
    console.log("\nTest için kullanabileceğiniz abone numaraları:");
    sampleSubscribers.forEach((sub) => {
      console.log(`  - ${sub.subscriberNumber} (${sub.fullName})`);
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Hata:", error);
    process.exit(1);
  }
};

createSampleSubscribers();
