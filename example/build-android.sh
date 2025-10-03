##!/bin/sh
# echo Remove node_modules
# rm -rf node_modules
echo NPM INSTALL
npm install
cd android || return
echo 'Cleaning'
./gradlew clean
cd ..
 echo 'Clean Build Cache'
 cd android || return
 ./gradlew cleanBuildCache
 cd ..
echo 'Building Android'
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/build/intermediates/res/merged/release/
cd android || return
./gradlew app:assembleRelease --stacktrace
