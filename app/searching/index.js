import { useEffect } from "react";
import { Text, View, StyleSheet} from "react-native";
import { useColorScheme } from 'react-native';
import MapView from 'react-native-maps';
import { Marker, Circle } from 'react-native-maps';
import { supabase } from '../../utils/supabase';
import useGetLocation from '../../hooks/useGetLocation';
import useParkings from '../../hooks/useParkings';
import { Configuration } from '@/constants/Configuration';

// min * sec * milisec
const TIME_UPDATE_STATUS = Configuration.timeUpdateStatus || 500;
const RADIUS = Configuration.perimeter || 500;

export default function Page() {
  const { location, errorMsg } = useGetLocation();
  const { parkings, fetchParkings, addParking } = useParkings();

  let channel = null;

  const messageReceived = (payload) => {
      // 27752cde-3326-40f4-89a1-0c0d390834f2
      // {"latitude": 42.942015, "longitude": -7.669185 }   
      let obj = {
        latlng: { 
          latitude: payload.payload.latitude,
          longitude: payload.payload.longitude
        }
      }   
      addParking(obj);
  }

    const openListeningChannel = async () => {
      const { data: session } = await supabase.auth.getSession();
      if(session){
        channel = supabase.channel("new_parkings")
        await channel
          .on(
            'broadcast',
            { event: session.session.user.id },
            (payload) => messageReceived(payload)
          )
          .subscribe((status) => {
            console.log("subscribe: ", status);
          })
          console.log("subscrito al canal 'new_parkings' con evento: ", session.session.user.id);
      }
    }

    const updateStatusToSearching = async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        if(session){
          await supabase
            .from("searchers")
            .upsert([
              {
                user_id: session.session.user.id,
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }, 
            ]);
        }
      } catch (error) {
        console.error("Error saving searcher:", error);
      }
    }

    useEffect(() => {
      let interval = 0;

      const fetchData = async () =>{
        await fetchParkings(location.coords.latitude, location.coords.longitude);
        openListeningChannel();
        updateStatusToSearching();
        interval = setInterval(() => {
          updateStatusToSearching();
        }, TIME_UPDATE_STATUS);
      }

      if(location){
        fetchData();
      }

      // stop interval update when unmount component.
      return () => {
        if(interval) clearInterval(interval);
        if(channel) channel.unsubscribe();
      }
    }, [(location === null)]);

    let colorScheme = useColorScheme();
    let mapStyle = [];
    if(colorScheme === 'dark'){
       mapStyle = [
        {
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#242f3e"
            }
          ]
        },
        {
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#746855"
            }
          ]
        },
        {
          "elementType": "labels.text.stroke",
          "stylers": [
            {
              "color": "#242f3e"
            }
          ]
        },
        {
          "featureType": "administrative.locality",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#d59563"
            }
          ]
        },
        {
          "featureType": "poi",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#d59563"
            }
          ]
        },
        {
          "featureType": "poi.park",
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#263c3f"
            }
          ]
        },
        {
          "featureType": "poi.park",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#6b9a76"
            }
          ]
        },
        {
          "featureType": "road",
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#38414e"
            }
          ]
        },
        {
          "featureType": "road",
          "elementType": "geometry.stroke",
          "stylers": [
            {
              "color": "#212a37"
            }
          ]
        },
        {
          "featureType": "road",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#9ca5b3"
            }
          ]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#746855"
            }
          ]
        },
        {
          "featureType": "road.highway",
          "elementType": "geometry.stroke",
          "stylers": [
            {
              "color": "#1f2835"
            }
          ]
        },
        {
          "featureType": "road.highway",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#f3d19c"
            }
          ]
        },
        {
          "featureType": "transit",
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#2f3948"
            }
          ]
        },
        {
          "featureType": "transit.station",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#d59563"
            }
          ]
        },
        {
          "featureType": "water",
          "elementType": "geometry",
          "stylers": [
            {
              "color": "#17263c"
            }
          ]
        },
        {
          "featureType": "water",
          "elementType": "labels.text.fill",
          "stylers": [
            {
              "color": "#515c6d"
            }
          ]
        },
        {
          "featureType": "water",
          "elementType": "labels.text.stroke",
          "stylers": [
            {
              "color": "#17263c"
            }
          ]
        }
      ]
    }

    return (
      <View style={styles.container}>
        {
          !location
          ? <Text style={styles.paragraph}>{errorMsg}</Text>
          :
            <>
              <MapView style={styles.map}
                initialRegion={{
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                  latitudeDelta: 0.009,
                  longitudeDelta: 0.009
                }}
                customMapStyle={mapStyle}>
                <Circle
                  key={ (location.coords.latitude + location.coords.longitude).toString() }
                  center={ {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                  } }
                  radius={ RADIUS }
                  strokeWidth={1}
                  strokeColor={'#1a66ff'}
                  fillColor={'rgba(230,238,255,0.5)'} 
                />

                {parkings.map((marker, index) => (
                  <Marker
                    key={index}
                    coordinate={marker.latlng} />
                ))}
              </MapView>   
            </>
        }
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
    paragraph: {
      fontSize: 18,
      textAlign: 'center',
    },
    map: {
      width: '100%',
      height: '100%',
    },
  });