import * as React from 'react';

import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import Foundation from 'react-native-vector-icons/Foundation';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {WebView as DefaultWebView} from 'react-native-webview';

import {
  Text as DefaultText,
  View as DefaultView,
  ActivityIndicator as DefaultActivityIndicator,
  TouchableOpacity as DefaultTouchableOpacity,
  StyleProp,
  TextStyle,
  TextInput as DefaultTextInput,
  StatusBar as DefaultStatusBar,
  ViewStyle,
  Platform,
  Alert,
} from 'react-native';
import {Picker as DefaultPicker} from '@react-native-picker/picker';

import useColorScheme from '../hooks/useColorScheme';
import {useState} from 'react';
import I18n from 'i18n-js';

import {ControlErrorModel} from '../models/BaseScreenModel';
import Layout from '../constants/Layout';
import Colors, {ColorTheme, ColorTheme2} from './Colors';
import {Geti18Name} from '../../i18n/i18n';

export function useThemeColor(
  props: {light?: string; dark?: string},
  colorName: keyof typeof Colors.light & keyof typeof Colors.dark,
) {
  const theme = useColorScheme();
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  } else {
    return Colors[theme][colorName];
  }
}

type ThemeProps = {
  lightColor?: string;
  darkColor?: string;
};

export type TextProps = ThemeProps &
  DefaultText['props'] & {type?: 'H' | 'T' | 'B' | 'L'};
export type ViewProps = ThemeProps &
  DefaultView['props'] & {
    overrideBackground?: boolean;
    borderRadius?: number;
  };
export type ActivityIndicatorProps = ThemeProps &
  DefaultActivityIndicator['props'];
export type StatusBarProps = ThemeProps &
  DefaultStatusBar['props'] & {
    type: 'light' | 'dark';
    isEmployee?: boolean;
  };
export type TouchableOpacityProps = ThemeProps &
  DefaultTouchableOpacity['props'];
export type ImageCaptureProps = ThemeProps &
  DefaultTouchableOpacity['props'] & {
    labelText: string;
  };
export type TouchableOpacityButtonProps = ThemeProps &
  DefaultTouchableOpacity['props'] & {
    text: string;
    textStyle?: StyleProp<TextStyle>;
    inProgress?: boolean;
  };
export type RadioButtonProps = ThemeProps &
  DefaultTouchableOpacity['props'] & {selected: boolean};
export type CheckboxProps = ThemeProps &
  DefaultTouchableOpacity['props'] & {selected: boolean};
export type TextInputProps = ThemeProps &
  DefaultTextInput['props'] & {
    viewContainerStyle?: StyleProp<ViewStyle>;

    regex?: RegExp;
  };
export type TextInputLabelProps = ThemeProps &
  DefaultTextInput['props'] & {labelText?: string; isError: boolean};
export type PickerProps = ThemeProps &
  DefaultPicker<any>['props'] & {
    labelText: string;
    options: Array<any>;
    addEmptyOption?: boolean;
    labelKey?: string;
    valueKey?: string;
    addOtherLabel?: string;
    error?: ControlErrorModel;
  };

export function Text(props: TextProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  const color = useThemeColor({light: lightColor, dark: darkColor}, 'text');
  let fontSize = 13;
  let fontWeight: any = '500';
  if (props.type == 'H') {
    fontSize = 18;
    fontWeight = 'bold';
  } else if (props.type == 'T') {
    fontSize = 15;
  } else if (props.type == 'B') {
    fontWeight = 'bold';
    fontSize = 15;
  } else if (props.type == 'L') {
    fontSize = 18;
  }
  const customTextStyle = {
    color,
    fontSize,
    fontWeight,
    fontFamily: 'roboto',
  };

  return <DefaultText style={[customTextStyle, style]} {...otherProps} />;
}

export function View(props: ViewProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  // const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background')
  return <DefaultView style={[{}, style]} {...otherProps} />;
}

export function BGView(props: ViewProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  const backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'background',
  );
  return <DefaultView style={[{backgroundColor}, style]} {...otherProps} />;
}

