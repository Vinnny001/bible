# BIBLE

A Swahili and English Bible app for Android, built with React and Vite and packaged with Capacitor.

## Features

- **Choose a language on first launch:** Kiswahili or English. The app's own text (menus, buttons) follows that choice and can be changed in Settings.
- **Translations**
  - Kiswahili: **SUV** (Swahili Union Version)
  - English: **KJV** (King James Version) and **BSB** (Berean Standard Bible)
- **Switch translation without losing your place.** Tap the translation pill (e.g. `SUV ▾`) while reading. The verse at the top of the screen stays at the top, at the same point within the verse, even in long chapters like Psalm 119.
- **Offline downloads.** Download any translation (about 1.6–2.6 MB each) to read without internet. Chapters you read online are also cached on the device.
- **Search** the full text of any downloaded translation, filtered by Old or New Testament.
- **Verse actions.** Tap verses to highlight them (4 colours), copy, share, bookmark, or compare them across all translations.
- **Reading comfort:** light, sepia and dark themes; text size, font and line spacing; option to hide verse numbers; swipe left or right to change chapter.
- **Remembers your place:** the app reopens at the book, chapter and verse where you stopped.
- **Android back button** closes the open panel or clears the verse selection before it exits the app.

## About NIV and BHN

NIV (Biblica) and Biblia Habari Njema (Bible Societies) are copyrighted, and no free source can legally provide their text. BSB is included as the modern English translation instead. To add NIV or BHN once you have a licence, add an entry to `src/lib/translations.js` and a loader for the licensed source in `src/lib/store.js`.

Scripture text comes from [bolls.life](https://bolls.life). The Swahili Union Version is published by the Bible Societies of Kenya and Tanzania. Check its licence terms before you publish the app on the Play Store.

## Development

```bash
npm install
npm run dev          # open http://localhost:5173 in a browser
npm run build        # production web build in dist/
```

## Android

Requirements: Android Studio (with Android SDK) and JDK 21.

```bash
npm run android:sync   # build the web app and copy it into android/
npm run android:open   # open the project in Android Studio
npm run android:run    # build and run on a connected device or emulator
npm run android:apk    # debug APK -> android/app/build/outputs/apk/debug/
```

### Release build (Play Store)

1. Create a signing key (keep it safe and **never commit it**):
   `keytool -genkey -v -keystore bible-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias bible`
2. In Android Studio choose **Build → Generate Signed App Bundle / APK** and select the key.
3. Before each release, increase `versionCode` and `versionName` in `android/app/build.gradle`.

The app id is `com.vinnny.bible`. Change it in `capacitor.config.json` and `android/app/build.gradle` before the first Play Store upload if you want a different one.

### Icon and splash screen

The source images are in `assets/`. After you change them, run `npm run assets` to regenerate every Android size.

## Project structure

```
src/
  App.jsx                 app state, navigation, downloads, verse actions
  components/Reader.jsx   chapter view and scroll-anchored translation switching
  components/*.jsx        top bar, book picker, translation sheet, downloads,
                          search, bookmarks, settings, compare
  lib/store.js            chapter loading, device cache (IndexedDB), downloads, search
  lib/translations.js     list of translations
  lib/i18n.js             Swahili and English app text
  data/books.json         66 books: Swahili and English names, chapter counts
android/                  Capacitor Android project
assets/                   icon and splash source images
```
