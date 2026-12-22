import React from 'react';
import {Modal as DefaultModal} from 'react-native';
import {Icon, TouchableOpacity, useThemeColor, View} from '../../theme/Themed';

export type ModalProps = DefaultModal['props'] & {
  callback: () => void;
  viewMargin?: string;
};

export function Modal(props: ModalProps) {
  let {visible, callback, viewMargin, ...otherProps} = props;
  if (!viewMargin) {
    viewMargin = '10%';
  }
  let [modalVisible, setVisibility]: any = React.useState(visible);
  let backgroundColor = useThemeColor({}, 'background');

  React.useEffect(() => {
    setVisibility(props.visible);
  }, [props]);
  return (
    <DefaultModal
      visible={modalVisible}
      animationType="slide"
      transparent={true}
      {...otherProps}>
      <View
        style={{
          flex: 1,
          width: '90%',
          marginTop: viewMargin,
          justifyContent: 'center',
          alignSelf: 'center',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 1,
          shadowRadius: 3.84,
          elevation: 10,
          borderRadius: 6,
          // backgroundColor: ColorTheme.WHITE,
          backgroundColor,
          padding: 2,
        }}>
        <View
          style={{
            position: 'absolute',
            top: 10,
            right: 0,
            zIndex: 1,
          }}>
          <TouchableOpacity
            style={{width: 30, height: 30}}
            onPress={() => {
              setVisibility(false);
              callback();
            }}>
            <Icon name="md-close" type="Ionicons" />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flex: 1,
            width: '100%',
            borderRadius: 6,
            // backgroundColor: ColorTheme.WHITE
          }}>
          {props.children}
        </View>
      </View>
    </DefaultModal>
  );
}
