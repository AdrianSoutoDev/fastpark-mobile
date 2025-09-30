import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export default function useGetLocation() {
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState("Waiting..");

    const getLocation = async () => {
        let { granted } = await Location.requestForegroundPermissionsAsync();

        if (!granted) {
            setErrorMsg('Permission to access location was denied');
            return false;
        }
    
        let _location = await Location.getCurrentPositionAsync();
        setLocation(_location);     
    } 
    
    useEffect(() => {
        getLocation();
    }, []);

    return { location, errorMsg };
}