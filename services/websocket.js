// Raw WebSocket client matching the backend's plain WebSocketHandler at /mobile
// (no STOMP broker exists server-side — see drone-backend WebSocketConfig).
const WS_URL = 'wss://drone-backend.mupsy.dev/mobile';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// Pure-JS base64 encoding — avoids RN's native Blob/FileReader bridge, which crashes
// with "Attempt to invoke interface method 'ReadableMap.getString' on a null object
// reference" in standalone (non-Expo-Go) builds.
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let result = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    result += BASE64_CHARS[bytes[i] >> 2];
    result += BASE64_CHARS[((bytes[i] & 3) << 4) | (bytes[i + 1] >> 4)];
    result += BASE64_CHARS[((bytes[i + 1] & 15) << 2) | (bytes[i + 2] >> 6)];
    result += BASE64_CHARS[bytes[i + 2] & 63];
  }
  const remaining = bytes.length - i;
  if (remaining === 1) {
    result += BASE64_CHARS[bytes[i] >> 2];
    result += BASE64_CHARS[(bytes[i] & 3) << 4];
    result += '==';
  } else if (remaining === 2) {
    result += BASE64_CHARS[bytes[i] >> 2];
    result += BASE64_CHARS[((bytes[i] & 3) << 4) | (bytes[i + 1] >> 4)];
    result += BASE64_CHARS[(bytes[i + 1] & 15) << 2];
    result += '=';
  }
  return result;
}

class WebSocketService {
  constructor() {
    this.ws = null;
    this.frameListeners = new Set();
    this.messageListeners = new Set();
    this.statusListeners = new Set();
  }

  connect() {
    try {
      const ws = new WebSocket(WS_URL);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      ws.onopen = () => this._emitStatus('connected');
      ws.onclose = () => this._emitStatus('disconnected');
      ws.onerror = () => this._emitStatus('error');

      ws.onmessage = (event) => {
        if (typeof event.data === 'string') {
          this._handleText(event.data);
        } else {
          this._handleBinaryFrame(event.data);
        }
      };
    } catch (e) {
      this._emitStatus('error');
    }
  }

  _handleText(payload) {
    let parsed;
    try {
      parsed = JSON.parse(payload);
    } catch (e) {
      return;
    }
    this.messageListeners.forEach((cb) => cb(parsed));
  }

  _handleBinaryFrame(arrayBuffer) {
    try {
      const uri = `data:image/jpeg;base64,${arrayBufferToBase64(arrayBuffer)}`;
      this.frameListeners.forEach((cb) => cb(uri));
    } catch (e) {}
  }

  _emitStatus(status) {
    this.statusListeners.forEach((cb) => cb(status));
  }

  // Camera frames relayed from Unity (data:image/jpeg;base64,... URIs)
  onFrame(callback) {
    this.frameListeners.add(callback);
    return () => this.frameListeners.delete(callback);
  }

  // JSON text messages relayed from Unity (world/telemetry state)
  onMessage(callback) {
    this.messageListeners.add(callback);
    return () => this.messageListeners.delete(callback);
  }

  onStatusChange(callback) {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  // Matches the backend's DroneInputs model exactly: { t, p, r, y, timestamp }
  sendInputs({ t, p, r, y }) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ t, p, r, y, timestamp: Date.now() }));
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
    this.frameListeners.clear();
    this.messageListeners.clear();
    this.statusListeners.clear();
  }
}

export default new WebSocketService();
