import {StyleSheet} from 'react-native';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme, FontTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  baseContainer: {
    flex: 1,
  },
  ScreenHeaderContainer: {
    flexDirection: 'row',
    marginTop: 30,
    // position: 'absolute',
  },
  HeaderNavigationContainer: {
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  HeaderTitleContainer: {
    minHeight: 50,
    justifyContent: 'center',
  },
  HeaderTitleTextContainer: {
    color: ColorTheme.BLUE,
    fontSize: FontTheme.TITLE_SIZE,
    justifyContent: 'center',
  },
  registerContainer: {
    // alignItems: 'center',
    // justifyContent: 'flex-end',
    // marginTop: '50%',
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  iconStyle: {fontSize: FontTheme.ICON_SIZE, color: ColorTheme.BLUE},
  outerCircle: {
    borderColor: 'black',
    borderRadius: 50,
    width: 100,
    height: 100,
    backgroundColor: ColorTheme.WHITE,
    opacity: 0.5,
    ...BaseStyle.BaseCenterAlignment,
  },
  innerCircle: {
    borderColor: ColorTheme.BLUE,
    borderWidth: 1,
    borderRadius: 50,
    width: 60,
    height: 60,
    opacity: 0.5,
    backgroundColor: ColorTheme.BLUE_LIGHT,
    ...BaseStyle.BaseCenterAlignment,
  },

  descriptionContainer: {
    alignSelf: 'center',
    marginBottom: 50,
  },
  mainText: {
    paddingHorizontal: '25%',
    color: ColorTheme.BLUE,
    textAlign: 'center',
    marginVertical: 20,
  },
  subText: {
    paddingHorizontal: '10%',
    color: ColorTheme.GRAY_DARK,
    textAlign: 'center',
  },
  controlContainer: {
    // flex: 5,
    justifyContent: 'center',
    alignItems: 'center',
    // minHeight: 400,
  },
  timeContainer: {
    ...BaseStyle.BaseCenterAlignment,
  },
  buttonContainer: {
    width: '100%',
    ...BaseStyle.BaseCenterAlignment,
    minHeight: 40,
  },
  registerControlContainer: {
    flexDirection: 'row',
    borderRadius: 6,
    marginHorizontal: '10%',
  },
  otpControlContainer: {
    width: 300,
    alignItems: 'center',
  },
  otpControl: {
    letterSpacing: 10,
    textAlign: 'center',
  },
});
