/* eslint-disable react/jsx-filename-extension */
import React, { useState, useEffect, useContext } from "react";
import {
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Axios from "axios";
// import Geocoder from "react-native-geocoding";
// import Geolocation from "react-native-geolocation-service";
import { IcSearch, IlLighting } from "../../assets";
import { Gap, HeaderTitle } from "../../components/atoms";
import { Skeleton, Surah } from "../../components/molecules";
import { API_DATE, API_SURAH, time } from "../../config";
import { Colors, Fonts, getData } from "../../utils";
import { useTheme } from "../../components/atoms/Theme";
import ThemeWrapper from "../../components/molecules/ThemeWrapper";

const Home = ({ navigation }) => {
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [surah, setSurah] = useState([]);
    const [data, setData] = useState({
        name: "",
    });
    const [date, setDate] = useState({
        day: "",
        month: "",
        year: "",
    });

    const [dt, setDt] = useState(
        new Date()
            .toLocaleTimeString(navigator.language, {
                hour: "2-digit",
                minute: "2-digit",
            })
        // .replace(/(:\d{2}| [AP]M)$/, ""),
    );

    useEffect(() => {
        // Ambil data location
        // getDataLocation();

        // Ambil Data User di local storage
        getData("user").then(res => {
            setData({ name: res?.name });
        });

        // Ambil data surah di API
        getDataSurah();

        // Ambil data tanggal hijrah dari API
        getDataDate();

        setInterval(() => {
            setDt(
                new Date()
                    .toLocaleTimeString(navigator.language, {
                        hour: "2-digit",
                        minute: "2-digit",
                    })
                // .replace(/(:\d{2}| [AP]M)$/, ""),
            );
        });
    }, []);

    useEffect(() => {
        if (refreshing) {
            getDataSurah();
            getDataDate();
        }
    }, [refreshing]);

    const getDataSurah = () => {
        Axios.get(`${API_SURAH}`)
            .then(res => {
                console.log("cek api surah", res.data);
                setLoading(true);
                setSurah(res.data.data);
                setRefreshing(false);
            })
            .catch(err => {
                setLoading(true);
                setSurah([]);
                console.log(err);
            });
    };

    const getDataDate = () => {
        console.log("cek api date");
        const today = new Date();
        Axios.get(`${API_DATE}/${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate() - 1}`).then(res => {
            console.log("cek api date res", res.data);
            setDate({
                ...date,
                day: res.data.tanggal,
                month: res.data.namabulan,
                year: res.data.tahun,
            });
        }).catch(err => {
            console.log(err.response);
        })
    };

    const onRefresh = () => {
        setRefreshing(true);
        setLoading(false);
    }

    // const getDataLocation = () => {
    //   Geolocation.getCurrentPosition(
    //     (position) => {
    //       setLocation({
    //         latitude: position.coords.latitude,
    //         longitude: position.coords.longitude,
    //       });
    //       Geocoder.init('AIzaSyA9lrULTDsjJrF-gZ0gFe-zACV9WgXHmAo');
    //       Geocoder.from(position.coords.latitude, position.coords.longitude)
    //         .then((json) => {
    //           const addressComponent = json.results[0];
    //           console.log(addressComponent);
    //           setLocation({
    //             address: addressComponent,
    //           });
    //         })
    //         .catch((error) => console.log(error));
    //     },
    //     (error) => {
    //       // See error code charts below.
    //       setLocation({
    //         error: error.message,
    //       }),
    //       console.log(error.code, error.message);
    //     },
    //     {
    //       enableHighAccuracy: false,
    //       timeout: 10000,
    //       maximumAge: 100000,
    //     },
    //   );
    // };

    const { theme, isLoading } = useTheme();

    return (
        <ThemeWrapper>
            <View
                style={[
                    styles.page,
                    { backgroundColor: theme.backgroundColorMain },
                ]}>
                <StatusBar
                    translucent
                    backgroundColor={theme.backgroundColorMain}
                    barStyle={theme.themeMode === "dark" ? "light-content" : "dark-content"}
                    animated
                />
                <HeaderTitle />
                <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} showsVerticalScrollIndicator={false}>
                    <View style={styles.welcome}>
                        <Text
                            style={[
                                styles.title,
                                { color: theme.textSecondary },
                            ]}>
                            Assalamualaikum,
                        </Text>
                        <Text
                            style={[styles.name, { color: theme.textPrimary }]}>
                            {data.name !== null ||
                                data.name !== undefined ||
                                data.name !== ""
                                ? data.name
                                : "Unknown"}
                        </Text>
                    </View>
                    <Gap height={30} />
                    <View
                        style={[
                            styles.info,
                            { backgroundColor: theme.backgroundColorSecond },
                        ]}>
                        <IlLighting style={styles.illustration} />
                        <Text style={styles.date}>
                            {`${date?.day} ${date?.month} ${date?.year}`} H
                        </Text>
                        <View style={[styles.row]}>
                            <Text style={styles.city}>
                                Waktu anda saat ini :
                            </Text>
                            <Text style={styles.time}>{dt}</Text>
                        </View>
                    </View>
                    <Gap height={30} />
                    <View style={styles.row}>
                        <Text style={styles.surah}>Surah</Text>
                        <TouchableOpacity
                            style={styles.btn}
                            onPress={() => navigation.navigate("Search")}>
                            <IcSearch />
                        </TouchableOpacity>
                    </View>
                    <Gap height={30} />
                    <View style={styles.listSurah}>
                        {!loading && (
                            <Skeleton type="loading-surah" />
                        )}
                        {loading && (
                            <>
                                {surah.map(
                                    (item, index) =>
                                        index + 1 <= 10 && (
                                            <Surah
                                                key={item.number}
                                                number={item.number}
                                                title={
                                                    item.name.transliteration.id
                                                }
                                                subtitle={
                                                    item.revelation.id
                                                }
                                                arab={item.name.short}
                                                numberOfVerses={item.numberOfVerses}
                                                onPress={() =>
                                                    navigation.navigate(
                                                        "DetailSurah",
                                                        item,
                                                    )
                                                }
                                            />
                                        ),
                                )}
                            </>
                        )}
                        {surah.length > 0 && <Text
                            onPress={() => navigation.navigate("Search")}
                            style={[styles.buttonLink, { color: theme.textPrimary }]}>
                            Tampilkan lebih banyak
                        </Text>}
                        {!surah.length && <Text
                            style={[styles.buttonLink, { color: theme.textPrimary }]}>
                            Data tidak ditemukan
                        </Text>}
                    </View>
                </ScrollView>
            </View>
        </ThemeWrapper>
    );
};

