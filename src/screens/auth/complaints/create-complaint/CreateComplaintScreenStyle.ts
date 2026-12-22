import {StyleSheet} from 'react-native';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },

  labelContainer: {
    height: 40,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  controlContainer: {
    // minHeight: 40,
    width: '90%',
    // justifyContent: "center",
    // alignItems: "center",
  },

  buttonContainer: {
    minHeight: 40,
    width: '100%',
    alignItems: 'center',
    // marginBottom: 30,
  },

  checkboxContainer: {
    justifyContent: 'center',
    marginVertical: 5,
    paddingHorizontal: 5,
    paddingBottom: 5,
    width: '90%',
  },
});
