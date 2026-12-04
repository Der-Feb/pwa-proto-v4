import QRCode from 'qrcode'

/** Creates a high-error-correction QR image with the Travol-X mark in its center. */
export async function generateBrandedQr(value: string): Promise<string> {
  const canvas = document.createElement('canvas')
  await QRCode.toCanvas(canvas, value, {
    errorCorrectionLevel: 'H',
    width: 320,
    margin: 3,
    color: { dark: '#0B1317', light: '#FFFFFF' },
  })

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable for branded QR generation.')

  const icon = new Image()
  icon.src = '/icons/icon.svg'
  await new Promise<void>((resolve, reject) => {
    icon.onload = () => resolve()
    icon.onerror = () => reject(new Error('Travol-X icon could not be loaded.'))
  })

  const tileSize = canvas.width * 0.22
  const tileX = (canvas.width - tileSize) / 2
  const tileY = (canvas.height - tileSize) / 2
  const iconSize = tileSize * 0.78
  const iconInset = (tileSize - iconSize) / 2

  context.fillStyle = '#FFFFFF'
  context.fillRect(tileX, tileY, tileSize, tileSize)
  context.drawImage(icon, tileX + iconInset, tileY + iconInset, iconSize, iconSize)
  return canvas.toDataURL('image/png')
}
