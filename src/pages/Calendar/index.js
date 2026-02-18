import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, RefreshControl, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import ThemeWrapper from "../../components/molecules/ThemeWrapper";
import { useTheme } from "../../components/atoms/Theme";
import { GestureHandlerRootView, ScrollView } from "react-native-gesture-handler";
import { Gap, HeaderTitle } from "../../components";
import { Colors, Fonts, getData, storeData, useForceUpdate } from "../../utils";
import Axios from "axios";
import { API_DATE, API_JADWAL_SHOLAT } from "../../config";
import { IlLighting } from "../../assets";
import { LocaleConfig, Calendar as CalendarRN } from "react-native-calendars";
import moment from "moment";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useIsFocused } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import BottomSheet, {
    BottomSheetModal,
    BottomSheetView,
    BottomSheetModalProvider,
    BottomSheetFlashList,
    BottomSheetScrollView,
    BottomSheetBackdrop,
} from '@gorhom/bottom-sheet';

const today = new Date();

const IconMasjid = () => {
    const { theme } = useTheme();
    return (
        <Svg fill={theme.backgroundColorSecond} height="35" width="35" version="1.1" id="Capa_1"
            viewBox="0 0 383.594 383.594">
            <Path d="M375.701,201.29c0-1.98-1.078-3.693-2.668-4.629c6.516-5.986,10.561-12.909,10.561-22.79
	c0-29.125-35.504-34.861-35.504-48.258c0,13.397-35.504,19.133-35.504,48.258c0,9.88,4.044,16.803,10.561,22.789
	c-1.59,0.936-2.668,2.648-2.668,4.63c0,2.875,2.253,5.201,5.09,5.355v28.777c-2.837,0.153-5.09,2.48-5.09,5.355
	c0,2.876,2.253,5.205,5.09,5.358v15.025h-66.557v-21.915h-7.639v-15.089h-0.633c13.466-13.113,21.715-28.355,21.715-49.633
	c0-60.061-66.449-76.349-78.719-101.6c2.155,0.536,4.375,0.826,6.614,0.826c8.364,0,16.176-3.724,21.432-10.217
	c1.828-2.263,3.285-4.783,4.329-7.492l0.162-0.421l-0.379,0.246c-4.421,2.865-9.556,4.38-14.849,4.38
	c-6.209,0-12.294-2.157-17.136-6.073c-9.198-7.449-12.541-19.877-8.316-30.927l0.161-0.42l-0.378,0.245
	c-2.43,1.577-4.592,3.526-6.425,5.792c-4.631,5.72-6.758,12.9-5.987,20.219c0.77,7.319,4.347,13.9,10.068,18.53
	c2.213,1.791,4.693,3.198,7.318,4.223c-10.849,25.883-79.213,41.769-79.213,102.688c0,21.277,8.246,36.52,21.713,49.633h-0.633
	v15.089h-7.637v21.915H58.021v-15.092c2.84-0.153,5.1-2.481,5.1-5.355c0-2.875-2.26-5.203-5.1-5.355v-28.779
	c2.84-0.153,5.1-2.48,5.1-5.355c0-1.979-1.082-3.691-2.675-4.626c6.514-5.984,10.561-12.907,10.561-22.788
	c0-29.125-35.508-34.865-35.508-48.263c0,13.397-35.5,19.138-35.5,48.263c0,9.882,4.047,16.805,10.563,22.788
	c-1.592,0.936-2.672,2.647-2.672,4.626c0,2.874,2.258,5.201,5.094,5.355v28.779c-2.836,0.154-5.094,2.481-5.094,5.355
	c0,2.873,2.258,5.201,5.094,5.355v15.092h-0.031v99.607H57.18v-38.402c0-15.941,22.84-26.385,22.84-26.385
	s22.838,10.443,22.838,26.385v38.402h56.912v-54.822c0-22.352,32.027-36.995,32.027-36.995s32.025,14.644,32.025,36.995v54.822
	h56.912v-38.402c0-15.941,22.838-26.385,22.838-26.385s22.84,10.443,22.84,26.385v38.402h44.227V261.16h-0.029v-15.025
	c2.836-0.152,5.092-2.481,5.092-5.358c0-2.875-2.256-5.203-5.092-5.355v-28.776C373.445,206.493,375.701,204.165,375.701,201.29z"/>
        </Svg>
    )
}