export default Home;

const styles = StyleSheet.create({
    page: {
        flex: 1,
    },
    welcome: {
        marginTop: 20,
        marginLeft: 30,
    },
    title: {
        fontFamily: Fonts.Semibold,
        fontSize: 22,
    },
    name: {
        fontFamily: Fonts.Semibold,
        fontSize: 22,
    },
    info: {
        marginHorizontal: 30,
        position: "relative",
        borderRadius: 20,
        padding: 20,
        paddingVertical: 25,
        marginTop: -10,
    },
    date: {
        fontFamily: Fonts.Bold,
        fontSize: 20,
        color: Colors.Other,
        marginBottom: 15
    },
    illustration: {
        position: "absolute",
        right: 20,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        // marginTop: 17
    },
    city: {
        fontFamily: Fonts.Medium,
        fontSize: 16,
        color: Colors.Other,
    },
    time: {
        fontFamily: Fonts.Semibold,
        fontSize: 25,
        color: Colors.Other,
        marginRight: 15,
    },
    surah: {
        marginLeft: 30,
        fontFamily: Fonts.Semibold,
        fontSize: 22,
        color: Colors.PrimaryColor,
    },
    btn: {
        marginRight: 30,
    },
    listSurah: {
        flex: 1,
    },
    buttonLink: {
        textAlign: "center",
        color: Colors.TintPrimary,
        fontFamily: Fonts.Semibold,
    },
});
