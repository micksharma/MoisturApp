/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Visual from "./components/visual/index";
import VisualWithAI from "./components/VisualWithAI/index";
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import  Ionicons from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();


function App() {
  const isDarkMode = useColorScheme() === 'dark';



  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
       {/* <Visual />  */}
        {/* <VisualWithAI /> */}
       <NavigationContainer theme={isDarkMode ? DarkTheme : DefaultTheme}>
<Tab.Navigator
initialRouteName="Visual"
screenOptions={({ route }) => ({
headerShown: false,
tabBarActiveTintColor: isDarkMode ? '#fff' : '#000',
tabBarInactiveTintColor: 'gray',
tabBarIcon: ({ focused, color, size }) => {
// simple icon map, change names as you like
let iconName = 'apps';
if (route.name === 'Visual') {
iconName = focused ? 'eye' : 'eye-outline';
} else if (route.name === 'VisualWithAI') {
iconName = focused ? 'bulb' : 'bulb-outline';
}
return <Ionicons name={iconName} size={size ?? 24} color={color} />;
},

})}
>
<Tab.Screen name="Visual" component={Visual} />
<Tab.Screen name="VisualWithAI" component={VisualWithAI} options={{ title: 'Visual (AI)' }} />
</Tab.Navigator>
</NavigationContainer> 
    </SafeAreaProvider>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
