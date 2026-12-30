import * as React from 'react';
import {View, TextInput, Animated, Platform} from 'react-native';

import {ColorTheme} from './Colors';
import {Icon, Text, useThemeColor} from './Themed';
import I18n from 'i18n-js';
import {ControlErrorModel} from '../models/BaseScreenModel';
import {Geti18Name} from '../../i18n/i18n';

export type TextInputProps = TextInput['props'] & {
  label: string;
  labelAlign?: 'center';
  characters?: any;
  error?: ControlErrorModel;
  textAlign?: any;
  regex?: RegExp;
  lightColor?: string;
  darkColor?: string;
};

class LabelTextInput extends React.Component<
  TextInputProps & {inputBackground: string; background: string}
> {
  private animatedIsFocused: any;
  state = {
    isActive: false,
    isFocused: false,
  };

  UNSAFE_componentWillMount() {
    this.animatedIsFocused = new Animated.Value(0);
  }

  componentDidUpdate() {
    let {value} = this.props;

    const {isActive, isFocused} = this.state;
    const activeState = isFocused || isActive || value;

    Animated.timing(this.animatedIsFocused, {
      toValue: activeState ? 1 : 0,
      duration: 100,
      useNativeDriver: true,
    }).start();
  }

  handleFocus = () => this.setState({isFocused: true});

  handleBlur = () => this.setState({isFocused: false});

  handleChange = () => {};

  render() {
    let {
      label,
      inputBackground,
      background,
      value,
      editable,
      multiline,
      error,
      onChangeText,
      labelAlign,
      autoCapitalize,
      textAlign,
      regex,
      ...props
    } = this.props;
    if (editable === undefined) {
      editable = true;
    }
    const {isActive, isFocused} = this.state;
    const activeState = isFocused || isActive || value;
    const labelStyle = {
      fontSize: !activeState ? 18 : 16,
      // fontSize: this.animatedIsFocused.interpolate({
      //     inputRange: [0, 1],
      //     outputRange: [18, 16],
      // }),
      color: !activeState ? ColorTheme.GRAY_DARK : ColorTheme.BLUE,
      // color: this.animatedIsFocused.interpolate({
      //     inputRange: [0, 1],
      //     outputRange: [ColorTheme.GRAY_DARK, ColorTheme.BLUE],
      // }),
    };

    const inputStyle = {
      minHeight: 40,
      fontSize: 18,
      paddingHorizontal: 10,
      paddingVertical: multiline ? 0 : 5,
      // borderRadius: 6,
      color: ColorTheme.GRAY_DARK,
      // borderBottomWidth: 1,
      // borderBottomColor: !isFocused ? ColorTheme.GRAY_DARK : ColorTheme.BLUE,
      backgroundColor: !editable
        ? background
        : activeState
        ? inputBackground
        : 'transparent',
      // letterSpacing: 3,
      borderBottomColor: ColorTheme.BLUE,
      // borderBottomWidth: (error && error.message) ? 1 : 0,
      borderBottomWidth: isFocused ? 2 : 1,
      width: '100%',
      // textTransform,
      textAlign: textAlign ? textAlign : null,
    };
    const labelViewStyle = {
      height: 40,
      paddingHorizontal: 10,

      left: 0,
      // top: !isFocused ? 35 : 0,
      backgroundColor: activeState ? 'transparent' : inputBackground,
      paddingTop: activeState ? 12 : 10,
      borderRadius: 6,

      transform: [
        {
          translateY: this.animatedIsFocused.interpolate({
            inputRange: [0, 1],
            outputRange: [40, 0], // 0 : 150, 0.5 : 75, 1 : 0
          }),
        },
      ],
    };

    return (
      <View style={{width: '100%'}}>
        <Animated.View style={labelViewStyle}>
          <View
            style={{
              width: '100%',
              justifyContent: labelAlign
                ? (labelAlign as any)
                : 'space-between',
              flexDirection: 'row',
            }}>
            <Animated.Text style={labelStyle}>{label}</Animated.Text>
            {error && error.optional && !activeState && (
              <Text style={{fontSize: 10, fontStyle: 'italic'}}>
                {Geti18Name('Optional')}
              </Text>
            )}
          </View>
        </Animated.View>

        <View
          style={{
            width: '100%',
            marginBottom: error && error.message ? 40 : 0,
          }}>
          <TextInput
            // ref={ref}
            {...props}
            style={inputStyle}
            onFocus={this.handleFocus}
            onBlur={this.handleBlur}
            editable={editable}
            value={value}
            // secureTextEntry={Platform.OS === 'ios' ? false : true}
            // keyboardType={Platform.OS === 'ios' ? null : 'visible-password'}
            autoCapitalize={autoCapitalize}
            multiline={multiline}
            onChangeText={value => {
              // value = value.toUpperCase();

              // this.setState({ isActive: !!value.length })
              if ((!!regex && (regex.test(value) || value == '')) || !regex) {
                onChangeText?.call(this, value);
                // this.updateStateData({ phoneNumber });
              }
            }}
          />
        </View>
        {error && error.message && (
          <React.Fragment>
            <View
              style={{
                position: 'absolute',
                bottom: 7,
                right: 7,
              }}>
              <Icon
                type={'MaterialIcons'}
                name="error"
                color={ColorTheme.RED}
              />
            </View>
            <View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                marginTop: 80,
                right: 7,
                paddingHorizontal: 10,
              }}>
              <Text style={{color: ColorTheme.RED}}>{error.message}</Text>
            </View>
          </React.Fragment>
        )}
      </View>
    );
  }
}

export const LabelTextInputRef = React.forwardRef(
  (props: TextInputProps, ref) => {
    const inputBackground = useThemeColor(
      {light: props.lightColor, dark: props.darkColor},
      'inputBackground',
    );
    const disabledControl = props.editable ? 'background' : 'disabledControl';
    const background = useThemeColor(
      {light: props.lightColor, dark: props.darkColor},
      disabledControl as any,
    );
    return (
      <LabelTextInput
        {...props}
        inputBackground={inputBackground}
        background={background}
      />
    );
  },
);
