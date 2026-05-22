{
  "expo": {
    "name": "ab",
    "slug": "ab",
    "owner": "ab.hr",
    "version": "1.0.0",
    "orientation": "default",
    "icon": "./assets/app-icon.png",
    "userInterfaceStyle": "light",
    "newArchEnabled": true,
    "scheme": "ab",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "hr.ab.agroburza",
      "buildNumber": "1",
      "infoPlist": {
        "NSPhotoLibraryUsageDescription": "ab koristi fotografije za dodavanje slika uz oglase i profil.",
        "NSLocationWhenInUseUsageDescription": "ab koristi lokaciju za AB+ module i popunjavanje koordinata parcela.",
        "ITSAppUsesNonExemptEncryption": false
      }
    },
    "android": {
      "package": "hr.ab.agroburza",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/app-icon.png",
        "backgroundColor": "#ffffff"
      },
      "edgeToEdgeEnabled": true,
      "permissions": [
        "android.permission.READ_MEDIA_IMAGES",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.RECORD_AUDIO",
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.ACCESS_FINE_LOCATION"
      ]
    },
    "web": {
      "favicon": "./assets/app-icon.png"
    },
    "plugins": [
      [
        "expo-image-picker",
        {
          "photosPermission": "ab koristi fotografije za dodavanje slika uz oglase i profil."
        }
      ],
      [
        "expo-location",
        {
          "locationWhenInUsePermission": "ab koristi lokaciju za AB+ module i popunjavanje koordinata parcela."
        }
      ],
      "expo-font"
    ],
    "description": "ab.hr",
    "extra": {
      "eas": {
        "projectId": "f5bc86e1-0640-4bfb-9e2c-4d0b291e8d08"
      }
    }
  }
}
