import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  PanResponder,
  Animated,
  StyleSheet,
} from "react-native";
import { X, Bookmark, ArrowRightLeft, Repeat2 } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path } from "react-native-svg";
import type { Listing } from "./catalog";
export const orange = "#ff5800";
export function Brand() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Svg width={28} height={36} viewBox="0 0 30 38">
        <Path
          fill={orange}
          fillRule="evenodd"
          d="M0 5a5 5 0 0 1 10 0v7a14 14 0 1 1-1 24Q0 41 0 32Z M7 21h9v-4l8 7-8 7v-4H7Z"
        />
      </Svg>
      <Text style={{ fontSize: 34, fontWeight: "900", letterSpacing: -2 }}>
        arter
      </Text>
    </View>
  );
}
type Props = {
  item: Listing;
  saved: boolean;
  save: () => void;
  choose: (like: boolean) => void;
  open: () => void;
};
export function Deck({ item, saved, save, choose, open }: Props) {
  const [x] = useState(() => new Animated.Value(0));
  const [busy, setBusy] = useState(false);
  function slide(like: boolean) {
    if (busy) return;
    setBusy(true);
    Animated.timing(x, {
      toValue: like ? 600 : -600,
      duration: 210,
      useNativeDriver: false,
    }).start(() => choose(like));
  }
  const gesture = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      Math.abs(g.dx) > 9 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => x.setValue(g.dx),
    onPanResponderRelease: (_, g) =>
      Math.abs(g.dx) > 70 ? slide(g.dx > 0) : x.setValue(0),
    onPanResponderTerminate: () => x.setValue(0),
  });
  return (
    <Animated.View
      {...gesture.panHandlers}
      style={{
        flex: 1,
        minHeight: 325,
        borderRadius: 30,
        overflow: "hidden",
        backgroundColor: "#304352",
        transform: [
          { translateX: x },
          {
            rotate: x.interpolate({
              inputRange: [-300, 300],
              outputRange: ["-11deg", "11deg"],
            }),
          },
        ],
      }}
    >
      <View style={{ flex: 1 }}>
        <Image
          source={item.photo}
          style={{ position: "absolute", width: "100%", height: "100%" }}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "#00000018", "#000000db"]}
          locations={[0, 0.32, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          accessibilityLabel={"Open " + item.title}
          onPress={open}
          style={{ flex: 1, justifyContent: "flex-end", padding: 20, gap: 5 }}
        >
          <Text style={s.big}>{item.title}</Text>
          <Text style={s.big}>${item.price}</Text>
          <Text style={s.info}>
            {item.detail} � {item.miles} mi away
          </Text>
          <View style={{ flexDirection: "row", gap: 7 }}>
            <Repeat2 color="white" size={20} />
            <Text style={s.info}>Wants {item.wants.toLowerCase()}</Text>
          </View>
        </Pressable>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-evenly",
            alignItems: "center",
            paddingBottom: 18,
          }}
        >
          <Pressable
            accessibilityLabel="Pass"
            onPress={() => slide(false)}
            style={s.circle}
          >
            <X size={33} />
          </Pressable>
          <Pressable
            accessibilityLabel="Bookmark"
            onPress={save}
            style={[s.circle, { width: 52, height: 52 }]}
          >
            <Bookmark
              fill={saved ? orange : "transparent"}
              color={saved ? orange : "black"}
            />
          </Pressable>
          <Pressable
            accessibilityLabel="Interested"
            onPress={() => slide(true)}
            style={[
              s.circle,
              { backgroundColor: orange, width: 74, height: 74 },
            ]}
          >
            <ArrowRightLeft color="white" size={35} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
const s = StyleSheet.create({
  circle: {
    width: 62,
    height: 62,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
  },
  big: { color: "white", fontSize: 30, fontWeight: "900", letterSpacing: -1 },
  info: { fontSize: 16, fontWeight: "600", color: "white" },
});
