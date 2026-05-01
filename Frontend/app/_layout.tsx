import { Stack } from "expo-router";
import { useEffect } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState } from "../src/store/store";
import { setUser, setLoading } from "../src/store/slices/authSlice";
import * as SecureStore from "expo-secure-store";
import { ActivityIndicator, View } from "react-native";

function InitialLayout() {
  const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    const checkUser = async () => {
      try {
        const userData = await SecureStore.getItemAsync('user');
        if (userData) {
          dispatch(setUser(JSON.parse(userData)));
        } else {
          dispatch(setLoading(false));
        }
      } catch (error) {
        dispatch(setLoading(false));
      }
    };
    checkUser();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
            animation: 'fade'
          }}
        />

      </Stack.Protected>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen
          name="(auth)"
          options={{
            headerShown: false,
            animation: 'fade'
          }}
        />
      </Stack.Protected>

    </Stack >
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <InitialLayout />
    </Provider>
  );
}
