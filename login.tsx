import { withKeyboardAwareScrollView } from '@/src/components/withKeyboardAwareScrollView'
import { account } from '@/src/lib/appwrite'
import { useAuthStore } from '@/src/store/auth'
import { useMessage } from '@/src/store/message'
import { useThemeStore } from '@/src/store/theme'
import { Entypo, Zocial } from '@expo/vector-icons'
import { useMutation } from '@tanstack/react-query'
import { makeRedirectUri } from 'expo-auth-session'
import { Image } from 'expo-image'
import { openAuthSessionAsync } from 'expo-web-browser'
import { useEffect } from 'react'
import { Platform, View } from 'react-native'
import { Models, OAuthProvider } from 'react-native-appwrite'
import { Text } from 'react-native-paper'
import _Button from '../../components/Button'
import { theme } from '../../themes'

const LoginScreen = () => {
  const setUser = useAuthStore((s) => s.setUser)
  const { isDarkMode } = useThemeStore()
  const _theme = isDarkMode ? theme.dark : theme.light
  const { setError } = useMessage()

  // On web: try to fetch user after redirect
  useEffect(() => {
    if (Platform.OS === 'web') {
      account
        .get()
        .then(setUser)
        .catch(() => {})
    }
  }, [])

  const mutation = useMutation({
    mutationFn: async (provider: 'google' | 'facebook' | 'apple') => {
      let _provider = OAuthProvider.Google

      if (provider === 'facebook') {
        _provider = OAuthProvider.Facebook
      } else if (provider === 'apple') {
        _provider = OAuthProvider.Apple
      }

      if (Platform.OS === 'web') {
        // Web: redirect to OAuth2 session (Appwrite handles login + redirect)
        const redirectUri = window.location.origin

        const url = account.createOAuth2Session({
          provider: _provider,
          success: redirectUri
        })

        window.location.href = url as any

        return
      } else {
        // Native: use expo-web-browser with custom scheme
        const redirectUri = makeRedirectUri({
          scheme: 'appwrite-callback-68b8885f003aa154b485'
        })

        const url: any = account.createOAuth2Token({
          provider: _provider,
          success: redirectUri
        })

        const result: any = await openAuthSessionAsync(url.href, redirectUri)

        const resultUrl = new URL(result.url)
        const secret = resultUrl.searchParams.get('secret') ?? ''
        const userId = resultUrl.searchParams.get('userId') ?? ''

        await account.createSession({ userId, secret })
        return await account.get()
      }
    },
    onSuccess: (user?: Models.User<Models.Preferences>) => {
      if (user) setUser(user)
    },
    onError: (err: any) => {
      console.error(err.message)
      setError('Something went wrong. Please try again.')
    }
  })

  return (
    <View className="flex-1 items-center">
      <View className="flex-1 max-w-sm">
        <View className="flex-1">
          {/* Logo */}
          <View className="items-center mt-12">
            <Image
              source={require('../../assets/images/logo.png')}
              className="w-40 h-40"
              contentFit="contain"
            />
            <Text className="-mt-5" variant="bodyLarge">
              OFW Tambayan Group
            </Text>
          </View>

          <View className="mt-12 items-center">
            <Text variant="titleLarge">Welcome back!</Text>
          </View>

          <View className="mt-5 items-center">
            <Text variant="bodyMedium">Join the OFW Tambayan Group</Text>
          </View>

          <View className="mt-6">
            <_Button
              buttonColor="#eb4034"
              textColor="#fff"
              icon={({ color }) => (
                <Entypo name="google-" size={20} color={color} />
              )}
              onPress={() => mutation.mutate('google')}
            >
              Continue with Google
            </_Button>
          </View>

          <View className="mt-3">
            <_Button
              buttonColor="#1877F2"
              textColor="#fff"
              icon={({ color }) => (
                <Entypo name="facebook" size={20} color={color} />
              )}
              onPress={() => mutation.mutate('facebook')}
            >
              Continue with Facebook
            </_Button>
          </View>

          <View className="mt-3">
            <_Button
              buttonColor="#191a1c"
              textColor="#fff"
              icon={({ color }) => (
                <Zocial name="appstore" size={20} color={color} />
              )}
            >
              Continue with Apple
            </_Button>
          </View>
        </View>

        {/* Legal text anchored at bottom */}
        <View className="items-center py-10">
          <Text variant="labelSmall">
            By continuing, you agree to our{' '}
            <Text style={{ color: _theme.colors.primary }}>Terms of Use</Text>{' '}
            and{' '}
            <Text style={{ color: _theme.colors.primary }}>Privacy Policy</Text>
            .
          </Text>
        </View>
      </View>
    </View>
  )
}

export default withKeyboardAwareScrollView(LoginScreen, {
  contentStyle: {}
})
