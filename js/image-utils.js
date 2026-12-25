// Client-Side Image Compression & Menu OCR Line Parser Utilities
// Compresses uploaded QR Codes, Payment Receipts, and Arrival Photos to crisp ~45KB Data URLs
// so they fit effortlessly inside per-account Cloud Firestore documents at RM 0.00 storage cost!

export function compressImageFile(file, maxDim = 560, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Parses raw OCR text or pasted WhatsApp menu lines into structured [{ name, price }] items!
// Handles formats like:
// - "Nasi Lemak Ayam Goreng RM 8.50"
// - "1. 宫保鸡丁饭 - RM9.00"
// - "Teh Ais 3.50"
// - "Mee Goreng Mamak .... 7.80 令吉"
export function parseMenuTextLines(rawText) {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2);

  const parsed = [];
  const priceRegex = /(?:RM|MYR|\$|令吉)?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:RM|令吉)?\s*$/i;

  for (const line of lines) {
    // Strip leading bullet numbers like "1." "2)" "- " "• "
    const cleanedLine = line.replace(/^\s*(?:\d+\s*[.)、-]|[-•*])\s*/, '').trim();
    const match = cleanedLine.match(priceRegex);
    if (!match) continue;

    const rawNum = match[1].replace(',', '.');
    const price = Number(rawNum);
    if (Number.isNaN(price) || price <= 0 || price > 250) continue;

    let dishName = cleanedLine
      .slice(0, match.index)
      .replace(/[.\-_—:：RMrm$]+$/g, '')
      .trim();

    if (dishName.length >= 2) {
      parsed.push({
        name: dishName,
        price: Number(price.toFixed(2))
      });
    }
  }
  return parsed;
}
