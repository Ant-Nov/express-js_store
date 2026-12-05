// Libs
import multer from 'multer';
import crypto from 'crypto';
import path from 'path';

// Utils
import rootDir from '../utils/root-dir.js';

const uploadDir = path.join(rootDir, 'assets', 'images');
import fs from 'fs';

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, callback) => {
    crypto.randomBytes(16, function (err, raw) {
      if (err) return callback(err);

      callback(null, raw.toString('hex') + '-' + file.originalname);
    });
  },
});

const fileFilter = (req, file, callback) => {
  const isAccepted = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.mimetype);

  if (isAccepted) {
    callback(null, true);
  } else {
    callback(null, false);
  }
}

export const uploadImage = multer({ storage, fileFilter }).single('imageUrl');