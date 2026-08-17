const { askGemini } = require('../services/gemini.service');
const { ChatHistory } = require('../models');
const sendResponse = require('../utils/response');

async function chat(req, res) {
  try {
    const { message, saveHistory } = req.body;

    const reply = await askGemini(message);

    // Jika user menyetujui penyimpanan riwayat percakapan
    if (saveHistory) {
      // Inisialisasi session agar session cookie tersimpan di client
      req.session.historyActive = true;
      
      // Simpan percakapan ke database
      await ChatHistory.create({
        sessionId: req.sessionID,
        sender: 'user',
        message: message,
      });

      await ChatHistory.create({
        sessionId: req.sessionID,
        sender: 'bot',
        message: reply,
      });
    }

    return sendResponse(res, {
      message: 'Berhasil dapat balasan',
      data: { reply },
    });
  } catch (err) {
    console.error('Gemini/DB error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal memproses pesan, coba lagi nanti',
    });
  }
}

async function getChatHistory(req, res) {
  try {
    const history = await ChatHistory.findAll({
      where: { sessionId: req.sessionID },
      order: [['createdAt', 'ASC']],
    });

    return sendResponse(res, {
      message: 'Berhasil mengambil riwayat percakapan',
      data: history,
    });
  } catch (err) {
    console.error('Get history error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal mengambil riwayat percakapan',
    });
  }
}

async function clearChatHistory(req, res) {
  try {
    await ChatHistory.destroy({
      where: { sessionId: req.sessionID },
    });

    return sendResponse(res, {
      message: 'Riwayat percakapan berhasil dihapus',
    });
  } catch (err) {
    console.error('Clear history error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal menghapus riwayat percakapan',
    });
  }
}

module.exports = { chat, getChatHistory, clearChatHistory };
