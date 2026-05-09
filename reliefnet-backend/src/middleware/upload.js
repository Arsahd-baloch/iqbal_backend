// middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads/general';
    if (req.baseUrl.includes('campaigns')) folder = 'uploads/campaigns';
    else if (req.baseUrl.includes('donations')) folder = 'uploads/donations';
    else if (req.baseUrl.includes('beneficiar')) folder = 'uploads/beneficiaries';
    else if (req.baseUrl.includes('users')) folder = 'uploads/users';

    fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${file.fieldname}-${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Export different upload types
module.exports = {
  single: (fieldName) => upload.single(fieldName),
  any: () => upload.any(),
  array: (fieldName, max) => upload.array(fieldName, max),
};