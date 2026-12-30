import React, {Component} from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import {ColorTheme} from './Colors';
import {View, Text, useThemeColor, TouchableOpacity} from './Themed';
import {GetDateDisplayValue, GetTimeDisplayValue} from '../utility/Utilities';
// import { TouchableOpacity } from 'react-native-gesture-handler';

type IOSMode = 'date' | 'time' | 'datetime' | 'countdown';
type AndroidMode = 'date' | 'time';
type Display = 'spinner' | 'default' | 'clock' | 'calendar';
type IOSDisplay = 'default' | 'compact' | 'inline' | 'spinner';
type MinuteInterval = 1 | 2 | 3 | 4 | 5 | 6 | 10 | 12 | 15 | 20 | 30;
type DAY_OF_WEEK = 0 | 1 | 2 | 3 | 4 | 5 | 6;

type DateTimeInputProps = {
  label: string;
  onChange: (event: any, date?: Date) => void;
  inputBackground?: string;
  maximumDate?: Date;
  minimumDate?: Date;
  is24Hour?: boolean;
  // date?: Date;
  value: Date;
  locale?: string;
  minuteInterval?: MinuteInterval;
  mode?: AndroidMode;
  timeZoneOffsetInMinutes?: number;
  textColor?: string;
  display?: IOSDisplay;
  modelValue?: string;
};

class DateTimePickerComponent extends Component<
  DateTimeInputProps & {inputBackground: string},
  {showPicker: boolean; model: Date}
> {
  constructor(props: any) {
    super(props);
    this.state = {
      showPicker: false,
      model: new Date(),
    };
  }

  UNSAFE_componentWillMount() {
    let {value} = this.props;
    this.setState({model: value ? new Date(value) : new Date()});
  }

  render() {
    let {label, inputBackground, mode, value, onChange, ...props} = this.props;
    let {showPicker} = this.state;

    return (
      <View style={{paddingVertical: 5, width: '100%'}}>
        <Text type={'L'} style={{color: ColorTheme.BLUE, marginLeft: 8}}>
          {label}
        </Text>
        <View
          style={{
            marginTop: 5,
            // borderRadius: 6
          }}>
          {showPicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={this.state.model}
              mode={mode}
              // style={{opacity: 0}}
              is24Hour={true}
              display="spinner"
              // textColor={ColorTheme.BLUE}
              {...props}
              onChange={(event: any, date?: Date) => {
                this.setState({showPicker: !showPicker});
                if (event.type == 'set') {
                  this.setState({model: date as Date});
                  onChange?.call(this, event, date);
                }
              }}
            />
          )}
          <TouchableOpacity
            onPress={() => {
              this.setState({showPicker: !showPicker});
            }}
            style={{
              height: 40,
              width: '100%',
              justifyContent: 'center',
              paddingHorizontal: 10,
              backgroundColor: inputBackground,
              borderBottomColor: ColorTheme.BLUE,
              // borderBottomWidth: (error && error.message) ? 1 : 0,
              borderBottomWidth: 1,
            }}>
            {!value ? (
              <Text
                style={{
                  fontSize: 16,
                  color: ColorTheme.GRAY_LIGHT,
                }}>
                {mode == 'time' ? 'HH:MM' : 'DD-MM-YYYY'}
              </Text>
            ) : (
              <Text
                style={{
                  fontSize: 16,
                  color: ColorTheme.GRAY_DARK,
                }}>
                {mode == 'time' ? this.getTime() : this.getDate()}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  private getDate() {
    const date = new Date(this.state.model);
    return GetDateDisplayValue(date);
  }

  private getTime() {
    const date = new Date(this.state.model);
    return GetTimeDisplayValue(date);
  }
}

export const DateTimePickerInputRef = React.forwardRef(
  (props: DateTimeInputProps & {lightColor?: string; darkColor?: string}, ref) => {
    const inputBackground = useThemeColor(
      {light: props.lightColor, dark: props.darkColor},
      'inputBackground',
    );
    return (
      <DateTimePickerComponent {...props} inputBackground={inputBackground} />
    );
  },
);
