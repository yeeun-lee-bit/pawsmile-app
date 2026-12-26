import type { CapacitorConfig } from '@capacitor/cli'

/** appId는 android/gradle.properties의 pawsmile.applicationId와 같아야 한다. 출시 후에는 바꿀 수 없다. */
const config: CapacitorConfig = {
  appId: 'com.lystudio.pawsmile',
  appName: 'PAWSMILE',
  webDir: 'out',
  // WebView가 너무 오래되면 빈 화면 대신 업데이트 방법을 보여 준다.
  server: { errorPath: 'webview-update.html' },
  backgroundColor: '#fafaf7',
  android: {
    // CSS @layer를 지원하는 최소 버전. 99~110은 scripts/postcss-legacy.cjs가 화면을 맞춘다.
    minWebViewVersion: 99,
  },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_pawsmile', iconColor: '#365C48' },
    SystemBars: { style: 'LIGHT', initialViewportFitValueHint: 'cover' },
  },
}

export default config
