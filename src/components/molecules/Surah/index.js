/* eslint-disable no-use-before-define */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-filename-extension */
import React, { useEffect } from 'react';
import {
  StyleSheet, Text, TouchableOpacity, View, I18nManager,
  Platform
} from 'react-native';
import { IcStar } from '../../../assets';
import { Colors, Fonts } from '../../../utils';
import { Gap } from '../../atoms';
import { useTheme } from '../../atoms/Theme';

const Surah = ({
  number, title, subtitle, arab, onPress,
  numberOfVerses
}) => {
  const { theme } = useTheme();

  // I18nManager.allowRTL(false);
  // I18nManager.forceRTL(false);

  return (
    <TouchableOpacity activeOpacity={0.5} onPress={onPress} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.number}>
          <IcStar />
          <Text style={styles.textNum}>{number}</Text>
        </View>
        <View style={styles.row}>
          <View style={styles.wrapper}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
            <View style={styles.rowItemsCenter}>
              <Text style={[styles.subtitle, { color: theme.textPrimary, opacity: 0.45 }]}>
                {subtitle}
              </Text>
              <View style={styles.bullet} />
              <Text style={[styles.subtitle, { color: theme.textPrimary, opacity: 0.45 }]}>
                {numberOfVerses} Ayat
              </Text>
            </View>
            {/* <Text style={[styles.subtitle, { color: theme.textPrimary, opacity: 0.45 }]}>{subtitle} <View style={styles.bullet} /> {numberOfVerses} Verses</Text> */}
          </View>
          <Text style={styles.arab}>{arab}</Text>
        </View>
      </View>
      <Gap height={1} backgroundColor={Colors.TintSecondary} marginTop={20} borderRadius={5} />
    </TouchableOpacity>
  );
};

export default Surah;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 30,
    marginBottom: 20,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  number: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textNum: {
    fontFamily: Fonts.Medium,
    fontSize: 12,
    color: Colors.PrimaryColor,
    position: 'absolute',
    alignSelf: 'center',
    top: 12,
  },
  wrapper: {
    marginLeft: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
    marginTop: 5,
  },
  rowItemsCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  title: {
    fontFamily: Fonts.Medium,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: Fonts.Medium,
    fontSize: 14,
    color: Colors.TintSecondary,
  },
  arab: {
    // fontFamily: Fonts.Regular,
    fontFamily: Platform.OS === 'android' ? "LPMQ IsepMisbah" : "LPMQIsepMisbah",
    fontSize: 18,
    color: Colors.PrimaryColor,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 5 / 2,
    backgroundColor: Colors.TintSecondary,
    marginHorizontal: 5,
  }
});
