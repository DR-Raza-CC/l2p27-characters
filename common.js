// Shared helpers for the L2P27 Character Creator
async function api(action, data) {
  if (!window.L2P_API || window.L2P_API.indexOf('http') !== 0) throw new Error('App not connected yet (API URL missing).');
  const res = await fetch(window.L2P_API, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data || {})) });
  let j;
  try { j = await res.json(); } catch (e) { throw new Error('Could not reach the server. Check your signal and try again.'); }
  if (!j.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}

// Resize + compress a photo in the browser before upload (keeps uploads quick on mobile data)
function compressImage(file, max, quality) {
  max = max || 1024; quality = quality || 0.85;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s);
      c.height = Math.round(img.naturalHeight * s);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that picture — try a screenshot or a JPG.')); };
    img.src = url;
  });
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function driveImg(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 800); }
function driveView(id) { return 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view'; }

let toastTimer;
function toast(msg, isErr) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.toggle('err', !!isErr);
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), isErr ? 6000 : 2800);
}

function lightbox(src) {
  let lb = document.getElementById('lightbox');
  if (!lb) {
    lb = document.createElement('div'); lb.id = 'lightbox'; lb.className = 'lightbox';
    lb.innerHTML = '<img alt="Character">';
    lb.onclick = () => lb.classList.remove('on');
    document.body.appendChild(lb);
  }
  lb.querySelector('img').src = src;
  lb.classList.add('on');
}

const PHOTO_KINDS = [
  { k: 'selfie', ic: '🤳', lb: 'Selfie', st: 'Required · face the camera', req: true },
  { k: 'jersey', ic: '👕', lb: 'Jersey', st: 'DR jersey by default' },
  { k: 'bike', ic: '🚲', lb: 'Bike', st: 'Side-on photo' },
  { k: 'helmet', ic: '⛑️', lb: 'Helmet', st: 'Photo or screenshot' },
  { k: 'glasses', ic: '🕶️', lb: 'Glasses', st: 'Photo or screenshot' },
  { k: 'gloves', ic: '🧤', lb: 'Gloves', st: 'Photo or screenshot' },
  { k: 'shoes', ic: '👟', lb: 'Shoes', st: 'Photo or screenshot' }
];
