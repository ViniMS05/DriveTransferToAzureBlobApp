import './globals.css'

export const metadata = {
  title: 'Drive to Azure Transfer',
  description: 'Transfira arquivos do Google Drive para Azure Blob Storage',
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}

