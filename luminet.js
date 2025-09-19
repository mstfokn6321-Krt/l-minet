const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Upload klasörü
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer ayarı (fotoğraf yükleme)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadDir));

// Ana sayfa (fotoğrafları listele)
app.get("/", (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) return res.send("Hata oluştu.");

    let gallery = files.map(file => `
      <div style="margin:10px;">
        <img src="/uploads/${file}" style="width:200px; border-radius:10px;"/>
      </div>
    `).join(" ");

    res.send(`
      <html>
        <head>
          <title>Lüminet</title>
          <style>
            body { font-family: sans-serif; text-align: center; }
            .upload-box { margin: 20px; padding: 20px; border: 2px dashed #999; }
            .gallery { display: flex; flex-wrap: wrap; justify-content: center; }
          </style>
        </head>
        <body>
          <h1>🌟 Lüminet 🌟</h1>
          <div class="upload-box">
            <form action="/upload" method="post" enctype="multipart/form-data">
              <input type="file" name="photo" accept="image/*" required />
              <button type="submit">Yükle</button>
            </form>
          </div>
          <h2>Son Paylaşımlar</h2>
          <div class="gallery">${gallery}</div>
        </body>
      </html>
    `);
  });
});

// Fotoğraf yükleme
app.post("/upload", upload.single("photo"), (req, res) => {
  res.redirect("/");
});

// Sunucu başlat
app.listen(PORT, () => console.log(`Lüminet http://localhost:${PORT} adresinde çalışıyor`));