export function ScreenView(props: ViewProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  const screenBackground = useThemeColor(
    {light: lightColor, dark: darkColor},
    'screenBackground',
  );
  return (
    <DefaultView
      style={[{backgroundColor: screenBackground}, style]}
      {...otherProps}
    />
  );
}

export function ShadowView(props: ViewProps) {
  const {style, lightColor, darkColor, borderRadius, ...otherProps} = props;
  const shadow = useThemeColor({light: lightColor, dark: darkColor}, 'shadow');
  const opacityBackground = useThemeColor(
    {light: lightColor, dark: darkColor},
    'opacityBackground',
  );
  const shadowBorderColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'shadowBorderColor',
  );
  const customStyle = {
    // shadowColor: shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 5,
    backgroundColor: opacityBackground,
    // borderBottomColor: shadowBorderColor,
    // borderBottomWidth: 1.5,
    borderRadius: borderRadius ? borderRadius : 6,
  };
  return <DefaultView style={[style, customStyle]} {...otherProps} />;
}

export function ActivityIndicator(props: ActivityIndicatorProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  const backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'background',
  );
  return (
    <DefaultActivityIndicator
      style={[{backgroundColor}, style]}
      {...otherProps}
    />
  );
}

export function StatusBar(props: StatusBarProps) {
  const {type, lightColor, darkColor, isEmployee, ...otherProps} = props;
  const theme = useColorScheme();
  let tint = useThemeColor({light: lightColor, dark: darkColor}, 'tint');
  let backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'background',
  );
  let content: any = 'light-content';
  if (type == 'light' && theme == 'light') {
    content = 'dark-content';
    tint = backgroundColor;
  }
  if (isEmployee) {
    tint = ColorTheme2(true).BLUE;
  }

  // console.log(type, tint, isEmployee, theme);
  return (
    <DefaultStatusBar
      backgroundColor={tint}
      barStyle={content}
      {...otherProps}
    />
  );
}

export function TouchableOpacityButton(props: TouchableOpacityButtonProps) {
  let {
    style,
    lightColor,
    darkColor,
    text,
    textStyle,
    disabled,
    inProgress,
    ...otherProps
  } = props;
  const tint = useThemeColor({light: lightColor, dark: darkColor}, 'tint');

  let backgroundColor = disabled ? ColorTheme.GRAY_DARK : ColorTheme.BLUE;
  // if (disabled === true) {
  //   backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'disabledButton')
  // }
  const customTextStyle = {
    color: 'white',
    fontSize: 20,
  };
  textStyle = [{...customTextStyle}, {...(textStyle as any)}];
  return (
    <DefaultTouchableOpacity
      style={[
        {
          backgroundColor,
          marginVertical: 10,
          height: 40,
          borderRadius: 6,
          justifyContent: 'center',
          alignItems: 'center',
          width: Layout.window.width - 20,
        },
        style,
      ]}
      disabled={disabled}
      {...otherProps}>
      {inProgress ? (
        <ActivityIndicator
          animating={inProgress}
          size="small"
          style={{backgroundColor: 'transparent'}}
          color={ColorTheme.GRAY_LIGHT}
        />
      ) : (
        <DefaultText style={textStyle}>{text}</DefaultText>
      )}
    </DefaultTouchableOpacity>
  );
  // return <DefaultTouchableOpacity style={[{
  //   backgroundColor,
  //   marginVertical: 10,
  //   height: 40, borderRadius: 6, justifyContent: 'center', alignItems: 'center', width: '90%'
  // }, style]} disabled={disabled} {...otherProps} >

  //   {inProgress ? (
  //     <ActivityIndicator animating={inProgress} size="small" style={{ backgroundColor: 'transparent' }} color={ColorTheme.GRAY_LIGHT} />
  //   ) : (
  //       <DefaultText style={textStyle}>
  //         {text}
  //       </DefaultText>
  //     )}
  // </DefaultTouchableOpacity>;
}

