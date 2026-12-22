import React, { Component, createRef, ReactElement } from 'react';
import {
  View,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
  Dimensions,
  TouchableOpacity,
  Image
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';


const ChildItem = ({
  item,
  style,
  onPress,
  index,
  imageKey,
  local,
  height,
  key,
}: any) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(index)}
      key={key}>
      <Image
        style={[styles.image, style, { height: height }]}
        source={local ? item[imageKey] : { uri: item[imageKey] }}
      />
    </TouchableOpacity>
  );
};

const Indicator = ({
  itemCount,
  currentIndex,
  indicatorStyle,
  indicatorContainerStyle,
  indicatorActiveColor,
  indicatorInActiveColor,
  indicatorActiveWidth = 6,
}: any) => {
  return (
    <View style={[styles.container, indicatorContainerStyle]} key={currentIndex}>
      {renderIndicator(
        itemCount,
        currentIndex,
        indicatorStyle,
        indicatorActiveColor,
        indicatorInActiveColor,
        indicatorActiveWidth,
      )}
    </View>
  );
};

const renderIndicator = (
  count: number,
  currentIndex: number,
  indicatorStyle: any,
  indicatorActiveColor: string,
  indicatorInActiveColor: string,
  indicatorActiveWidth: number,
) => {
  let indicators = [];
  for (let i = 0; i < count; i++) {
    indicators.push(
      <View
        key={i}
        style={[
          styles.indicator,
          indicatorStyle,
          i === currentIndex
            ? indicatorActiveColor
              ? {
                ...styles.active,
                ...{
                  backgroundColor: indicatorActiveColor,
                  width: indicatorActiveWidth,
                },
              }
              : styles.active
            : {
              ...styles.inactive,
              ...{ backgroundColor: indicatorInActiveColor },
            },
        ]}
      />,
    );
  }
  return indicators;
};


interface iSliderProp {
  component: ReactElement,
  data: any,
  autoscroll: boolean,
  separatorWidth: number,
  width: number,
  contentContainerStyle: {}
  imageKey: string,
  onPress: any
  local: any;
  height: number;
  loop: boolean,
  indicator: boolean,
  indicatorStyle: {},
  indicatorContainerStyle: {},
  indicatorActiveColor: string,
  indicatorInActiveColor: string,
  indicatorActiveWidth: number,
  animation: boolean,
  timer: number,
  currentIndexCallback: any
  separator: any

}

export default class FlatListSlider extends Component<iSliderProp, any> {
  // sliderRef: any;
  sliderRef: any = createRef();
  sliderTimer: any;
  static defaultProps = {
    data: [],
    imageKey: 'image',
    local: false,
    width: Math.round(Dimensions.get('window').width),
    height: 400,
    separatorWidth: 0,
    loop: true,
    indicator: true,
    indicatorStyle: {},
    indicatorContainerStyle: {},
    indicatorActiveColor: '#3498db',
    indicatorInActiveColor: '#bdc3c7',
    indicatorActiveWidth: 6,
    animation: true,
    autoscroll: true,
    timer: 3000,
    onPress: {},
    contentContainerStyle: {},
    component: <ChildItem />,
  };

  constructor(props: any) {
    super(props);
    this.state = {
      index: 0,
      data: this.props.data,
    };
    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }

  componentDidMount() {
    if (this.props.autoscroll) {
      this.startAutoPlay();
    }
  }

  componentWillUnmount() {
    if (this.props.autoscroll) {
      this.stopAutoPlay();
    }
  }

  render() {
    const itemWidth = this.props.width;
    const separatorWidth = this.props.separatorWidth;
    const totalItemWidth = itemWidth + separatorWidth;

    return (
      <View>
        <FlatList
          ref={this.sliderRef as any}

          horizontal
          pagingEnabled={true}
          snapToInterval={totalItemWidth}
          decelerationRate="fast"
          bounces={false}
          contentContainerStyle={this.props.contentContainerStyle}
          data={this.state.data}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item, index }) =>
            React.cloneElement(this.props.component, {
              style: { width: this.props.width },
              item: item,
              imageKey: this.props.imageKey,
              onPress: this.props.onPress,
              index: this.state.index % this.props.data.length,
              active: index === this.state.index,
              local: this.props.local,
              height: this.props.height,
              key: index
            })
          }
          ItemSeparatorComponent={() => (
            <View style={{ width: this.props.separatorWidth }} />
          )}
          keyExtractor={(item, index) => item.toString() + index}
          onViewableItemsChanged={this.onViewableItemsChanged}
          viewabilityConfig={this.viewabilityConfig}
          getItemLayout={(data, index) => ({
            length: totalItemWidth,
            offset: totalItemWidth * index,
            index,
          })}
          windowSize={1}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          removeClippedSubviews={true}
        />
        {this.props.indicator && (
          <Indicator
            itemCount={this.props.data.length}
            currentIndex={this.state.index % this.props.data.length}
            indicatorStyle={this.props.indicatorStyle}
            indicatorContainerStyle={[
              styles.indicatorContainerStyle,
              this.props.indicatorContainerStyle,
            ]}
            indicatorActiveColor={this.props.indicatorActiveColor}
            indicatorInActiveColor={this.props.indicatorInActiveColor}
            indicatorActiveWidth={this.props.indicatorActiveWidth}
            style={{ ...styles.indicator, ...this.props.indicatorStyle }}
          />
        )}
      </View>
    );
  };

  onViewableItemsChanged = ({ viewableItems, changed }: any) => {
    if (viewableItems.length > 0) {
      let currentIndex = viewableItems[0].index;
      if (
        currentIndex % this.props.data.length === this.props.data.length - 1 &&
        this.props.loop
      ) {
        this.setState({
          index: currentIndex,
          data: [...this.state.data, ...this.props.data],
        });
      } else {
        this.setState({ index: currentIndex });
      }

      if (this.props.currentIndexCallback) {
        this.props.currentIndexCallback(currentIndex);
      }
    }
  };

  viewabilityConfig = {
    viewAreaCoveragePercentThreshold: 50,
  };

  changeSliderListIndex = () => {
    if (this.props.animation) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    }
    // const index = this.state.index == this.props.data.length ? 0 : this.state.index + 1
    const index = this.state.index + 1
    this.setState({ index });
    if (this.sliderRef.current) {
      this.sliderRef.current.scrollToIndex({
        index: this.state.index % this.props.data.length,
        animated: true,
      });
    }
  };

  startAutoPlay = () => {
    this.sliderTimer = setInterval(
      this.changeSliderListIndex,
      this.props.timer,
    );
  };

  stopAutoPlay = () => {
    if (this.sliderTimer) {
      clearInterval(this.sliderTimer);
      this.sliderTimer = null;
    }
  };
}

const styles = StyleSheet.create({
  image: {
    height: 230,
    resizeMode: 'stretch',
  },
  indicatorContainerStyle: {
    marginTop: 18,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: 'black',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center'
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  active: {},
  inactive: {},
});