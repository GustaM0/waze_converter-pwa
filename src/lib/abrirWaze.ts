import { Capacitor } from '@capacitor/core'
import { AppLauncher } from '@capacitor/app-launcher'

export async function abrirWaze(link: string) {
  if (Capacitor.isNativePlatform()) await AppLauncher.openUrl({ url: link })
  else location.assign(link)
}
