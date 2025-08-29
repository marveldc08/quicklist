# QuickList (Expo)

Simple offline to-do list built with React Native + Expo. Persists using AsyncStorage.

## Install & Run

```bash
npm install
npm install @react-native-async-storage/async-storage
npx expo start
```

### Android (AAB for Play Console)
```bash
npm install -g eas-cli
eas login
eas build:configure
npm run build:android   # builds AAB (production profile)
```

To get a debug APK instead:
```bash
npm run build:apk
```

Then submit:
```bash
eas submit -p android --profile production
```

Remember to set a unique Android package in `app.json`.
