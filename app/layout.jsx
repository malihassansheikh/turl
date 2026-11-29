import './globals.css';

export const metadata = {
  title: 'TinyURL — URL Shortener & QR Code Generator',
  description: 'A polished TinyURL-inspired link shortener and QR code generator.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