export function RadioButton(props: RadioButtonProps) {
  let {style, lightColor, darkColor, selected, disabled, ...otherProps} = props;
  let radioButtonColor =
    disabled || !selected ? ColorTheme.GRAY_DARK : ColorTheme.BLUE;
  return (
    <DefaultTouchableOpacity
      disabled={disabled}
      style={{
        width: 20,
        height: 20,
        borderRadius: 20,
        borderColor: radioButtonColor,
        borderWidth: 2,
        padding: 2,
      }}
      {...otherProps}>
      <View
        style={{
          backgroundColor: radioButtonColor,
          borderRadius: 20,
          height: '100%',
          width: '100%',
          overflow: 'hidden',
        }}></View>
    </DefaultTouchableOpacity>
  );
}

export function CheckBox(props: CheckboxProps) {
  let {style, lightColor, darkColor, selected, disabled, ...otherProps} = props;
  let radioButtonColor =
    disabled || !selected ? ColorTheme.GRAY_DARK : ColorTheme.BLUE;
  return (
    <DefaultTouchableOpacity
      disabled={disabled}
      style={{
        width: 24,
        borderRadius: 4,
        height: 24,
        borderColor: radioButtonColor,
        borderWidth: 2,
        justifyContent: 'center',
        ...(selected ? {backgroundColor: radioButtonColor} : {}),
      }}
      {...otherProps}>
      {/* <View style={{ backgroundColor: radioButtonColor, height: '100%', width: '100%', overflow: 'hidden' }} > */}
      {selected ? (
        <Icon
          size={22}
          style={{position: 'absolute', color: ColorTheme.WHITE}}
          name="checkmark"
          type="I"></Icon>
      ) : null}
      {/* </View> */}
    </DefaultTouchableOpacity>
  );
}

export function TouchableOpacity(props: TouchableOpacityProps) {
  const {style, lightColor, darkColor, ...otherProps} = props;
  return <DefaultTouchableOpacity style={[style]} {...otherProps} />;
}

export function WebView(props: any) {
  const {style, ...otherProps} = props;
  const injectedJavaScript = "document.body.style.userSelect = 'none'";
  let backgroundColor = useThemeColor({}, 'background');

  return (
    <DefaultWebView
      style={[
        {
          marginHorizontal: 10,
          marginVertical: 20,
          backgroundColor,
          opacity: 0.99,
        },
      ]}
      injectedJavaScript={injectedJavaScript}
      {...otherProps}
    />
  );
}
const thisRef = this;

