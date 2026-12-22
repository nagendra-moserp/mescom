import * as React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function useCachedResources() {
  const [isLoadingComplete, setLoadingComplete] = React.useState(false); // Load any resources or data that we need prior to rendering the app
  const [user, setUser] = React.useState(null); // Load any resources or data that we need prior to rendering the app

  React.useEffect(() => {
    async function loadResourcesAndDataAsync() {
      let user: any;
      try {
        user = JSON.parse((await AsyncStorage.getItem('user')) as string);
      } catch (e) {
        console.warn(e);
      } finally {
        setUser(user);
        setLoadingComplete(true);
      }
    }

    loadResourcesAndDataAsync();
  }, []);

  return {isLoadingComplete, user};
}
