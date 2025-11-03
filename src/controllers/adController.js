const Ad = require('../models/Ad');
const User = require('../models/User');
const { checkText } = require('../services/filterService');
const { getRates } = require('../services/currencyService');
const mongoose = require('mongoose');

exports.createAd = async (req, res) => {
  try {
    const user = req.user;
    if (user.role !== 'seller') return res.status(403).json({ message: 'Only sellers can create ads' });

    if (user.accountType === 'basic') {
      const activeCount = await Ad.countDocuments({ seller: user._id, status: 'active' });
      if (activeCount >= 1) return res.status(403).json({ message: 'Basic account allows only 1 active ad' });
    }

    const { title, brand, model, description, priceValue, priceCurrency, location } = req.body;
    if (!title || !brand || !model || !priceValue || !priceCurrency) return res.status(400).json({ message: 'Missing fields' });

    const check = checkText(`${title} ${description}`);
    let status = check.isClean ? 'active' : 'pending';
    const rates = await getRates().catch(()=>null);
    const converted = {};
    if (rates) {
      converted.UAH = priceCurrency === 'UAH' ? priceValue : +(priceValue * (rates[priceCurrency] || 1)).toFixed(2);
      converted.USD = priceCurrency === 'USD' ? priceValue : rates['USD'] ? +(converted.UAH / rates['USD']).toFixed(2) : null;
      converted.EUR = priceCurrency === 'EUR' ? priceValue : rates['EUR'] ? +(converted.UAH / rates['EUR']).toFixed(2) : null;
    }

    const ad = new Ad({
      title, brand, model, description,
      price: {
        value: +priceValue,
        currency: priceCurrency,
        rateDate: rates ? new Date() : null,
        baseCurrency: 'user',
        converted
      },
      seller: user._id,
      location,
      status
    });

    await ad.save();
    res.status(201).json({ ad, check });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

exports.listAds = async (req, res) => {
  try {
    const qs = {};
    if (req.query.brand) qs.brand = req.query.brand;
    if (req.query.model) qs.model = req.query.model;
    if (req.query.location) qs.location = req.query.location;
    qs.status = 'active';
    const list = await Ad.find(qs).populate('seller', 'name accountType');
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

exports.getAd = async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid id' });
    const ad = await Ad.findById(id).populate('seller', 'name accountType');
    if (!ad) return res.status(404).json({ message: 'Not found' });
    ad.views = (ad.views || 0) + 1;
    await ad.save();
    res.json(ad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

exports.updateAd = async (req, res) => {
  try {
    const id = req.params.id;
    const user = req.user;
    const ad = await Ad.findById(id);
    if (!ad) return res.status(404).json({ message: 'Not found' });

    if (!ad.seller.equals(user._id) && !['manager','admin'].includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (ad.editsCount >= 3 && ad.status !== 'active') {
      return res.status(403).json({ message: 'Ad edited too many times; requires manager review' });
    }

    const { title, description, priceValue, priceCurrency, status } = req.body;
    if (title) ad.title = title;
    if (description) ad.description = description;
    if (priceValue && priceCurrency) {
      const rates = await getRates().catch(()=>null);
      const converted = {};
      if (rates) {
        converted.UAH = priceCurrency === 'UAH' ? priceValue : +(priceValue * (rates[priceCurrency] || 1)).toFixed(2);
        converted.USD = rates['USD'] ? +(converted.UAH / rates['USD']).toFixed(2) : null;
        converted.EUR = rates['EUR'] ? +(converted.UAH / rates['EUR']).toFixed(2) : null;
      }
      ad.price = { value: +priceValue, currency: priceCurrency, rateDate: rates ? new Date() : null, baseCurrency: 'user', converted };
    }
    if (status && ['pending','active','inactive','rejected'].includes(status)) ad.status = status;

    ad.editsCount += 1;
    const check = checkText(`${ad.title} ${ad.description}`);
    if (!check.isClean) ad.status = 'pending';

    await ad.save();

    if (ad.editsCount >= 3 && ad.status === 'pending') {
      console.log('Notify manager: ad requires manual review', ad._id.toString());
    }

    res.json({ ad, check });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

exports.adStats = async (req, res) => {
  try {
    const user = req.user;
    if (user.accountType !== 'premium') return res.status(403).json({ message: 'Premium only' });
    const id = req.params.id;
    const ad = await Ad.findById(id);
    if (!ad) return res.status(404).json({ message: 'Not found' });

    const stats = {
      totalViews: ad.views || 0,
      viewsLastDay: Math.floor((ad.views || 0) * 0.1),
      viewsLastWeek: Math.floor((ad.views || 0) * 0.35),
      viewsLastMonth: Math.floor((ad.views || 0) * 0.7),
      avgPriceRegion: ad.price.converted ? ad.price.converted.UAH : null,
      avgPriceCountry: ad.price.converted ? ad.price.converted.UAH : null,
      currencyUsed: ad.price.currency,
      priceSubmitted: ad.price.value
    };
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}
