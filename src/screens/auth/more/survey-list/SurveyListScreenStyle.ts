import {StyleSheet} from 'react-native';

export const Styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    flex: 1,
  },
  readingListContainer: {
    flex: 1,
    flexDirection: 'column',
    marginHorizontal: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginVertical: 5,
    paddingVertical: 10,
  },
  readingContainer: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 20,
    paddingLeft: 5,
  },
  readingData: {
    flex: 1,
    paddingRight: 30,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    marginVertical: 6,
  },
});
