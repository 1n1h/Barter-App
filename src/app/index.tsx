import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  TextInput,
  ScrollView,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Search,
  Box,
  ArrowRightLeft,
  MessageCircle,
  MapPin,
  SlidersHorizontal,
  List,
  GalleryHorizontalEnd,
  Plus,
  X,
  Bookmark,
  ChevronRight,
} from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Picker from "expo-image-picker";
import Storage from "@react-native-async-storage/async-storage";
import { Listing, market, inventory, search, avatar } from "../catalog";
import { Brand, Deck, orange } from "../Deck";

const tabs = ["Discover", "Inventory", "Matches", "Inbox"];
const icons = [Search, Box, ArrowRightLeft, MessageCircle];
const initial = {
  introduced: false,
  saved: [] as number[],
  likes: [] as number[],
  mine: inventory,
  offers: {} as Record<number, string>,
  messages: {} as Record<number, string[]>,
};
const toggle = (ids: number[], id: number) =>
  ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
function button(
  title: string,
  action: () => void,
  primary = false,
  disabled = false,
) {
  return (
    <Pressable
      key={title}
      disabled={disabled}
      onPress={action}
      style={[
        s.button,
        primary && { backgroundColor: orange },
        disabled && { opacity: 0.42 },
      ]}
    >
      <Text style={[s.bold, primary && { color: "white" }]}>{title}</Text>
    </Pressable>
  );
}
function listingRows(items: Listing[], open: (x: Listing) => void) {
  return (
    <View>
      {items.map((x) => (
        <Pressable
          key={x.id}
          accessibilityRole="button"
          onPress={() => open(x)}
          style={({ pressed }) => [
            s.listing,
            pressed && { backgroundColor: "#fff4ec" },
          ]}
        >
          <View style={s.frame}>
            <Image source={x.photo} blurRadius={20} style={s.picture} />
            <Image source={x.photo} resizeMode="contain" style={s.picture} />
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <Text numberOfLines={2} style={{ fontWeight: "700", fontSize: 17 }}>
              {x.title}
            </Text>
            <Text style={{ fontWeight: "800", fontSize: 18 }}>
              {"$" + x.price}
            </Text>
            <Text style={s.meta} numberOfLines={1}>
              {x.service ? "Service" : x.detail}
              {x.miles ? " · " + x.miles + " mi" : ""}
            </Text>
            <Text style={s.meta} numberOfLines={1}>
              {x.wants === "Open to offers" ? x.wants : "Wants " + x.wants}
            </Text>
          </View>
          <ChevronRight size={18} color="#999" />
        </Pressable>
      ))}
    </View>
  );
}
function row(x: Listing, action: () => void, subtitle: string) {
  return (
    <Pressable
      key={x.id}
      style={[s.row, { paddingVertical: 9 }]}
      onPress={action}
    >
      <Image source={x.photo} style={s.thumb} resizeMode="contain" />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.bold}>
          {x.owner === "You" ? x.title : x.owner + " · " + x.title}
        </Text>
        <Text numberOfLines={2}>{subtitle}</Text>
      </View>
      <ChevronRight size={18} />
    </Pressable>
  );
}
export default function Home() {
  const { tab = "Discover" } = useLocalSearchParams<{ tab: string }>();
  const [data, set] = useState(initial),
    [ready, load] = useState(false),
    [error, warn] = useState("");
  useEffect(() => {
    Storage.getItem("barter-v1")
      .then((v) => {
        if (v) set({ ...initial, ...JSON.parse(v) });
        load(true);
      })
      .catch(() => warn("Local storage unavailable"));
  }, []);
  useEffect(() => {
    if (ready)
      Storage.setItem("barter-v1", JSON.stringify(data)).catch(() =>
        warn("Could not save locally"),
      );
  }, [ready, data]);
  const [q, query] = useState(""),
    [radius, range] = useState(15),
    [type, filter] = useState("All"),
    [listMode, view] = useState(false),
    [passed, skip] = useState<number[]>([]);
  const [panel, show] = useState(""),
    [item, select] = useState(market[0]),
    [bundle, pick] = useState<number[]>([]),
    [cash, pay] = useState(""),
    [msg, write] = useState("");
  const [title, name] = useState(""),
    [price, value] = useState(""),
    [service, kind] = useState(false),
    [detail, describe] = useState(""),
    [photo, image] = useState(""),
    [wants, want] = useState("");
  const { mine, likes, saved, offers, messages } = data;
  const results = search(q, radius, type);
  const first = results.find(
    (x) => !passed.includes(x.id) && !likes.includes(x.id),
  );
  const close = () => show("");
  function go(t: string) {
    close();
    router.setParams({ tab: t });
  }
  function open(x: Listing, p = "Listing") {
    select(x);
    show(p);
    write("");
    pick([]);
    pay("");
  }
  function like(x: Listing) {
    set({ ...data, likes: [...new Set([...likes, x.id])] });
    open(x, x.id === 0 ? "It’s a match!" : "Interested");
  }
  const save = (x: Listing) => set({ ...data, saved: toggle(saved, x.id) });
  const chosen = mine.filter((x) => bundle.includes(x.id));
  const total = chosen.reduce((sum, x) => sum + x.price, Number(cash));
  const thread = messages[item.id] || [];
  function send(text: string, offer = false) {
    set({
      ...data,
      messages: { ...messages, [item.id]: [...thread, text] },
      offers: offer ? { ...offers, [item.id]: text } : offers,
      likes: [...new Set([...likes, item.id])],
    });
    write("");
    show("Conversation");
  }
  if (!ready && !error)
    return (
      <View style={s.empty}>
        <Brand />
      </View>
    );
  if (Platform.OS === "ios" && ready && !data.introduced)
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[s.root, { backgroundColor: "white" }]}>
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 26,
              gap: 22,
            }}
          >
            <Brand />
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <Image
                source={inventory[0].photo}
                style={{
                  width: 112,
                  height: 132,
                  borderRadius: 22,
                  transform: [{ rotate: "-7deg" }],
                }}
              />
              <ArrowRightLeft size={28} color={orange} />
              <Image
                source={market[0].photo}
                style={{
                  width: 112,
                  height: 132,
                  borderRadius: 22,
                  transform: [{ rotate: "7deg" }],
                }}
              />
            </View>
            <Text style={[s.h, { textAlign: "center" }]}>
              Everything has value.
            </Text>
            <Text style={{ fontSize: 17, lineHeight: 24, textAlign: "center" }}>
              Swipe right on the drone to try a match. Add your Xbox and
              controller, then offer $100 to balance the trade.
            </Text>
            <View
              style={{
                backgroundColor: "#fff2e9",
                borderRadius: 18,
                padding: 18,
                gap: 6,
              }}
            >
              <Text style={s.bold}>TestFlight demo</Text>
              <Text style={{ lineHeight: 21 }}>
                These are sample traders. Listings, offers and messages stay on
                this device. Use test photos and details only.
              </Text>
            </View>
            <View style={{ width: "100%" }}>
              {button(
                "Start exploring",
                () => set({ ...data, introduced: true }),
                true,
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  const conversations = market.filter((x) => messages[x.id] || x.id === 0);
  const list = market.filter((x) => likes.includes(x.id));
  const dollar = (v: string) => v.replace(/\D/g, "").slice(0, 6);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.root}>
        <View style={s.page}>
          {error && <Text>{error}</Text>}
          {tab === "Discover" ? (
            <>
              <View style={s.row}>
                <Pressable
                  accessibilityLabel="Saved listings"
                  onPress={() => show("Saved")}
                >
                  <Image
                    source={avatar}
                    style={{ width: 40, height: 40, borderRadius: 24 }}
                  />
                </Pressable>
                <Brand />
                <Pressable
                  accessibilityLabel="Filters"
                  onPress={() => show("Filters")}
                >
                  <SlidersHorizontal size={25} />
                </Pressable>
              </View>
              <View style={[s.row, s.input]}>
                <Search size={20} />
                <TextInput
                  placeholder="Search Barter"
                  value={q}
                  onChangeText={query}
                  style={{ flex: 1, fontSize: 17 }}
                />
                {!!q && (
                  <Pressable onPress={() => query("")}>
                    <X size={20} />
                  </Pressable>
                )}
              </View>
              <View style={s.row}>
                <Pressable style={s.chip} onPress={() => show("Filters")}>
                  <MapPin size={17} color={orange} />
                  <Text style={{ fontWeight: "600" }}>
                    Miami · {radius} mi{type === "All" ? "" : " · " + type}
                  </Text>
                </Pressable>
                <View style={s.chip}>
                  <Pressable
                    accessibilityLabel="Saved"
                    onPress={() => show("Saved")}
                  >
                    <Bookmark size={19} />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="List"
                    onPress={() => view(true)}
                  >
                    <List size={21} color={listMode ? orange : "black"} />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Cards"
                    onPress={() => view(false)}
                  >
                    <GalleryHorizontalEnd
                      size={21}
                      color={!listMode ? orange : "black"}
                    />
                  </Pressable>
                </View>
              </View>
              {listMode && results.length ? (
                <ScrollView>{listingRows(results, (x) => open(x))}</ScrollView>
              ) : first ? (
                <Deck
                  key={first.id}
                  item={first}
                  saved={saved.includes(first.id)}
                  save={() => save(first)}
                  choose={(yes) =>
                    yes ? like(first) : skip([...passed, first.id])
                  }
                  open={() => open(first)}
                />
              ) : (
                <View style={s.empty}>
                  <Text style={s.bold}>
                    {results.length
                      ? "You’ve seen these listings"
                      : "No nearby results"}
                  </Text>
                  {button(
                    results.length ? "Review listings" : "Clear filters",
                    () => {
                      if (results.length) view(true);
                      else {
                        filter("All");
                        query("");
                        range(15);
                      }
                    },
                  )}
                  {passed.length > 0 &&
                    button("Revisit passes", () => skip([]))}
                </View>
              )}
            </>
          ) : (
            <>
              <View style={s.row}>
                <Text style={s.h}>
                  {tab === "Inventory" ? "My Listings" : tab}
                </Text>
                {tab === "Inventory" && (
                  <Pressable
                    accessibilityLabel="Add listing"
                    style={{
                      backgroundColor: orange,
                      borderRadius: 28,
                      padding: 9,
                    }}
                    onPress={() => show("New listing")}
                  >
                    <Plus color="white" />
                  </Pressable>
                )}
              </View>
              <ScrollView contentContainerStyle={{ gap: 12 }}>
                {tab === "Inventory" ? (
                  listingRows(mine, (x) => open(x))
                ) : tab === "Matches" ? (
                  <>
                    {!list.length && (
                      <Text>
                        Tap the orange arrows on a listing to start a trade.
                      </Text>
                    )}
                    {list.map((x) =>
                      row(
                        x,
                        () => open(x, "Trade Room"),
                        offers[x.id] ||
                          (x.id === 0 ? "Mutual interest" : "Interested"),
                      ),
                    )}
                  </>
                ) : (
                  <>
                    <Text>Demo inbox · Messages stay on this device</Text>
                    {conversations.map((x) =>
                      row(
                        x,
                        () => open(x, "Conversation"),
                        messages[x.id]?.slice(-1)[0] ||
                          "Would you trade for the drone?",
                      ),
                    )}
                  </>
                )}
              </ScrollView>
            </>
          )}
          <View style={[s.row, s.nav]}>
            {tabs.map((t, i) => {
              const Icon = icons[i],
                color = t === tab ? orange : "#454545";
              return (
                <Pressable
                  key={t}
                  onPress={() => go(t)}
                  style={{ alignItems: "center", gap: 4, flex: 1 }}
                >
                  <Icon size={23} color={color} />
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{ color, fontSize: 11, fontWeight: "600" }}
                  >
                    {t === "Inventory" ? "My Listings" : t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <Modal visible={!!panel} animationType="slide" onRequestClose={close}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.root}
          >
            <SafeAreaView style={s.page}>
              <View style={s.row}>
                <Text style={s.h}>{panel}</Text>
                <Pressable accessibilityLabel="Close" onPress={close}>
                  <X />
                </Pressable>
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 15, paddingBottom: 30 }}
              >
                {panel === "Remove listing?" ? (
                  <>
                    <Text>
                      Remove {item.title} from this device? Past demo messages
                      will stay in your inbox.
                    </Text>
                    {button(
                      "Remove listing",
                      () => {
                        set({
                          ...data,
                          mine: mine.filter((x) => x.id !== item.id),
                        });
                        close();
                      },
                      true,
                    )}
                    {button("Cancel", () => show("Listing"))}
                  </>
                ) : panel === "Filters" ? (
                  <>
                    <Text style={s.bold}>Distance from Miami</Text>
                    <View style={s.row}>
                      {[5, 10, 15, 25].map((n) =>
                        button(n + " mi", () => range(n), n === radius),
                      )}
                    </View>
                    {["All", "Products", "Services"].map((t) =>
                      button(t, () => filter(t), t === type),
                    )}
                    {button("Show " + results.length + " results", close, true)}
                  </>
                ) : panel === "Saved" ? (
                  <>
                    {saved.length ? (
                      listingRows(
                        market.filter((x) => saved.includes(x.id)),
                        (x) => open(x),
                      )
                    ) : (
                      <Text>Bookmark a card to save it here.</Text>
                    )}
                  </>
                ) : panel === "New listing" ? (
                  <>
                    <View style={s.row}>
                      {button("Product", () => kind(false), !service)}
                      {button("Service", () => kind(true), service)}
                    </View>
                    {photo && (
                      <Image
                        source={{ uri: photo }}
                        style={s.thumb}
                        resizeMode="contain"
                      />
                    )}
                    {button("Choose photo", async () => {
                      try {
                        const r = await Picker.launchImageLibraryAsync({
                          quality: 0.5,
                        });
                        if (!r.canceled) image(r.assets[0].uri);
                      } catch {
                        warn("Photo unavailable");
                      }
                    })}
                    <TextInput
                      style={s.input}
                      placeholder="Title"
                      value={title}
                      onChangeText={name}
                    />
                    <TextInput
                      style={s.input}
                      placeholder={service ? "Scope and duration" : "Condition"}
                      value={detail}
                      onChangeText={describe}
                    />
                    <TextInput
                      style={s.input}
                      placeholder="Trade value ($)"
                      keyboardType="number-pad"
                      value={price}
                      onChangeText={(v) => value(dollar(v))}
                    />
                    <TextInput
                      style={s.input}
                      placeholder="What would you like?"
                      value={wants}
                      onChangeText={want}
                    />
                    {button(
                      "Post listing",
                      () => {
                        set({
                          ...data,
                          mine: [
                            {
                              id: Math.max(99, ...mine.map((x) => x.id)) + 1,
                              title,
                              detail,
                              price: Number(price),
                              owner: "You",
                              wants: wants || "Open to offers",
                              service,
                              photo: { uri: photo },
                              miles: 0,
                            },
                            ...mine,
                          ],
                        });
                        name("");
                        value("");
                        describe("");
                        image("");
                        want("");
                        close();
                      },
                      true,
                      !photo ||
                        !title.trim() ||
                        !detail.trim() ||
                        !Number(price),
                    )}
                  </>
                ) : (
                  <>
                    <Image
                      source={item.photo}
                      resizeMode="contain"
                      style={{
                        width: "100%",
                        height: panel === "Listing" ? 260 : 135,
                        borderRadius: 22,
                      }}
                    />
                    <Text style={s.bold}>
                      {item.title} · ${item.price} · {item.owner}
                    </Text>
                    {panel === "Conversation" ? (
                      <>
                        <Text>Demo only · Messages stay on this device</Text>
                        {item.id === 0 && (
                          <Text>Alex M. · Would you trade for the drone?</Text>
                        )}
                        {thread.map((m, i) => (
                          <Text style={s.input} key={i}>
                            {m}
                          </Text>
                        ))}
                        <TextInput
                          style={s.input}
                          placeholder="Write a message"
                          value={msg}
                          onChangeText={write}
                        />
                        {button(
                          "Send",
                          () => send(msg.trim()),
                          true,
                          !msg.trim(),
                        )}
                        {button("Trade Room", () => show("Trade Room"))}
                      </>
                    ) : panel === "Trade Room" ? (
                      <>
                        {offers[item.id] && (
                          <Text>Previous offer · {offers[item.id]}</Text>
                        )}
                        <Text style={s.bold}>You offer</Text>
                        {mine.map((x) =>
                          row(
                            x,
                            () => pick(toggle(bundle, x.id)),
                            (bundle.includes(x.id)
                              ? "✓ Included"
                              : "Tap to add") +
                              " · $" +
                              x.price,
                          ),
                        )}
                        <TextInput
                          style={s.input}
                          placeholder="Cash on top ($)"
                          keyboardType="number-pad"
                          value={cash}
                          onChangeText={(v) => pay(dollar(v))}
                        />
                        <Text style={s.bold}>
                          ${total} ·{" "}
                          {total === item.price
                            ? "Equal trade value"
                            : "$" +
                              Math.abs(total - item.price) +
                              (total > item.price ? " over" : " under")}
                        </Text>
                        {button(
                          "Send demo offer",
                          () =>
                            send(
                              "Offer · " +
                                chosen.map((x) => x.title).join(" + ") +
                                (Number(cash) ? " + $" + cash : "") +
                                " for " +
                                item.title,
                              true,
                            ),
                          true,
                          !chosen.length,
                        )}
                        {button("Message " + item.owner, () =>
                          show("Conversation"),
                        )}
                      </>
                    ) : (
                      <>
                        <Text>
                          {item.detail} · Wants {item.wants}
                        </Text>
                        {item.owner === "You" &&
                          item.id >= 100 &&
                          button("Remove my listing", () =>
                            show("Remove listing?"),
                          )}
                        {item.owner !== "You" && (
                          <>
                            {panel === "It’s a match!" && (
                              <Text>
                                Alex liked your Xbox. Put together an offer.
                              </Text>
                            )}
                            {button(
                              "Make an offer",
                              () => show("Trade Room"),
                              true,
                            )}
                            {button(
                              saved.includes(item.id)
                                ? "Remove bookmark"
                                : "Bookmark",
                              () => save(item),
                            )}
                            {button("Message " + item.owner, () =>
                              show("Conversation"),
                            )}
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
              </ScrollView>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f1f1f2", alignItems: "center" },
  page: {
    width: "100%",
    maxWidth: 480,
    flex: 1,
    backgroundColor: "white",
    padding: 16,
    gap: 13,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  chip: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    borderRadius: 25,
  },
  nav: {
    borderRadius: 32,
    paddingVertical: 11,
    backgroundColor: "#fafafa",
    borderWidth: 1,
    borderColor: "#eee",
    boxShadow: "0 4px 15px #0000000d",
  },
  input: {
    backgroundColor: "#f3f3f4",
    fontSize: 16,
    padding: 13,
    borderRadius: 22,
    minHeight: 46,
  },
  button: {
    borderRadius: 26,
    alignItems: "center",
    padding: 13,
    backgroundColor: "#f3f3f4",
  },
  h: { fontWeight: "900", fontSize: 30, letterSpacing: -1 },
  bold: { fontSize: 16, fontWeight: "700" },
  listing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  frame: {
    width: 108,
    height: 108,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#f3f3f3",
  },
  picture: { position: "absolute", height: "100%", width: "100%" },
  meta: { fontSize: 13, color: "#56575c" },
  thumb: { width: 64, height: 64, borderRadius: 13 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", gap: 14 },
});
