// app/screens/RadioScreen.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  ImageBackground,
  Platform,
  StatusBar,
  Linking,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";

import logo from "../../assets/logo-1.png";
import backgroundImg from "../../assets/radio-bg2.jpg";
import RadioPlayer from "../../components/RadioPlayer";

const { width, height } = Dimensions.get("window");

const COLORS = {
  purple: "#6B3CF5",
  pink: "#E76ACB",
  blue: "#5A8CFF",
  white: "#FFFFFF",
  yellow: "#FFD45A",
  deepBlue: "#1D1B4D",
};

export default function RadioScreen() {
  const [isLive] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0.5);

  const pulse = useRef(new Animated.Value(0)).current;
  const haloScale = useRef(new Animated.Value(1)).current;
  const haloRotate = useRef(new Animated.Value(0)).current;

  const eq1 = useRef(new Animated.Value(0.35)).current;
  const eq2 = useRef(new Animated.Value(0.7)).current;
  const eq3 = useRef(new Animated.Value(0.45)).current;
  const eq4 = useRef(new Animated.Value(0.9)).current;
  const eq5 = useRef(new Animated.Value(0.55)).current;
  const eqBars = useMemo(() => [eq1, eq2, eq3, eq4, eq5], []);

  const radialBars = useMemo(
    () => Array.from({ length: 12 }, () => new Animated.Value(0.4)),
    []
  );

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse]);

  useEffect(() => {
    const animateBar = (bar: Animated.Value, min: number, max: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(bar, {
            toValue: max,
            duration: 280 + Math.random() * 420,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
          Animated.timing(bar, {
            toValue: min,
            duration: 280 + Math.random() * 420,
            easing: Easing.linear,
            useNativeDriver: false,
          }),
        ])
      );

    const loops = eqBars.map((b) => animateBar(b, 0.2, 1));
    if (isPlaying) loops.forEach((l) => l.start());

    const t = setInterval(() => {
      if (!isPlaying) return;
      const next = 0.25 + Math.random() * 0.75;
      setAudioLevel(next);
    }, 220);

    return () => {
      loops.forEach((l) => l.stop());
      clearInterval(t);
    };
  }, [eqBars, isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;

    Animated.spring(haloScale, {
      toValue: 1 + audioLevel * 0.1,
      speed: 18,
      bounciness: 6,
      useNativeDriver: true,
    }).start();

    Animated.timing(haloRotate, {
      toValue: 1,
      duration: 1200 - audioLevel * 500,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(() => haloRotate.setValue(0));
  }, [audioLevel, haloScale, haloRotate, isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;
    radialBars.forEach((b, i) => {
      const variance =
        (Math.sin((i / radialBars.length) * Math.PI * 2) + 1) / 2;
      const target = 0.3 + audioLevel * (0.9 + variance * 0.3);

      Animated.timing(b, {
        toValue: target,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }).start();
    });
  }, [audioLevel, radialBars, isPlaying]);

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });
  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 0.18],
  });

  const haloSpin = haloRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ✅ Fondo ocupa TODA la pantalla */}
      <ImageBackground
        source={backgroundImg}
        style={styles.bgImage}
        resizeMode="cover"
        imageStyle={styles.bgImageStyle}
      />

      <View style={styles.content}>
        <View style={{ height: Platform.OS === "ios" ? 60 : 40 }} />

        <View style={styles.logoWrap}>
          <View style={styles.logoStack}>
            <Animated.View
              style={[
                styles.haloWrap,
                { transform: [{ scale: haloScale }, { rotate: haloSpin }] },
              ]}
            >
              <LinearGradient
                colors={[
                  "rgba(255,255,255,0.95)",
                  COLORS.pink,
                  COLORS.purple,
                  COLORS.blue,
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.haloRing}
              />
            </Animated.View>

            <View style={styles.radialLayer}>
              {radialBars.map((bar, i) => {
                const rotate = `${(360 / radialBars.length) * i}deg`;
                const barHeight = bar.interpolate({
                  inputRange: [0, 1.4],
                  outputRange: [6, 22],
                });
                return (
                  <Animated.View
                    key={i}
                    style={[
                      styles.radialBar,
                      { height: barHeight, transform: [{ rotate }] },
                    ]}
                  />
                );
              })}
            </View>

            <Animated.View
              style={[
                styles.pulseRing,
                { transform: [{ scale: ringScale }], opacity: ringOpacity },
              ]}
            />

            <View style={styles.logoRing}>
              <Image source={logo} style={styles.logoImg} resizeMode="cover" />
            </View>
          </View>

          <View style={styles.eqRow}>
            {eqBars.map((bar, i) => {
              const h = bar.interpolate({
                inputRange: [0, 1],
                outputRange: [8, 36],
              });
              return <Animated.View key={i} style={[styles.eqBar, { height: h }]} />;
            })}
          </View>
        </View>

        <View style={styles.liveRow}>
          <LinearGradient
            colors={[COLORS.pink, COLORS.purple]}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.liveBadge}
          >
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{isLive ? "EN VIVO" : "OFFLINE"}</Text>
          </LinearGradient>
        </View>

        <View style={styles.titleWrap}>
          <Text style={styles.title}>Ultra Radio Online</Text>
          <Text style={styles.subtitle}>activando tu vida</Text>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.controlBtn} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.blue, COLORS.purple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.controlCircle}
            >
              <Ionicons name="share-social-outline" size={26} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>

          <RadioPlayer size={96} onPlayingChange={setIsPlaying} />

          <TouchableOpacity style={styles.controlBtn} activeOpacity={0.85}>
            <LinearGradient
              colors={[COLORS.blue, COLORS.purple]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.controlCircle}
            >
              <Ionicons name="volume-high-outline" size={26} color={COLORS.white} />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.socialRow}>
          <SocialIcon label="Facebook" url="https://www.facebook.com/ultramedios.com.ec">
            <FontAwesome5 name="facebook-f" size={24} color={COLORS.purple} />
          </SocialIcon>

          <SocialIcon label="Instagram" url="https://ultramedios.com.ec/">
            <FontAwesome5 name="instagram" size={24} color={COLORS.purple} />
          </SocialIcon>

          <SocialIcon label="X" url="https://ultramedios.com.ec/">
            <Text style={styles.xIcon}>X</Text>
          </SocialIcon>

          <SocialIcon
            label="WhatsApp"
            url="https://api.whatsapp.com/send?phone=%2B593961234040"
          >
            <FontAwesome5 name="whatsapp" size={24} color={COLORS.purple} />
          </SocialIcon>

          <SocialIcon label="YouTube" url="https://ultramedios.com.ec/">
            <FontAwesome5 name="youtube" size={24} color={COLORS.purple} />
          </SocialIcon>
        </View>
      </View>
    </View>
  );
}

