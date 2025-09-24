// import React, { useEffect, useState } from "react";
// import { View, Text, Dimensions } from "react-native";
// // import { LineChart } from "react-native-chart-kit";
// import * as LineChart from "react-native-chart-kit"; 
// export default function Visual() {
//   const [data, setData] = useState([10, 20, 30]);

//   useEffect(() => {
//     let i = 1;
//     const interval = setInterval(() => {
//       setData(prev => [...prev.slice(-20), Math.floor(Math.random() * 100)]);
//       i++;
//     }, 1000);
//     return () => clearInterval(interval);
//   }, []);

//   return (
//      <View style={{ flex: 1, padding: 16, backgroundColor: "#f5f5f5", marginTop:30 }}>
//       <Text style={{ fontSize: 20, marginBottom: 12 }}>📊 Real-Time Data</Text>
//       <LineChart
//         data={{
//           labels: Array.from({ length: data.length }, (_, i) => i.toString()),
//           datasets: [{ data }]
//         }}
//         width={Dimensions.get("window").width - 32}
//         height={220}
//         yAxisSuffix=""
//         chartConfig={{
//           backgroundColor: "#fff",
//           backgroundGradientFrom: "#fff",
//           backgroundGradientTo: "#fff",
//           decimalPlaces: 0,
//           color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
//           labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
//           propsForDots: { r: "3", strokeWidth: "2", stroke: "#3b82f6" }
//         }}
//         bezier
//         // style={{ borderRadius: 8 }}
//       />
//     </View>
//   );
// }

import React, { useEffect, useState } from "react";
import { View, Text, Dimensions, ScrollView } from "react-native";
import * as ChartKit from "react-native-chart-kit"; // <- use namespace import for safety

export default function Visual() {
  const [data, setData] = useState([10, 20, 30]);
  const LineChart = ChartKit && (ChartKit.LineChart || ChartKit.default?.LineChart);

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => [...prev.slice(-20), Math.floor(Math.random() * 100)]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Default chartConfig to avoid undefined
  const defaultChartConfig = {
    backgroundColor: "#fff",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    propsForDots: { r: "3", strokeWidth: "2", stroke: "#3b82f6" },
    style: { borderRadius: 8 } // <-- ensure style exists
  };

  const chartData = {
    labels: Array.from({ length: data.length }, (_, i) => i.toString()),
    datasets: [{ data }]
  };

  // Debug logs — look at Metro console
  useEffect(() => {
    console.log("ChartKit exports:", Object.keys(ChartKit || {}));
    console.log("Resolved LineChart:", LineChart ? "OK" : "MISSING");
    console.log("chartData:", chartData);
    console.log("chartConfig:", defaultChartConfig);
  }, [data]);

  if (!LineChart) {
    return (
      <View style={{ flex: 1, padding: 16, marginTop: 30 }}>
        <Text style={{ fontSize: 16, color: "red", marginBottom: 8 }}>
          Chart component not available.
        </Text>
        <Text>Please confirm react-native-chart-kit and react-native-svg are installed and rebuilt.</Text>
      </View>
    );
  }

  // Defensive render: wrap in try/catch to capture library runtime errors
  try {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1, padding: 16, backgroundColor: "#f5f5f5", marginTop: 30 }}>
          <Text style={{ fontSize: 20, marginBottom: 12 }}>📊 Real-Time Data</Text>
          <LineChart
            data={chartData}
            width={Dimensions.get("window").width - 32}
            height={220}
            yAxisSuffix=""
            chartConfig={defaultChartConfig}
            bezier
            style={{ borderRadius: 8 }}
          />
        </View>
      </ScrollView>
    );
  } catch (err) {
    console.warn("Chart runtime error:", err);
    return (
      <View style={{ flex: 1, padding: 16, marginTop: 30 }}>
        <Text style={{ fontSize: 16, color: "red" }}>Chart runtime error — check console.</Text>
        <Text>{err?.message}</Text>
      </View>
    );
  }
}

