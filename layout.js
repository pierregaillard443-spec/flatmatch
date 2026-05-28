import './globals.css';

export const metadata = {
  title: 'FlatMatch — Students to Students Housing Solution',
  description: 'Student to student flat matching in Madrid, Paris and London.',
  icons: {
    // Inline SVG favicon: a key on an accent-coloured rounded square.
    icon: [
      {
        url:
          "data:image/svg+xml," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#C75D3C"/><g fill="none" stroke="#FBF6EC" stroke-width="4" stroke-linecap="round"><circle cx="26" cy="26" r="9"/><line x1="32" y1="32" x2="46" y2="46"/><line x1="40" y1="44" x2="46" y2="38"/><line x1="44" y1="48" x2="50" y2="42"/></g></svg>`
          ),
        type: 'image/svg+xml',
      },
    ],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
