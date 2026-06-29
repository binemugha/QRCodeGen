# QRCode Pro

A professional, privacy-first QR code generator that runs entirely in the browser. Built for website URLs with full support for text, email, phone numbers, WiFi networks, SMS, and vCard contacts.

## Features

- **Multiple input types**: URL, Text, Email, Phone, WiFi, SMS, vCard
- **Customization**: size, error correction level, foreground/background colors
- **Export**: download as PNG or SVG
- **Privacy**: all generation happens locally; no data is sent to any server
- **Dark mode**: automatic system preference with manual toggle
- **Responsive**: works great on desktop and mobile

## Usage

Open `index.html` in any modern web browser, or serve the folder with a static file server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Tech Stack

- HTML5, CSS3, vanilla JavaScript
- [QRCode.js](https://github.com/davidshimjs/qrcodejs) for QR generation
- Inter font from Google Fonts

## License

MIT
