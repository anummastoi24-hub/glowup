import readmeRaw from '../../flutter_app/README.md?raw';
import pubspecRaw from '../../flutter_app/pubspec.yaml?raw';
import launchJsonRaw from '../../flutter_app/.vscode/launch.json?raw';
import firebaseOptionsRaw from '../../flutter_app/lib/firebase_options.dart?raw';
import mainDartRaw from '../../flutter_app/lib/main.dart?raw';
import pinkThemeRaw from '../../flutter_app/lib/theme/pink_theme.dart?raw';
import authScreenRaw from '../../flutter_app/lib/screens/auth_screen.dart?raw';
import todoHomeScreenRaw from '../../flutter_app/lib/screens/todo_home_screen.dart?raw';
import routineScreenRaw from '../../flutter_app/lib/screens/routine_screen.dart?raw';
import productsScreenRaw from '../../flutter_app/lib/screens/products_screen.dart?raw';
import journalScreenRaw from '../../flutter_app/lib/screens/journal_screen.dart?raw';
import profileScreenRaw from '../../flutter_app/lib/screens/profile_screen.dart?raw';
import addTaskScreenRaw from '../../flutter_app/lib/screens/add_task_screen.dart?raw';
import widgetTestRaw from '../../flutter_app/test/widget_test.dart?raw';
import androidGradlePropsRaw from '../../flutter_app/android/gradle.properties?raw';
import androidSettingsGradleRaw from '../../flutter_app/android/settings.gradle?raw';
import androidBuildGradleRaw from '../../flutter_app/android/build.gradle?raw';
import androidWrapperPropsRaw from '../../flutter_app/android/gradle/wrapper/gradle-wrapper.properties?raw';
import androidAppBuildGradleRaw from '../../flutter_app/android/app/build.gradle?raw';
import androidManifestRaw from '../../flutter_app/android/app/src/main/AndroidManifest.xml?raw';
import androidMainActivityRaw from '../../flutter_app/android/app/src/main/kotlin/com/glowup/todo/MainActivity.kt?raw';
import androidStylesRaw from '../../flutter_app/android/app/src/main/res/values/styles.xml?raw';
import androidLaunchBgRaw from '../../flutter_app/android/app/src/main/res/drawable/launch_background.xml?raw';
import firestoreRulesRaw from '../../firestore.rules?raw';
import { buildProjectZipBytes } from './zipBuilder';

export async function downloadGlowupFlutterZip(): Promise<void> {
  const bytes = await buildProjectZipBytes({
    'README.md': readmeRaw,
    'pubspec.yaml': pubspecRaw,
    '.vscode/launch.json': launchJsonRaw,
    'lib/firebase_options.dart': firebaseOptionsRaw,
    'lib/main.dart': mainDartRaw,
    'lib/theme/pink_theme.dart': pinkThemeRaw,
    'lib/screens/auth_screen.dart': authScreenRaw,
    'lib/screens/todo_home_screen.dart': todoHomeScreenRaw,
    'lib/screens/routine_screen.dart': routineScreenRaw,
    'lib/screens/products_screen.dart': productsScreenRaw,
    'lib/screens/journal_screen.dart': journalScreenRaw,
    'lib/screens/profile_screen.dart': profileScreenRaw,
    'lib/screens/add_task_screen.dart': addTaskScreenRaw,
    'test/widget_test.dart': widgetTestRaw,
    'android/gradle.properties': androidGradlePropsRaw,
    'android/settings.gradle': androidSettingsGradleRaw,
    'android/build.gradle': androidBuildGradleRaw,
    'android/gradle/wrapper/gradle-wrapper.properties': androidWrapperPropsRaw,
    'android/app/build.gradle': androidAppBuildGradleRaw,
    'android/app/src/main/AndroidManifest.xml': androidManifestRaw,
    'android/app/src/main/kotlin/com/glowup/todo/MainActivity.kt': androidMainActivityRaw,
    'android/app/src/main/res/values/styles.xml': androidStylesRaw,
    'android/app/src/main/res/drawable/launch_background.xml': androidLaunchBgRaw,
    'firestore.rules': firestoreRulesRaw,
  });

  const blobBytes = new Uint8Array(bytes.byteLength);
  blobBytes.set(bytes);
  const blob = new Blob([blobBytes.buffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'glowup-flutter.zip';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
