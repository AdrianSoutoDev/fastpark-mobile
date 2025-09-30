import { useEffect } from "react";
import { Link } from 'expo-router';
import { View, StyleSheet, Button } from "react-native";
import * as Location from 'expo-location';
import { supabase } from '../utils/supabase';

export default function Index() {

  useEffect(() => {
    const anonimousLogin = async () => { 
      const { data: session } = await supabase.auth.getSession();
      if(!session.session){
        await supabase.auth.signInAnonymously();      
      }
    }
 
    anonimousLogin();
  }, []);
  
  const letFreeParking = async () => {
        let { granted } = await Location.requestForegroundPermissionsAsync();

        if (granted) {
          let location = await Location.getCurrentPositionAsync();

          if(location){
            try {
             await supabase
               .from("free_parkings")
               .insert([
                 {
                   latitude: location.coords.latitude,
                   longitude: location.coords.longitude,
                 },
               ]);
            } catch (error) {
              console.error('Error saving free parking:', error);
            }
          }
        }
  }

  return (
    <View style={styles.container}>
      <Button
        style={styles.button}
        onPress={letFreeParking}
        title="Let free parking"
      />
      <Link style={styles.link} push href="/searching">
        Search free parkings
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  button: {
    padding: 5,
  },
  link: {
    marginTop: 5
  }
});