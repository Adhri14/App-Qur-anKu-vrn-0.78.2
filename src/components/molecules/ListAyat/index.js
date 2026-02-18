/* eslint-disable arrow-body-style */
/* eslint-disable no-use-before-define */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
/* eslint-disable linebreak-style */
/* eslint-disable react/jsx-filename-extension */
import React, { useEffect } from "react";
import { I18nManager, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { IcStar } from "../../../assets";
import { Colors, Fonts } from "../../../utils";
import { Gap } from "../../atoms";
import { useTheme } from "../../atoms/Theme";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

const ListAyat = ({ number, title, arab, isAlFatihah, isPlay = false, onPress, onSave, isSave }) => {
    const { theme } = useTheme();
    useEffect(() => {
        // Mengaktifkan RTL
        I18nManager.allowRTL(false);
        I18nManager.forceRTL(false);
    }, []);

    if (isAlFatihah) {
        return (
            <View style={{ marginBottom: 30 }}>
                <Text
                    style={[
                        styles.arab,
                        { textAlign: "center", marginBottom: 10, color: theme.textAyat },
                    ]}>
                    {arab}
                </Text>
                <Text
                    style={[
                        styles.latin,
                        { textAlign: "center", color: theme.textAyat },
                    ]}>
                    {title}
                </Text>
            </View>
        );
    }
    return (
        <View>
            <View style={styles.container}>
                <View style={[styles.row, { backgroundColor: '#A6EAD94d' }]}>
                    <View style={styles.number}>
                        <IcStar />
                        <Text style={[styles.textNum]}>{number}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <TouchableOpacity onPress={onPress}>
                            <Ionicons name="share-social-sharp" color="#36DCB4" size={25} />
                        </TouchableOpacity>
                        {/* <TouchableOpacity onPress={onPress}>
                            <Ionicons name={isPlay ? 'pause' : 'play'} color="#36DCB4" size={25} iconStyle="solid" />
                        </TouchableOpacity> */}
                        <TouchableOpacity onPress={onSave}>
                            <MaterialIcons name={isSave ? 'bookmark' : 'bookmark-border'} color="#36DCB4" size={25} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <View style={styles.wrapper}>
                <Text style={[styles.arab, { color: theme.textAyat }]}>{arab}</Text>
            </View>
            <View style={styles.arti}>
                <Text style={[styles.latin, { color: theme.textAyat }]}>
                    {title}
                </Text>
                {/* <Text style={styles.ind}>{title}</Text> */}
            </View>
            <Gap
                height={1}
                backgroundColor={Colors.TintSecondary}
                marginTop={20}
                borderRadius={5}
            />
            <Gap height={30} />
        </View>
    );
};

export default ListAyat;

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
        flexDirection: "row",
        alignItems: "center",
    },
    number: {
        // width: 35,
        // height: 35,
        justifyContent: "center",
        alignItems: "center",
    },
    textNum: {
        fontFamily: Fonts.Medium,
        fontSize: 12,
        color: Colors.PrimaryColor,
        position: 'absolute',
        alignSelf: 'center',
        top: 12,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        width: '100%',
        paddingHorizontal: 10,
        borderRadius: 10,
        alignItems: 'center'
    },
    title: {
        fontFamily: 'Poppins-Medium',
        fontSize: 16,
        color: '#24375A',
        textAlign: "right",
    },
    subtitle: {
        fontFamily: 'Poppins-Medium',
        fontSize: 14,
        color: '#E1E1E1',
    },
    arab: {
        fontSize: Platform.OS === 'android' ? 28 : 35,
        color: '#24375A',
        textAlign: "right",
        fontFamily: Platform.OS === 'android' ? "LPMQ IsepMisbah" : "LPMQIsepMisbah",
        lineHeight: 75
        // fontFamily: 'Poppins-Medium'
        // fontFamily: "Traditional Arabic Regular",
    },
    arti: {
    },
    wrapper: {
        marginBottom: 10
    },
    latin: {
        fontFamily: 'Poppins-Regular',
        fontSize: 16,
        textAlign: 'justify'
    },
    ind: {
        fontFamily: 'Poppins-Regular',
        fontSize: 16,
        color: '#E1E1E1',
    },
});
