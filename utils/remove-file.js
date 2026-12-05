import fs from 'fs/promises';

export const removeFile = (filePath) => fs.unlink(filePath);