export function TextInput(props: TextInputProps) {
  const {
    style,
    lightColor,
    viewContainerStyle,
    darkColor,

    onChangeText,
    regex,

    ...otherProps
  } = props;
  const backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'inputBackground',
  );

  const customStyle = {
    height: 40,
    color: ColorTheme.GRAY_DARK,
    paddingVertical: 5,
    paddingHorizontal: 5,
    fontSize: 18,
    borderBottomColor: ColorTheme.BLUE,
    borderBottomWidth: 1,
  };
  const container = {
    backgroundColor,
    // backgroundColor: ColorTheme.WHITE,
    borderRadius: 6,
    width: '90%',
  };
  return (
    <View style={[container]} {...viewContainerStyle}>
      <DefaultTextInput
        style={[customStyle, style]}
        clearButtonMode="always"
        {...otherProps}
        onChangeText={value => {
          if ((!!regex && (regex.test(value) || value == '')) || !regex) {
            onChangeText?.call(thisRef, value);
          }
        }}
        onKeyPress={event => {
          // console.log('event', event);
          if (!!regex && !regex.test(event.nativeEvent.key)) {
            // console.log('onkeyPress', event.nativeEvent);
            // Alert.alert('invalid');
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      />
    </View>
  );
}

export function TextInputLabel(props: TextInputLabelProps) {
  const {style, lightColor, labelText, darkColor, isError, ...otherProps} =
    props;
  const backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'inputBackground',
  );

  const customStyle = {
    minHeight: 80,
    color: ColorTheme.GRAY_DARK,
    paddingVertical: 5,
    paddingHorizontal: 5,
    fontSize: 18,
    borderWidth: isError ? 1 : 0,
    borderColor: ColorTheme.RED,
    borderRadius: 6,
  };

  return (
    <View style={{paddingVertical: 5}}>
      <Text type={'L'}>{labelText}</Text>
      <View style={{backgroundColor, marginTop: 5, borderRadius: 6}}>
        <DefaultTextInput
          style={[style, customStyle]}
          clearButtonMode="always"
          {...otherProps}
        />
      </View>
    </View>
  );
}

export function Picker(props: PickerProps) {
  const {
    style,
    selectedValue,
    lightColor,
    labelText,
    darkColor,
    options,
    error,
    labelKey,
    addOtherLabel,
    addEmptyOption,
    valueKey,
    ...otherProps
  } = props;
  const backgroundColor = useThemeColor(
    {light: lightColor, dark: darkColor},
    'inputBackground',
  );
  const [visible, setVisible] = useState(true);
  const text = useThemeColor({light: lightColor, dark: darkColor}, 'text');
  const hideEmptyOption = addEmptyOption === false;
  const pickerHeight = Platform.OS == 'ios' ? 150 : 40;
  let selectedLabelValue = '';
  if (options && options.length) {
    const selectedItem = options.find(
      (item: any) => item[valueKey || 'key'] == selectedValue,
    );
    selectedLabelValue = selectedItem
      ? selectedItem[labelKey || 'label']
      : selectedValue;
  }
  const iosPicker = {
    minHeight: 40,
    fontSize: 18,
    paddingHorizontal: 10,
    paddingVertical: 5,
    color: ColorTheme.GRAY_DARK,
    borderBottomColor: ColorTheme.BLUE,
    borderBottomWidth: 1,
  };
  return (
    <View style={{paddingVertical: 5, width: '100%'}}>
      <Text type={'L'} style={{color: ColorTheme.BLUE, marginLeft: 8}}>
        {labelText}
      </Text>
      <View
        style={{
          backgroundColor,
          marginTop: 5,
          // borderRadius: 6,
          marginBottom: error && error.message ? 40 : 0,
          borderBottomColor:
            error && error.message ? ColorTheme.RED : ColorTheme.BLUE,
          borderBottomWidth: 1,
        }}>
        {!visible && (
          <TouchableOpacity
            onPress={() => setVisible(true)}
            style={{alignSelf: 'flex-end', padding: 5}}>
            <Text>Done</Text>
          </TouchableOpacity>
        )}
        {((Platform.OS == 'ios' && !visible) || Platform.OS == 'android') && (
          <DefaultPicker
            style={{
              height: pickerHeight,
              color: text,
              width: '100%',
            }}
            mode={'dropdown'}
            selectedValue={selectedValue}
            {...otherProps}
            itemStyle={{
              height: pickerHeight,
              width: '100%',
              color: text,
            }}

            // onValueChange={(value, index) => {
            //   // this.setState({ isActive: !!value.length })
            //   setVisible(true)
            //   onValueChange?.call(this, value, index)
            // }}
            // onValueChange= {function () {
            //   return this.firstName + " " + this.lastName;
            // }}
            // onValueChange={(value, index) => {
            //   // this.setState({ isActive: !!value.length })
            //   setVisible(true)
            //   onValueChange?.call(this, value, index)
            // }}
          >
            {getPickerOptions(
              options,
              labelKey || 'label',
              valueKey || 'key',
              hideEmptyOption,
              addOtherLabel,
            )}
          </DefaultPicker>
        )}

        {visible && Platform.OS == 'ios' && (
          <TouchableOpacity
            style={{
              backgroundColor,
              marginTop: 5,
              borderRadius: 6,
            }}
            onPress={() => setVisible(false)}>
            <Text style={iosPicker}>{selectedLabelValue}</Text>
          </TouchableOpacity>
        )}
        {error && visible && error.message && (
          <React.Fragment>
            <View
              style={{
                position: 'absolute',
                bottom: -30,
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
                right: 7,
                marginTop: Platform.OS == 'ios' ? 50 : 40,
                paddingHorizontal: 10,
              }}>
              <Text style={{color: ColorTheme.RED}}>{error.message}</Text>
            </View>
          </React.Fragment>
        )}
      </View>
    </View>
  );
}

function getPickerOptions(
  items: Array<any>,
  labelKey: string,
  valueKey: string,
  hideEmptyOption: boolean,
  addOtherLabel?: string,
): Array<React.ReactNode> {
  let returnValue = [] as any;
  if (!hideEmptyOption) {
    returnValue.push(<DefaultPicker.Item key={0} value={0} label={'Select'} />);
  }
  if (items && items.length > 0) {
    returnValue.push(
      items.map((item: any, index) => {
        return (
          <DefaultPicker.Item
            key={item[valueKey]}
            value={item[valueKey]}
            label={
              addOtherLabel && item[addOtherLabel]
                ? item[labelKey] + ' - ' + item[addOtherLabel]
                : item[labelKey]
            }
          />
        );
      }),
    );
  }
  return returnValue;
}

export const TextInputRef = React.forwardRef(
  (props: TextInputProps, ref: any) => {
    const {style, lightColor, viewContainerStyle, darkColor, ...otherProps} =
      props;

    const customStyle = {
      height: 40,
      color: ColorTheme.GRAY_DARK,
      paddingVertical: 5,
      paddingHorizontal: 5,
      fontSize: 18,
      borderBottomColor: ColorTheme.BLUE,
      borderBottomWidth: 1,
    };
    const container = {
      backgroundColor: ColorTheme.WHITE,
      borderRadius: 6,
      width: '90%',
    };

    return (
      <View style={[container]} {...viewContainerStyle}>
        <DefaultTextInput
          ref={ref}
          style={[style, customStyle]}
          clearButtonMode="always"
          {...otherProps}
        />
      </View>
    );
  },
);

// You can explore the built-in icon families and icons on the web at:
// https://icons.expo.fyi/
export function Icon(props: {
  name: string;
  type: string;
  size?: number;
  style?: {};
  color?: string;
}) {
  const size = props.size ? props.size : 25;
  const color = props.color ? props.color : useThemeColor({}, 'tint');
  switch (props.type) {
    case 'FontAwesome5':
    case 'F5':
      return <FontAwesome5 size={size} color={color} {...props} />;
    case 'FontAwesome':
    case 'F':
      return <FontAwesome size={size} color={color} {...props} />;
    case 'MaterialCommunityIcons':
    case 'MC':
      return <MaterialCommunityIcons size={size} color={color} {...props} />;
    case 'MaterialIcons':
    case 'M':
      return <MaterialIcons size={size} color={color} {...props} />;
    case 'Foundation':
    case 'FN':
      return <Foundation size={size} color={color} {...props} />;
    case 'Entypo':
    case 'E':
      return <Entypo size={size} color={color} {...props} />;
    case 'AntDesign':
    case 'A':
      return <AntDesign size={size} color={color} {...props} />;
    default:
      return <Ionicons size={size} color={color} {...props} />;
  }
}

export function StatusBarColor(type: string): {
  content: 'default' | 'light-content' | 'dark-content';
  background: string;
} {
  // const theme = useColorScheme();
  const theme = 'dark';
  if (theme == 'dark') {
    if (type == 'light') {
      {
        return {
          background: ColorTheme.BLACK,
          content: 'light-content',
        };
      }
    } else {
      return {
        background: ColorTheme.BLUE,
        content: 'light-content',
      };
    }
  } else {
    if (type == 'light') {
      return {
        background: ColorTheme.BLUE_LIGHT,
        content: 'dark-content',
      };
    } else {
      return {
        background: ColorTheme.BLUE,
        content: 'light-content',
      };
    }
  }
}

export function ImageCapture(props: ImageCaptureProps) {
  const {style, labelText, lightColor, darkColor, ...otherProps} = props;
  const customStyle = {
    height: 120,
    width: '90%',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: ColorTheme.GRAY_LIGHT,
  };
  return (
    <DefaultTouchableOpacity
      style={[
        style,
        customStyle,
        {
          justifyContent: 'center',
          alignItems: 'center',
        },
      ]}
      {...otherProps}>
      <Text style={{marginBottom: 5}}>{labelText}</Text>
      <Icon
        type="FontAwesome5"
        name="camera"
        style={{color: ColorTheme.GRAY_LIGHT}}></Icon>
      <Text style={{color: ColorTheme.BLUE, marginTop: 5}}>
        {Geti18Name('Capture')}
      </Text>
    </DefaultTouchableOpacity>
  );
}
