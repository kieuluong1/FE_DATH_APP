import { Button } from "react-native";
import { Text, View } from "react-native";

const XemReview = ({navigation}: any) => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Xem Review</Text>
            <Button title="Go to Home" onPress={() => navigation.navigate('Home')} />
        </View>
    );
}

export default XemReview;