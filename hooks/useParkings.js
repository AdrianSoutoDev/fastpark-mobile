import { supabase } from '../utils/supabase';
import { useState } from "react";
import { Configuration } from '@/constants/Configuration';

const PERIMETER = Configuration.perimeter || 500;

export default function useParkings() {
	const [parkings, setParkings] = useState([]);

  let listOfParkings = [];

	const fetchParkings = async (current_latitude, current_longitude) => {

    console.log(current_latitude, current_longitude)
  	try {
      const { data, error } = await supabase
        .rpc('distance', {
          current_latitude, 
          current_longitude, 
          perimeter: PERIMETER 
        });
      
      if (error) {
        console.error("Error getting parkings:", error);
        return;
      }

      let _parkings = [];
      data.forEach((d) => {
        let obj = {
          latlng: {
            latitude: d.latitude,
            longitude: d.longitude,
          },
        };
        _parkings.push(obj);
      });

			listOfParkings = _parkings;
			setParkings(listOfParkings);
    } catch (_) {
			listOfParkings = [];
			setParkings(listOfParkings);
    }
  };

	const addParking = (obj) => {
		listOfParkings = [...listOfParkings, obj];
		setParkings(listOfParkings);
	}

  return { parkings, fetchParkings, addParking};
}