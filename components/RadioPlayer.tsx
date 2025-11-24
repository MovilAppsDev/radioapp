// components/RadioPlayer.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";
import { Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const STREAM_URL = "https://rr5100.globalhost1.com/8620/stream";

// Paleta ULTRA
const COLORS = {
  purple: "#59306A",
  pink: "#C45AA5",
  blue: "#5568A8",
  white: "#FFFFFF",
};

// Props para comunicar estado al screen
type Props = {
  size?: number;
  onPlayingChange?: (playing: boolean) => void;
};

const RadioPlayer: React.FC<Props> = ({ size = 86, onPlayingChange }) => {
  const soundRef = useRef<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    return () => {
      if (soundRef.current) {
        soundRef.current.unloadAsync();
      }
    };
  }, []);

  const playRadio = async () => {
    try {
      setLoading(true);

      if (soundRef.current) {
        await soundRef.current.playAsync();
      } else {
        const { sound } = await Audio.Sound.createAsync(
          { uri: STREAM_URL },
          { shouldPlay: true }
        );
        soundRef.current = sound;
      }

      setIsPlaying(true);
      onPlayingChange?.(true);
      setLoading(false);
    } catch (error) {
      console.log("Error al reproducir:", error);
      setLoading(false);
    }
  };

  const stopRadio = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        // Si quieres liberar todo:
        // await soundRef.current.unloadAsync();
        // soundRef.current = null;
      }

      setIsPlaying(false);
      onPlayingChange?.(false);
    } catch (error) {
      console.log("Error al detener:", error);
    }
  };

  const handlePress = () => {
    if (loading) return;
    if (isPlaying) stopRadio();
    else playRadio();
  };

  const outer = size;
  const inner = size * 0.78;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={handlePress}>
      <LinearGradient
        colors={[COLORS.pink, COLORS.purple, COLORS.blue]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.outerCircle,
          { width: outer, height: outer, borderRadius: outer / 2 },
        ]}
      >
        <View
          style={[
            styles.innerCircle,
            { width: inner, height: inner, borderRadius: inner / 2 },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.purple} />
          ) : (
            <Ionicons
              name={isPlaying ? "stop" : "play"}
              size={size * 0.36}
              color={COLORS.purple}
            />
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  outerCircle: {
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 10,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
  },
  innerCircle: {
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
});

export default RadioPlayer;
