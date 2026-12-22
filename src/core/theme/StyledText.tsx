import * as React from 'react';

import {Text, TextProps} from './Themed';
import {StyleSheet} from 'react-native';
import {ColorTheme, FontTheme} from './Colors';

export function MonoText(props: TextProps) {
  return <Text {...props} style={[props.style]} />;
}

export const BaseScreenStyle = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorTheme.BLUE_LIGHT,
  },
  textInput: {
    borderRadius: 4,
    fontSize: FontTheme.CONTROL_LABEL,
    paddingHorizontal: 5,
    paddingVertical: 2,
    backgroundColor: ColorTheme.BLUE_LIGHT,
    height: 35,
  },
  activityIndicatorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: ColorTheme.BLUE_LIGHT,
    opacity: 1,
  },
  activityIndicator: {
    backgroundColor: ColorTheme.WHITE,
    width: 45,
    height: 45,
    borderRadius: 45,
    justifyContent: 'center',
  },
  BaseButtonStyle: {
    backgroundColor: ColorTheme.BLUE,
    height: 40,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    width: '90%',
    marginVertical: 10,
  },
  BaseCenterAlignment: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  HeaderNavigationIcon: {
    color: ColorTheme.BLUE,
    fontSize: FontTheme.BACK_ICON_SIZE,
  },
});
