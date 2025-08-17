// Mengimpor modul yang diperlukan
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
require('dotenv').config(); // Memuat variabel lingkungan dari file .env

const app = express();
const port = 3000;

// Middleware
app.use(express.json()); // Mengizinkan parsing JSON dari body request
app.use(express.static('public')); // Menyajikan file statis (HTML, CSS, JS) dari folder 'public'
app.use(cors()); // Mengizinkan permintaan lintas-origin

// Memeriksa apakah API key sudah diatur
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("GEMINI_API_KEY tidak diatur. Mohon periksa file .env Anda.");
  process.exit(1); // Menghentikan aplikasi jika kunci API tidak ditemukan
}

// Mengonfigurasi Google Generative AI dengan kunci API
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Rute API untuk memproses permintaan obrolan
app.post('/api/chat', async (req, res) => {
  try {
    const { history } = req.body;

    // Memulai sesi obrolan baru dengan riwayat yang diberikan
    const chat = model.startChat({
      history: history,
      generationConfig: {
        maxOutputTokens: 500, // Menetapkan batas token untuk respons
      },
    });

    // Mengirim pesan terakhir dari riwayat ke model Gemini
    const lastMessage = history[history.length - 1];
    const result = await chat.sendMessage(lastMessage.parts[0].text);
    const response = await result.response;
    const text = response.text();

    // Mengirim respons kembali ke frontend
    res.json({ response: text });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Gagal mendapatkan respons dari Gemini AI.' });
  }
});

// Menjalankan server pada port yang ditentukan
app.listen(port, () => {
  console.log(`Server sedang berjalan di http://localhost:${port}`);
});