import React from 'react';
import {Modal as DefaultModal, View as DefaultView} from 'react-native';
import {ColorTheme} from '../../theme/Colors';
import {Icon, TouchableOpacity, useThemeColor, View} from '../../theme/Themed';

export type ModalProps = DefaultModal['props'] & {
  callback: () => void;
  viewMargin?: string;
};

export function Modal(props: ModalProps) {
  let {visible, callback, viewMargin, style, ...otherProps} = props;
  let [modalVisible, setVisibility]: any = React.useState(visible);
  let backgroundColor = useThemeColor({}, 'background');

  React.useEffect(() => {
    setVisibility(props.visible);
  }, [props.visible]);
  return (
    <DefaultModal
      visible={modalVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={() => {
        setVisibility(false);
        callback();
      }}
      {...otherProps}>
      <DefaultView
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 16,
        }}>
        <View
          style={[
            {
              width: '94%',
              maxHeight: '85%',
              shadowColor: '#000',
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 10,
              borderRadius: 10,
              backgroundColor,
              padding: 14,
            },
            style,
          ]}>
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              zIndex: 10,
              width: 32,
              height: 32,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => {
              setVisibility(false);
              callback();
            }}>
            <Icon
              name="md-close"
              type="Ionicons"
              size={24}
              color={ColorTheme.AUTH_BLUE}
            />
          </TouchableOpacity>
          <View style={{width: '100%'}}>{props.children}</View>
        </View>
      </DefaultView>
    </DefaultModal>
  );
}
