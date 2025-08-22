const express = require('express');
const router = express.Router();
const sipController = require('../controllers/sipController');

router.post('/', sipController.createSipAccount);
router.get('/', sipController.getAllSipAccounts);
router.get('/:id', sipController.getSipAccountById);
router.delete('/:id', sipController.deleteSipAccount);

module.exports = router;