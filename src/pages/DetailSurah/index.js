/* eslint-disable max-len */
/* eslint-disable arrow-body-style */
/* eslint-disable react/jsx-filename-extension */
// /* eslint-disable no-unused-vars */
// /* eslint-disable linebreak-style */
// /* eslint-disable no-use-before-define */
// /* eslint-disable react/jsx-filename-extension */
import Axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { FlatList, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ButtonBack, ListAyat, Skeleton } from "../../components";
import { useTheme } from "../../components/atoms/Theme";
import ThemeWrapper from "../../components/molecules/ThemeWrapper";
import { API_AYAT } from "../../config";
import { Colors, Fonts } from "../../utils";
import SoundPlayer from "react-native-sound-player";
import Ionicons from "react-native-vector-icons/Ionicons";
import Slider from "@react-native-community/slider";
import TrackPlayer, { State, Event } from "react-native-track-player";
import { useIsFocused } from "@react-navigation/native";
import Animated from "react-native-reanimated";
// import TrackPlayer, { Capability, Event, State } from "react-native-track-player";

const DetailSurah = ({ navigation, route }) => {
    const isFocused = useIsFocused();
    const { number, name } = route.params;
    const [data, setData] = useState([]);
    const [isPlay, setIsPlay] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [ayat, setAyat] = useState(null);
    const [listReady, setListReady] = useState(false);
    const flatlistRef = useRef(null);
    // const dispatch = useDispatch();
    // const { data } = useSelector((state) => state.detailReducer);

    useEffect(() => {
        if (isFocused) {
            TrackPlayer.reset();
            getAyat();
        }
    }, [isFocused]);

    useEffect(() => {
        //add listener on track change
        TrackPlayer.addEventListener(Event.PlaybackState, async (e) => {
            console.log('event playback state : ', e.state);
            if (e.state === State.Ended) {
                setIsPlay(false);
            }
        });
        TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, async (e) => {
            console.log('event playback active track changed : ', e);
            if (flatlistRef.current) {
                // setTimeout(() => {
                flatlistRef.current?.scrollToIndex({
                    animated: true,
                    index: e.index,
                    viewPosition: 0.1,
                });
                // }, 500);
            }
        });

        //monitor intterupt when other apps start playing music
        TrackPlayer.addEventListener(Event.RemoteDuck, e => {
            console.log(e);
            if (e.paused) {
                // if pause true we need to pause the music
                TrackPlayer.pause();
            } else {
                TrackPlayer.play();
            }
        });

        // return () => {
        //     //remove listener
        //     TrackPlayer.removeEventListener(Event.PlaybackState);
        //     TrackPlayer.removeEventListener(Event.RemoteDuck);
        // }
    }, []);

    const initialPlaylist = (data) => {
        TrackPlayer.setupPlayer().then(async () => {
            // The player is ready to be used
            // add the array of songs in the playlist
            await TrackPlayer.reset();
            await TrackPlayer.add(data);
            // TrackPlayer.play();
            // isReadyPlay.current = true;

            await TrackPlayer.updateOptions({
                stopWithApp: false,
                alwaysPauseOnInterruption: true,
                android: {
                    appKilledPlaybackBehavior: DefaultAudioServiceBehaviour,
                },
                capabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.SkipToNext,
                    Capability.SkipToPrevious,
                ],
                compactCapabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.SkipToNext,
                    Capability.SkipToPrevious,
                ],
                jumpInterval: 10,
                icon: Icon,
            });
        });
    }

    const getAyat = () => {
        Axios.get(`${API_AYAT(number)}`)
            .then(res => {
                console.log(res.data);
                setAyat(res.data.data);
                // setTotalAyat(res.data.data.numberOfVerses);
                let newData = [];
                if (Array.isArray(res.data.data.verses)) {
                    res.data.data.verses.map(item => {
                        const newObj = {
                            ...item,
                            id: item.number.inSurah,
                            url: item.audio.primary,
                            title: `${res.data.data.name.transliteration.id} Ayat ${item.number.inSurah}`,
                            artist: res.data.data.name.transliteration.id,
                            artwork: require('../../assets/illustration/Logo.png')
                        }
                        newData.push(newObj);
                    })
                }
                initialPlaylist(newData);
                setData(newData);
                setIsLoading(false);
            })
            .catch(err => {
                console.log(err);
            });
    };

    const onPlay = async () => {
        TrackPlayer.getPlaybackState().then(async (res) => {
            console.log('res', res.state);
            if (res.state === State.Ended) {
                await TrackPlayer.reset();
                await TrackPlayer.add(data);
                TrackPlayer.play();
                setIsPlay(true);
            } else if (res.state === State.Ready) {
                TrackPlayer.play();
                setIsPlay(true);
            } else if (res.state === State.Playing) {
                TrackPlayer.pause();
                setIsPlay(false);
            } else if (res.state === State.Paused) {
                TrackPlayer.play();
                setIsPlay(true);
            } else if (res.state === State.Stopped) {
                await TrackPlayer.reset();
                await TrackPlayer.add(data);
                TrackPlayer.play();
                setIsPlay(true);
            } else if (res.state === State.None) {
                await TrackPlayer.reset();
                await TrackPlayer.add(data);
                TrackPlayer.play();
                setIsPlay(true);
            }
        }).catch(err => {
            console.log(err);
        });
    }

    const onNextAyat = () => {
        TrackPlayer.skipToNext();
        TrackPlayer.play();
    }

    const onPrevAyat = () => {
        TrackPlayer.skipToPrevious();
        TrackPlayer.play();
    }

    const handleChange = (val) => {
        TrackPlayer.seekTo(val);
    }

    const { theme } = useTheme();

    // TrackPlayer.getPlaybackState().then((state) => {
    //     console.log(state);
    //     // if (state === State.Playing) {
    //     //     setIsPlay(true);
    //     // } else {
    //     //     setIsPlay(false);
    //     // }
    // });

    return (
        <ThemeWrapper>
            <View style={[styles.page, { backgroundColor: theme.backgroundColorSecond }]}>
                <StatusBar backgroundColor="transparent" translucent />
                <View
                    style={[
                        styles.row,
                        { backgroundColor: theme.backgroundColorSecond },
                    ]}>
                    <ButtonBack
                        backgroundColor={theme.backgroundColorInput3}
                        onPress={() => navigation.goBack()}
                    />
                    <View style={styles.rowItemsCenter}>
                        <Text style={styles.subtitle}>{ayat?.name?.transliteration?.id}</Text>
                        <View style={[styles.bullet, { backgroundColor: 'white' }]} />
                        <Text style={styles.subtitle}>{ayat?.numberOfVerses} Ayat</Text>
                    </View>
                </View>
                <FlatList
                    ref={flatlistRef}
                    data={data}
                    onLayout={() => setListReady(true)}
                    keyExtractor={(item) => item?.number?.inSurah}
                    style={[styles.body, { backgroundColor: theme.backgroundColorMain }]}
                    contentContainerStyle={{ paddingBottom: 60 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => {
                        return (
                            <ListAyat
                                number={item?.number?.inSurah}
                                title={item?.translation?.id}
                                arab={item?.text?.arab}
                            />
                        )
                    }}
                />
                {/* <ScrollView ref={flatlistRef} bounces={false} contentContainerStyle={{ flexGrow: 1 }}>
                    
                    <View
                        style={[
                            styles.body,
                            ,
                            { backgroundColor: theme.backgroundColorMain, paddingBottom: 60 },
                        ]}>
                        {name?.transliteration.id !== "Al-Fatihah" && name?.transliteration.id !== "At-Taubah" &&
                            !isLoading && (
                                <ListAyat
                                    isAlFatihah={
                                        name?.transliteration.id !==
                                            "Al-Fatihah"
                                            ? true
                                            : false
                                    }
                                    title={ayat && ayat?.preBismillah?.translation?.id}
                                    arab={ayat && ayat?.preBismillah?.text?.arab}
                                />
                            )}

                        {isLoading && (
                            <Skeleton type="loading-ayat" />
                        )}
                        {!isLoading && (
                            <>
                                {data.map((item, idxx) => (
                                    <ListAyat
                                        key={item?.number?.inSurah}
                                        number={item?.number?.inSurah}
                                        title={item?.translation?.id}
                                        arab={item?.text?.arab}
                                    // onPress={() => {
                                    //     // onPlay(item.audio.primary, idxx);
                                    //     onPlay(item);
                                    // }}
                                    // isPlay={playSurah && playSurah?.number?.inSurah === item?.number?.inSurah && playSurah?.play}
                                    />
                                ))}
                            </>
                        )}
                    </View>
                </ScrollView> */}
                {!isLoading && (
                    <View style={styles.floatingTrackPlayer}>
                        <View style={styles.trackPlayer}>
                            <View>
                                <Text style={styles.trackPlayerTitle}>{ayat?.name?.transliteration?.id}</Text>
                                <View style={styles.rowItemsCenter}>
                                    <Text style={styles.trackPlayerSubtit}>{ayat?.revelation?.id}</Text>
                                    <View style={styles.bullet} />
                                    <Text style={styles.trackPlayerSubtit}>{ayat?.numberOfVerses} Ayat</Text>
                                </View>
                            </View>
                            <View style={[styles.rowItemsCenter, { gap: 15 }]}>
                                <TouchableOpacity onPress={onPrevAyat}>
                                    <Ionicons name={'play-skip-back'} color="white" size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={onPlay}>
                                    <Ionicons name={isPlay ? 'pause' : 'play'} color="white" size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={onNextAyat}>
                                    <Ionicons name={'play-skip-forward'} color="white" size={20} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </ThemeWrapper>
    );
};

export default DetailSurah;

const styles = StyleSheet.create({
    page: {
        flex: 1,
    },
    body: {
        flex: 1,
        borderTopLeftRadius: 50,
        borderTopRightRadius: 50,
        marginTop: -50,
        paddingTop: 30,
        paddingHorizontal: 30,
    },
    row: {
        height: 200,
        alignItems: "center",
        flexDirection: "row",
        paddingHorizontal: 30,
        marginTop: -10,
    },
    title: {
        fontFamily: Fonts.Semibold,
        fontSize: 22,
        color: Colors.Other,
        textAlign: "right",
    },
    subtitle: {
        fontFamily: Fonts.Medium,
        fontSize: 16,
        color: Colors.Other,
        textAlign: "right",
    },
    arti: {
        marginLeft: 70,
    },
    floatingTrackPlayer: {
        position: "absolute",
        bottom: 20,
        left: 24,
        right: 24,
        padding: 10,
        backgroundColor: Colors.PrimaryColor,
        borderRadius: 40,
        paddingHorizontal: 16,
    },
    trackPlayer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    trackPlayerTitle: {
        fontSize: 14,
        fontFamily: Fonts.Medium,
        color: Colors.Other,
    },
    rowItemsCenter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },
    trackPlayerSubtit: {
        fontSize: 10,
        fontFamily: Fonts.Regular,
        color: Colors.Other,
    },
    bullet: {
        width: 5,
        height: 5,
        borderRadius: 5 / 2,
        backgroundColor: Colors.Other,
        marginHorizontal: 5,
    },
    trackPlayerSubtitle: {},
});