function SocialIcon({
  children,
  label,
  url,
}: {
  children: React.ReactNode;
  label: string;
  url?: string;
}) {
  const handleOpen = async () => {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
    } catch (e) {
      console.log("Error abriendo URL:", e);
    }
  };

  return (
    <TouchableOpacity style={styles.socialItem} activeOpacity={0.85} onPress={handleOpen}>
      <View style={styles.socialCircle}>{children}</View>
      <Text style={styles.socialLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0B0A1E" },

  // ✅ fondo full-screen
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  // ✅ centra el recorte (más natural)
  bgImageStyle: {
    width: "100%",
    height: "100%",
    alignSelf: "center",
  },

  content: { flex: 1, alignItems: "center", paddingHorizontal: 18 },

  logoWrap: { marginTop: 24, alignItems: "center" },
  logoStack: {
    width: 272,
    height: 272,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },

  haloWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 0,
  },
  haloRing: {
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: 0.38,
  },

  radialLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  radialBar: {
    position: "absolute",
    width: 6,
    borderRadius: 6,
    backgroundColor: COLORS.yellow,
    top: 4,
    shadowColor: COLORS.yellow,
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 7,
  },

  pulseRing: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 6,
    borderColor: "rgba(255,255,255,0.95)",
    zIndex: 2,
  },

  logoRing: {
    width: 236,
    height: 236,
    borderRadius: 118,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
    zIndex: 3,
    overflow: "hidden",
  },
  logoImg: { width: "100%", height: "100%" },

  eqRow: {
    flexDirection: "row",
    marginTop: 12,
    gap: 7,
    height: 38,
    alignItems: "flex-end",
  },
  eqBar: {
    width: 8,
    borderRadius: 8,
    backgroundColor: COLORS.yellow,
    shadowColor: COLORS.yellow,
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },

  liveRow: { marginTop: 12, alignItems: "center" },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 5,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.yellow,
    marginRight: 8,
  },
  liveText: {
    color: COLORS.white,
    fontWeight: "800",
    letterSpacing: 1.2,
    fontSize: 12,
  },

  titleWrap: { marginTop: 18, alignItems: "center" },
  title: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  subtitle: {
    marginTop: 4,
    color: COLORS.yellow,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },

  controlsRow: {
    marginTop: 30,
    width: "82%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  controlBtn: { width: 64, height: 64, borderRadius: 32 },
  controlCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  socialRow: {
    marginTop: 90,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  socialItem: { alignItems: "center" },
  socialCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  socialLabel: {
    marginTop: 6,
    color: COLORS.white,
    fontSize: 11,
    opacity: 0.95,
    textAlign: "center",
  },
  xIcon: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.purple,
    lineHeight: 24,
  },

  footerHint: {
    position: "absolute",
    bottom: 18,
    color: COLORS.white,
    fontSize: 12,
    opacity: 0.9,
  },
});
