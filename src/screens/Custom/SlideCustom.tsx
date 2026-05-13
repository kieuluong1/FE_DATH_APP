
import React from "react";
import { Text, View, StyleSheet, Image } from "react-native";
import Carousel from "pinar";

const data_slide = [
    {
        'image' : require('./../../assets/images/1.png')
    },
    {
        'image' : require('./../../assets/images/2.png')
    },
    {
        'image' : require('./../../assets/images/3.png')
    }
    
]
const SlideCustom = ({data}: any) => {
    return (
        <Carousel 
            loop={true}
            autoplayInterval={3000}
            autoplay={true}
        >
            {data_slide.map((value, index) => {
                return (
                    <View style={styles.slide1} key={index}>
                       <Image
                            source={value.image }
                            style={{ height: '100%', width: '100%' }}
                        />
                    </View>
                )
               
            })}
            
        </Carousel>
    );
}

const styles = StyleSheet.create({
    slide1: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#a3c9a8"
    },
    slide2: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#84b59f"
    },
    slide3: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#69a297"
    },
    text: {
      color: "#1f2d3d",
      opacity: 0.7,
      fontSize: 48,
      fontWeight: "bold"
    }
  });

export default SlideCustom;