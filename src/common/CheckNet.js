import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import LottieView from "lottie-react-native";

const InternetWrapper = ({ children, onRefresh }) => {
  const [isConnected, setIsConnected] = useState(true);

  const checkInternet = async () => {
    const state = await NetInfo.fetch();
    const nowConnected = state.isConnected;

    setIsConnected(nowConnected);

    if (nowConnected && onRefresh) {
      onRefresh();   // ✅ Now this will run
    }
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const nowConnected = state.isConnected;

      // ✅ On reconnect → refresh automatically
      if (!isConnected && nowConnected && onRefresh) {
        onRefresh();
      }

      setIsConnected(nowConnected);
    });

    return () => unsubscribe();
  }, [isConnected]);

  return (
    <View style={{ flex: 1 }}>
      {!isConnected && (
        <View style={styles.overlay}>
          <LottieView
            source={require("../../assets/animation/No-Connection.json")}
            autoPlay
            loop
            style={styles.lottie}
          />

          <Text style={styles.text}>No Internet Connection</Text>

          <TouchableOpacity style={styles.button} onPress={checkInternet}>
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    zIndex: 999,
  },
  lottie: {
    width: 220,
    height: 220,
  },
  text: {
    fontSize: 18,
    marginTop: 10,
    fontWeight: "600",
    color: "#333",
  },
  button: {
    marginTop: 18,
    backgroundColor: "#1e90ff",
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});

export default InternetWrapper;
