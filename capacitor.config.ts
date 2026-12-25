import type { CapacitorConfig } from '@capacitor/cli'

/** appId는 android/gradle.properties의 pawsmile.applicationId와 같아야 한다. 출시 후에는 바꿀 수 없다. */
const config: CapacitorConfig = {
  appId: 'com.lystudio.pawsmile',
  appName: 'PAWSMILE',
  webDir: 'out',
  backgroundColor: '#fafaf7',
  android: {
    // Tailwind CSS 4가 필요로 하는 최소 WebView 버전
    minWebViewVersion: 111,
  },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_pawsmile', iconColor: '#365C48' },
    SystemBars: { style: 'LIGHT', initialViewportFitValueHint: 'cover' },
  },
}

export default config
