const mongoose = require('mongoose');

const PriceSchema = new mongoose.Schema({
  value: { type: Number, required: true },
  currency: { type: String, enum: ['USD','EUR','UAH'], required: true },
  rateDate: { type: Date },
  baseCurrency: { type: String, default: 'user' },
  converted: {
    UAH: Number,
    USD: Number,
    EUR: Number
  }
}, { _id: false });

const AdSchema = new mongoose.Schema({
  title: { type: String, required: true },
  brand: { type: String, required: true },
  model: { type: String, required: true },
  description: { type: String, default: '' },
  price: PriceSchema,
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: { type: String, default: 'Ukraine' },
  status: { type: String, enum: ['pending','active','inactive','rejected'], default: 'pending' },
  editsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  views: { type: Number, default: 0 }
});

module.exports = mongoose.model('Ad', AdSchema);
