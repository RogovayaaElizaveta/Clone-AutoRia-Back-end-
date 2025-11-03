const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const allow = require('../middleware/roles');
const adCtrl = require('../controllers/adController');

router.get('/', adCtrl.listAds);
router.get('/:id', adCtrl.getAd);

router.post('/', auth, adCtrl.createAd);
router.patch('/:id', auth, adCtrl.updateAd);
router.get('/:id/stats', auth, adCtrl.adStats);

module.exports = router;
