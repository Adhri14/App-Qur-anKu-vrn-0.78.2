import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { BottomTab } from '../components';
import {
  About,
  Calendar,
  DetailSurah, Home, PageName,
  Search, Setting, SplashScreen, UpdateName
} from '../pages';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainApp = () => (
  <Tab.Navigator initialRouteName="Home" tabBar={(props) => <BottomTab {...props} />} screenOptions={{
    header: () => null
  }}>
    {/* <Tab.Screen name="Play" component={Play} options={{ tabBarVisible: false }} /> */}
    <Tab.Screen name="Home" component={Home} />
    <Tab.Screen name="Calendar" component={Calendar} />
    <Tab.Screen name="Setting" component={Setting} />
  </Tab.Navigator>
);

const Route = () => {
  return (
    <Stack.Navigator screenOptions={{ header: () => null }}>
      <Stack.Screen name="SplashScreen" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PageName" component={PageName} options={{ headerShown: false }} />
      <Stack.Screen name="MainApp" component={MainApp} options={{ headerShown: false }} />
      <Stack.Screen name="Search" component={Search} options={{ headerShown: false }} />
      <Stack.Screen name="DetailSurah" component={DetailSurah} options={{ headerShown: false }} />
      <Stack.Screen name="UpdateName" component={UpdateName} options={{ headerShown: false }} />
      <Stack.Screen name="About" component={About} options={{ headerShown: false }} />
    </Stack.Navigator>
  )
};

export default Route;