export default function Calendar() {
    const { theme } = useTheme();
    const { forceUpdate } = useForceUpdate();
    const [refreshing, setRefreshing] = useState(false);
    const isFocused = useIsFocused();
    const [data, setData] = useState({
        name: "",
    });
    const [date, setDate] = useState({
        day: "",
        month: "",
        year: "",
    });
    const [markedDates, setMarkedDates] = useState({});
    const [selectedDate, setSelectedDate] = useState(moment(today).format("YYYY-MM-DD"));
    const [schedulles, setSchedulles] = useState(undefined);
    const [provinces, setProvinces] = useState([]);
    const [cities, setCities] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState({
        province: "",
        city: "",
    });

    const bottomSheetModalRef = useRef(null);
    const bottomSheetProvinceRef = useRef(null);
    const bottomSheetCityRef = useRef(null);

    const snapPoints = useMemo(() => [0.1, '40%'], []);
    const snapPointsSheet = useMemo(() => [0.1, '48%'], []);
    const snapPoints2Sheet = useMemo(() => [0.1, '48%'], []);

    // callbacks
    const handlePresentModalPress = useCallback(() => {
        bottomSheetModalRef.current?.snapToIndex(1);
    }, []);
    const handleSheetChanges = useCallback((index) => {
        console.log('handleSheetChanges', index);
    }, []);

    LocaleConfig.locales['id'] = {
        monthNames: [
            'Januari',
            'Febuari',
            'Maret',
            'April',
            'Mei',
            'Juni',
            'Juli',
            'Agustus',
            'September',
            'Oktober',
            'November',
            'Desember',
        ],
        monthNamesShort: [
            'Jan',
            'Feb',
            'Mar',
            'Apr',
            'Mei',
            'Jun',
            'Jul',
            'Agu',
            'Sep',
            'Okt',
            'Nov',
            'Des',
        ],
        dayNames: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
        dayNamesShort: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
        today: 'Hari ini',
    };
    LocaleConfig.defaultLocale = 'id';

    const [dt, setDt] = useState(
        new Date()
            .toLocaleTimeString(navigator.language, {
                hour: "2-digit",
                minute: "2-digit",
            })
        // .replace(/(:\d{2}| [AP]M)$/, ""),
    );

    useEffect(() => {
        if (isFocused) {
            setTimeout(() => {
                getData("location").then(res => {
                    console.log('masuk sini');
                    if (res || res?.province, res?.city) {
                        console.log(res);
                        setSelectedLocation({ ...selectedDate, ...res });
                        getScheduled(res)
                    } else {
                        // Show Modal
                        bottomSheetModalRef.current?.snapToIndex(1);
                    }
                });
            }, 500);
        }
    }, []);

    useEffect(() => {
        // Ambil Data User di local storage
        getData("user").then(res => {
            setData({ name: res?.name });
        });

        // Ambil data provinsi dari API
        getProvince();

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
            getDataDate();
        }
    }, [refreshing]);

    const getDataDate = () => {
        Axios.get(`${API_DATE}/${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate() - 1}`).then(res => {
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

    const getSelectedDayEvents = (dateString) => {
        // Lakukan sesuatu dengan tanggal yang dipilih
        console.log('Selected Date:', dateString);
        // Misalnya set markedDates:
        setMarkedDates({
            [dateString]: {
                selected: true,
                marked: true,
                selectedColor: Colors.PrimaryColor,
            },
        });
        setSelectedDate(dateString);
    };

    const getProvince = () => {
        Axios.get(`${API_JADWAL_SHOLAT}/provinsi`).then(res => {
            console.log(res.data.data);
            setProvinces(res.data.data);
        }).catch(err => {
            console.log(err);
        })
    }

    const getCities = (name) => {
        Axios.get(`${API_JADWAL_SHOLAT}/kota?provinsi=${name}`).then(res => {
            setCities(res.data.data);
            // setSelectedLocation({ ...selectedLocation, city: res.data.data[0] });
        }).catch(err => {
            console.log(err.response);
        })
    }

    const getScheduled = (data) => {
        Axios.get(`${API_JADWAL_SHOLAT}/cari?provinsi=${data?.province?.id || selectedLocation?.province?.id}&kota=${data?.city?.id || selectedLocation?.city?.id}&tahun=${today.getFullYear()}&bulan=${today.getMonth() + 1}`).then(res => {
            const findData = res.data.data.find(item => item.key == selectedDate);
            if (findData && findData !== -1) {
                setSchedulles(findData);
            }
            bottomSheetModalRef.current?.close();
            bottomSheetProvinceRef.current?.close();
            bottomSheetCityRef.current?.close();
            if (selectedLocation.province && selectedLocation.city) {
                storeData("location", selectedLocation);
            } else {
                storeData("location", data);
            }
        }).catch(err => {
            console.log(err.response);
        })
    }

    // const findSchedulledPrayer = schedulles.find(item => item.key == selectedDate);

    // console.log(findSchedulledPrayer);

    return (
        <BottomSheetModalProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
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
                                <TouchableOpacity onPress={handlePresentModalPress} style={[styles.row, { justifyContent: 'flex-start', gap: 10, alignItems: 'center' }]}>
                                    <IconMasjid />
                                    <View>
                                        <Text style={[styles.city, { color: theme.textPrimary }]}>Jadwal Sholat Untuk</Text>
                                        {selectedLocation?.city && (
                                            <Text style={[styles.city, { fontSize: 10, fontFamily: Fonts.Regular, color: theme.textPrimary, textTransform: 'capitalize' }]}>{selectedLocation?.city?.name}</Text>
                                        )}
                                    </View>
                                </TouchableOpacity>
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
                            {/* <CalendarRN
                        minDate={today} // ISO format 'YYYY-MM-DD'
                        onDayPress={(day) => getSelectedDayEvents(day.dateString)}
                        style={{
                            marginBottom: 20,
                        }}
                        renderHeader={(date) => {
                            return (
                                <Text
                                    style={styles.titleHeader}>
                                    {moment(selectedDate || date).format("DD MMMM YYYY")}
                                </Text>
                            )
                        }}
                        // disabledDaysIndexes={[0, 6]}
                        theme={{
                            'stylesheet.calendar.main': {
                                container: {
                                    overflow: 'hidden',
                                    borderRadius: 20,
                                    padding: 0,
                                    borderWidth: 1,
                                    borderColor: 'rgba(184, 184, 184, 0.38)'
                                },
                                monthView: {
                                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                                },
                            },
                            textMonthFontFamily: Fonts.Medium,
                            textDayHeaderFontFamily: Fonts.Medium,
                            textDayFontFamily: Fonts.Regular,
                            selectedDayBackgroundColor: Colors.PrimaryColor,
                            textSectionTitleColor: Colors.Other,
                            textSectionTitleDisabledColor: Colors.Other,
                            monthTextColor: Colors.Other,
                            selectedDayTextColor: '#ffffff',
                            todayTextColor: Colors.BackgroundPrimary,
                            dayTextColor: Colors.TintPrimary,
                            textDisabledColor: '#ddd',
                            arrowColor: Colors.Other,
                        }}
                        headerStyle={{ backgroundColor: Colors.PrimaryColor }}
                        markedDates={markedDates}
                        renderArrow={(direction) => <Ionicons name={direction === 'left' ? 'arrow-back' : 'arrow-forward'} size={20} color={Colors.Other} />}
                    /> */}
                            {schedulles && (
                                <View style={styles.container}>
                                    <View style={styles.header}>
                                        <Text style={styles.titleHeader}>{moment(selectedDate).format('DD MMMM YYYY')}</Text>
                                    </View>
                                    <View style={styles.body}>
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Shubuh</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['subuh']}</Text>
                                        </View>
                                        <Gap height={10} />
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Terbit</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['terbit']}</Text>
                                        </View>
                                        <Gap height={10} />
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Dzuhur</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['dzuhur']}</Text>
                                        </View>
                                        <Gap height={10} />
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Ashar</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['ashar']}</Text>
                                        </View>
                                        <Gap height={10} />
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Maghrib</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['maghrib']}</Text>
                                        </View>
                                        <Gap height={10} />
                                        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'center' }]}>
                                            <Text style={[styles.city, { color: Colors.TintPrimary, fontSize: 14 }]}>Isya</Text>
                                            <Text style={[styles.time, { color: Colors.TintPrimary, fontSize: 14 }]}>{schedulles && schedulles['isya']}</Text>
                                        </View>
                                    </View>
                                </View>
                            )}
                        </ScrollView>
                    </View>
                    <BottomSheet
                        ref={bottomSheetModalRef}
                        onChange={handleSheetChanges}
                        snapPoints={snapPoints}
                        index={undefined}
                        // add bottom inset to elevate the sheet
                        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
                        handleStyle={{ backgroundColor: theme.backgroundColorMain, borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
                        handleIndicatorStyle={{
                            backgroundColor: theme.themeMode === 'dark' ? Colors.Other : Colors.TintPrimary,
                            // width: 50,
                            // height: 5,
                        }}
                    >
                        <BottomSheetView style={[styles.contentContainer, { backgroundColor: theme.backgroundColorMain }]}>
                            <Text style={[styles.city, { color: theme.textPrimary }]}>Lokasi Jadwal Sholat</Text>
                            <Gap height={20} />
                            <Text style={[styles.city, { color: theme.textPrimary, fontSize: 14 }]}>Provinsi</Text>
                            <Pressable style={[styles.row, { justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: theme.textPrimary, borderRadius: 10, padding: 10 }]} onPress={() => bottomSheetProvinceRef.current?.snapToIndex(1)}>
                                <Text style={[styles.city, { fontSize: 14, color: theme.textPrimary, textTransform: 'uppercase' }]}>{selectedLocation?.province ? selectedLocation?.province?.name : 'Pilih Provinsi'}</Text>
                                <Ionicons name="chevron-down" size={18} color={theme.textPrimary} />
                            </Pressable>
                            <Gap height={10} />
                            <Text style={[styles.city, { color: theme.textPrimary, fontSize: 14 }]}>Kota / Kabupaten</Text>
                            <Pressable style={[styles.row, { justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: theme.textPrimary, borderRadius: 10, padding: 10 }]} onPress={() => bottomSheetCityRef.current?.snapToIndex(1)}>
                                <Text style={[styles.city, { fontSize: 14, color: theme.textPrimary, textTransform: 'uppercase' }]}>{selectedLocation?.city ? selectedLocation?.city?.name : 'Pilih Kota / Kabupaten'}</Text>
                                <Ionicons name="chevron-down" size={18} color={theme.textPrimary} />
                            </Pressable>
                            <Gap height={20} />
                            <TouchableOpacity style={[styles.button, { backgroundColor: theme.backgroundColorSecond }]} onPress={() => {
                                getScheduled();
                            }}>
                                <Text style={styles.buttonText}>Aktifkan Lokasi</Text>
                            </TouchableOpacity>
                        </BottomSheetView>
                    </BottomSheet>
                    <BottomSheet
                        ref={bottomSheetProvinceRef}
                        snapPoints={snapPointsSheet}
                        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
                        handleStyle={{ backgroundColor: theme.backgroundColorMain, borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
                        enableDynamicSizing={false}
                        onChange={(index) => {
                            index === 1 ? getProvince() : null;
                        }}
                        handleIndicatorStyle={{
                            backgroundColor: theme.themeMode === 'dark' ? Colors.Other : Colors.TintPrimary,
                        }}
                    >
                        <BottomSheetScrollView style={[styles.contentContainer, { backgroundColor: theme.backgroundColorMain }]}>
                            <BottomSheetScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                                {provinces.map((item, index) => {
                                    return (
                                        <TouchableOpacity key={index} style={{ paddingVertical: 10 }} onPress={() => {
                                            setSelectedLocation({ ...selectedLocation, province: item });
                                            bottomSheetProvinceRef.current?.close();
                                            getCities(item.id);
                                        }}>
                                            <Text style={[styles.city, { color: theme.textPrimary, fontSize: 14, textTransform: 'uppercase' }]}>{item.name}</Text>
                                        </TouchableOpacity>
                                    )
                                })}
                            </BottomSheetScrollView>
                        </BottomSheetScrollView>
                    </BottomSheet>
                    <BottomSheet
                        ref={bottomSheetCityRef}
                        snapPoints={snapPoints2Sheet}
                        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
                        handleStyle={{ backgroundColor: theme.backgroundColorMain, borderTopLeftRadius: 10, borderTopRightRadius: 10 }}
                        enableDynamicSizing={false}
                        handleIndicatorStyle={{
                            backgroundColor: theme.themeMode === 'dark' ? Colors.Other : Colors.TintPrimary,
                        }}
                    >
                        <BottomSheetScrollView style={[styles.contentContainer, { backgroundColor: theme.backgroundColorMain }]}>
                            <BottomSheetScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                                {cities.map((item, index) => {
                                    return (
                                        <TouchableOpacity key={index} style={{ paddingVertical: 10 }} onPress={() => {
                                            setSelectedLocation({ ...selectedLocation, city: item });
                                            bottomSheetCityRef.current?.close();
                                        }}>
                                            <Text style={[styles.city, { color: theme.textPrimary, fontSize: 14, textTransform: 'uppercase' }]}>{item.name}</Text>
                                        </TouchableOpacity>
                                    )
                                })}
                            </BottomSheetScrollView>
                        </BottomSheetScrollView>
                    </BottomSheet>
                </ThemeWrapper>
            </GestureHandlerRootView>
        </BottomSheetModalProvider >
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        paddingHorizontal: 30
    },
    welcome: {
        marginTop: 20,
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
    container: {
        borderRadius: 20,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(184, 184, 184, 0.38)",
    },
    header: {
        backgroundColor: Colors.PrimaryColor,
        padding: 10,
    },
    titleHeader: {
        color: Colors.Other,
        fontFamily: Fonts.Bold,
        fontSize: 16,
        textAlign: "center",
    },
    body: {
        padding: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    contentContainer: {
        flex: 1,
        padding: 20,
    },
    button: {
        backgroundColor: Colors.PrimaryColor,
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonText: {
        color: Colors.Other,
        fontFamily: Fonts.Medium,
        fontSize: 16,
    },
});