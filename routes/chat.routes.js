const express = require('express');
const router = express.Router();
const validateChatInput = require('../middlewares/validateChatInput.middleware');
const { chat, getChatHistory, clearChatHistory } = require('../controllers/chat.controller');

// endpoint public, user gak perlu login buat nanya ke CS bot
router.post('/', validateChatInput, chat);

// endpoint untuk riwayat chat
router.get('/history', getChatHistory);
router.delete('/history', clearChatHistory);

module.exports = router;
