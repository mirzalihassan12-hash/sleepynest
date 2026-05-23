const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

config.resolver.sourceExts.push('cjs')

// Disable package exports so Metro uses the react-native field
// instead of the browser bundle — fixes Firebase auth registration error
config.resolver.unstable_enablePackageExports = false

module.exports = config
