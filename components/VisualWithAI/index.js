// VisualWithAI.js
// import React, { useEffect, useState } from "react";
// import { View, Text, Dimensions, ActivityIndicator, Platform, StatusBar } from "react-native";
// import { LineChart, Grid } from 'react-native-svg-charts';
// import * as shape from 'd3-shape';
// import { Circle, G } from 'react-native-svg';
// import { initializeApp } from "firebase/app";
// import { getDatabase, ref, onValue } from "firebase/database";

// // --- firebase web config (replace with yours)
// const firebaseConfig = {
//   apiKey: "AIzaSyBXo2loJqCvbWuuVolQ1uyLQJtdXtN1ny4",
//   authDomain: "moistureapp-8de74.firebaseapp.com",
//   databaseURL: "https://moistureapp-8de74-default-rtdb.firebaseio.com",
//   projectId: "moistureapp-8de74",
//   storageBucket: "moistureapp-8de74.firebasestorage.app",
//   messagingSenderId: "692351156176",
//   appId: "1:692351156176:android:0d6e7e4bb385d8b052c3d5"
// };

// const app = initializeApp(firebaseConfig);
// const db = getDatabase(app);

// export default function VisualWithAI({ deviceId = "device_demo_001" }) {
//   const [readings, setReadings] = useState([]); // [{ts, value}]
//   const [anomalies, setAnomalies] = useState([]); // [{ts, value}]
//   const [forecast, setForecast] = useState([]); // [{ts, value}]
//   const [loading, setLoading] = useState(true);

//   // helper: normalize firebase snapshot value to array
//   const toArray = (val) => {
//     if (!val) return [];
//     if (Array.isArray(val)) return val;
//     // val might be an object like { "0": {...}, "1": {...} } or keyed by push ids
//     return Object.values(val);
//   };

//   useEffect(() => {
//     const rRef = ref(db, `sensors/${deviceId}/readings`);
//     const unsubR = onValue(rRef, snap => {
//       const val = snap.val();
//       const rows = toArray(val)
//         .filter(Boolean)
//         .map(r => ({ ts: Number(r.ts), value: Number(r.temperature) }))
//         .sort((a,b)=> a.ts - b.ts);
//       setReadings(rows);
//       setLoading(false);
//     });

//     const aRef = ref(db, `analysis/${deviceId}/anomalies`);
//     const unsubA = onValue(aRef, snap => {
//       const val = snap.val();
//       console.log("ANOMALIES SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(a => ({ ts: Number(a.ts), value: Number(a.value) }))
//         .sort((a,b) => a.ts - b.ts);
//         console.log("PARSED ANOMALIES:", arr);
//       setAnomalies(arr);
//     });

//     const fRef = ref(db, `analysis/${deviceId}/forecast`);
//     const unsubF = onValue(fRef, snap => {
//       const val = snap.val();
//       console.log("FORECAST SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(f => ({ ts: Number(f.ts), value: Number(f.yhat ?? f.value ?? f.y) }))
//         .sort((a,b) => a.ts - b.ts);
//         console.log("PARSED FORECAST:", arr);
//       setForecast(arr);
//     });

//     return () => { try { unsubR(); unsubA(); unsubF(); } catch(e){} };
//   }, [deviceId]);

//   if (loading) return <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><ActivityIndicator/></View>;

//   // prepare arrays for chart
//   const values = readings.map(r => r.value);
//   // forecast aligned: append forecast after existing data
//   const chartData = [...values];
//   // forecastLine: nulls for reading indices then forecast values
//   const forecastLine = Array(chartData.length).fill(null).concat(forecast.map(f => f.value));

//   // helper to find nearest index in readings for an anomaly timestamp
//   const findNearestIndex = (ts) => {
//     if (!readings.length) return -1;
//     let bestIdx = 0;
//     let bestDiff = Math.abs(readings[0].ts - ts);
//     for (let i=1; i<readings.length; i++){
//       const diff = Math.abs(readings[i].ts - ts);
//       if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
//     }
//     // optionally ignore if too far (e.g. > 30s) but here we just return nearest
//     return bestIdx;
//   };

//   // decorator to draw anomaly dots at correct index positions
//   const AnomalyDots = ({ x, y }) => (
//     <G>
//       {anomalies.map((a, idx) => {
//         const i = findNearestIndex(a.ts);
//         if (i === -1) return null;
//         return (
//           <Circle key={`a-${idx}`} cx={x(i)} cy={y(a.value)} r={4} fill="red" />
//         );
//       })}
//     </G>
//   );

//   // container to make overlays align (position:relative)
//   const chartWidth = Dimensions.get('window').width - 32;
//   const chartHeight = 260;

//   return (
//     <View style={{ flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, padding: 16, backgroundColor:'#fafafa' }}>
//       <Text style={{ fontSize: 20, fontWeight:'600', marginBottom: 8 }}>AI Analysis — Real time</Text>
//       <View style={{ backgroundColor:'#fff', borderRadius:8, padding:8 }}>
//         <View style={{ width: chartWidth, height: chartHeight, position:'relative' }}>
//           {/* Base readings line */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//             data={chartData}
//             svg={{ stroke: '#3b82f6', strokeWidth: 2 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <Grid/>
//           </LineChart>

//           {/* Forecast line overlay */}
//           {forecast.length > 0 && (
//             <LineChart
//               style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//               data={forecastLine}
//               svg={{ stroke: '#f59e0b', strokeDasharray: [4,2], strokeWidth: 2 }}
//               contentInset={{ top: 20, bottom: 20 }}
//               curve={shape.curveMonotoneX}
//             />
//           )}

//           {/* Anomaly dots overlay */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight, backgroundColor:'transparent' }}
//             data={chartData}
//             svg={{ strokeWidth:0 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <AnomalyDots />
//           </LineChart>
//         </View>
//       </View>

//       <View style={{ marginTop: 12 }}>
//         <Text>Latest reading: {readings.length ? readings[readings.length-1].value : "—"}</Text>
//         <Text>Anomalies: {anomalies.length}</Text>
//         <Text>Forecast points: {forecast.length}</Text>
//       </View>
//     </View>
//   );
// }


// import React, { useEffect, useState } from "react";
// import { View, Text, Dimensions, ActivityIndicator, Platform, StatusBar } from "react-native";
// import { LineChart, Grid } from 'react-native-svg-charts';
// import * as shape from 'd3-shape';
// import { Circle, G } from 'react-native-svg';
// import { initializeApp } from "firebase/app";
// import { getDatabase, ref, onValue } from "firebase/database";

// --- firebase web config (replace with yours)
// const firebaseConfig = {
//   apiKey: "AIzaSyBXo2loJqCvbWuuVolQ1uyLQJtdXtN1ny4",
//   authDomain: "moistureapp-8de74.firebaseapp.com",
//   databaseURL: "https://moistureapp-8de74-default-rtdb.firebaseio.com",
//   projectId: "moistureapp-8de74",
//   storageBucket: "moistureapp-8de74.firebasestorage.app",
//   messagingSenderId: "692351156176",
//   appId: "1:692351156176:android:0d6e7e4bb385d8b052c3d5"
// };

// const app = initializeApp(firebaseConfig);
// const db = getDatabase(app);

// export default function VisualWithAI({ deviceId = "device_demo_001" }) {
//   const [readings, setReadings] = useState([]); // [{ts, value}]
//   const [anomalies, setAnomalies] = useState([]); // [{ts, value, index?}]
//   const [forecast, setForecast] = useState([]); // [{ts, value}]
//   const [loading, setLoading] = useState(true);

//   // helper: normalize firebase snapshot value to array
//   const toArray = (val) => {
//     if (!val) return [];
//     if (Array.isArray(val)) return val;
//     // val might be an object like { "0": {...}, "1": {...} } or keyed by push ids
//     return Object.values(val);
//   };

//   // ----- REPLACE your old useEffect with this one -----
//   useEffect(() => {
//     const rRef = ref(db, `sensors/${deviceId}/readings`);
//     const unsubR = onValue(rRef, snap => {
//       const val = snap.val();
//       console.log("READINGS SNAPSHOT:", val);
//       const rows = toArray(val)
//         .filter(Boolean)
//         .map(r => ({ ts: Number(r.ts), value: Number(r.temperature) }))
//         .sort((a,b)=> a.ts - b.ts);
//       setReadings(rows);
//       setLoading(false);
//     });

//     const normalizeTs = (ts) => {
//       const n = Number(ts);
//       // if timestamp looks like ms (>= 1e12) convert to seconds; adjust based on your data units
//       return n > 1e12 ? Math.floor(n / 1000) : n;
//     };

//     const aRef = ref(db, `analysis/${deviceId}/anomalies`);
//     const unsubA = onValue(aRef, snap => {
//       const val = snap.val();
//       console.log("ANOMALIES SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(a => ({
//           ts: normalizeTs(a.ts),
//           value: Number(a.value),
//           index: a.index !== undefined ? Number(a.index) : undefined,
//         }))
//         .sort((a,b) => a.ts - b.ts);
//       console.log("PARSED ANOMALIES:", arr);
//       setAnomalies(arr);
//     });

//     const fRef = ref(db, `analysis/${deviceId}/forecast`);
//     const unsubF = onValue(fRef, snap => {
//       const val = snap.val();
//       console.log("FORECAST SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(f => ({ ts: normalizeTs(f.ts), value: Number(f.yhat ?? f.value ?? f.y) }))
//         .sort((a,b) => a.ts - b.ts);
//       console.log("PARSED FORECAST:", arr);
//       setForecast(arr);
//     });

//     return () => {
//       try { unsubR(); unsubA(); unsubF(); } catch(e){ console.warn(e); }
//     };
//   }, [deviceId]);
//   // ----- end replacement -----

//   if (loading) return <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><ActivityIndicator/></View>;

//   // prepare arrays for chart
//   const values = readings.map(r => r.value);
//   // forecast aligned: append forecast after existing data
//   const chartData = [...values];
//   // forecastLine: nulls for reading indices then forecast values
//   const forecastLine = Array(chartData.length).fill(null).concat(forecast.map(f => f.value));

//   // helper to find nearest index in readings for an anomaly timestamp
//   const findNearestIndex = (ts) => {
//     if (!readings.length) return -1;
//     let bestIdx = 0;
//     let bestDiff = Math.abs(readings[0].ts - ts);
//     for (let i=1; i<readings.length; i++){
//       const diff = Math.abs(readings[i].ts - ts);
//       if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
//     }
//     return bestIdx;
//   };

//   // decorator to draw anomaly dots at correct index positions
//   const AnomalyDots = ({ x, y }) => (
//     <G>
//       {anomalies.map((a, idx) => {
//         // prefer explicit index produced by your Python job if available and valid
//         const useIndex = (a.index !== undefined && a.index >= 0 && a.index < readings.length);
//         const i = useIndex ? a.index : findNearestIndex(a.ts);
//         if (i === -1) return null;
//         // get y-value from the reading when possible (keeps dot aligned with blue line)
//         const yValue = (readings[i] && readings[i].value !== undefined) ? readings[i].value : a.value;
//         return (
//           <Circle key={`a-${idx}`} cx={x(i)} cy={y(yValue)} r={4} fill="red" />
//         );
//       })}
//     </G>
//   );

//   // container to make overlays align (position:relative)
//   const chartWidth = Dimensions.get('window').width - 32;
//   const chartHeight = 260;

//   return (
//     <View style={{ flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, padding: 16, backgroundColor:'#fafafa' }}>
//       <Text style={{ fontSize: 20, fontWeight:'600', marginBottom: 8 }}>AI Analysis — Real time</Text>
//       <View style={{ backgroundColor:'#fff', borderRadius:8, padding:8 }}>
//         <View style={{ width: chartWidth, height: chartHeight, position:'relative' }}>
//           {/* Base readings line */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//             data={chartData}
//             svg={{ stroke: '#3b82f6', strokeWidth: 2 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <Grid/>
//           </LineChart>

//           {/* Forecast line overlay */}
//           {forecast.length > 0 && (
//             <LineChart
//               style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//               data={forecastLine}
//               svg={{ stroke: '#f59e0b', strokeDasharray: [4,2], strokeWidth: 2 }}
//               contentInset={{ top: 20, bottom: 20 }}
//               curve={shape.curveMonotoneX}
//             />
//           )}

//           {/* Anomaly dots overlay */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight, backgroundColor:'transparent' }}
//             data={chartData}
//             svg={{ strokeWidth:0 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <AnomalyDots />
//           </LineChart>
//         </View>
//       </View>

//       <View style={{ marginTop: 12 }}>
//         <Text>Latest reading: {readings.length ? readings[readings.length-1].value : "—"}</Text>
//         <Text>Anomalies: {anomalies.length}</Text>
//         <Text>Forecast points: {forecast.length}</Text>
//       </View>
//     </View>
//   );
// }



// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   Dimensions,
//   ActivityIndicator,
//   Platform,
//   StatusBar,
//   TouchableOpacity,
//   StyleSheet,
//   Alert
// } from "react-native";
// import { LineChart, Grid } from 'react-native-svg-charts';
// import * as shape from 'd3-shape';
// import { Circle, G } from 'react-native-svg';
// import { initializeApp } from "firebase/app";
// import { getDatabase, ref, onValue, push, set } from "firebase/database";

// // --- firebase web config (replace with yours)
// const firebaseConfig = {
//   apiKey: "AIzaSyBXo2loJqCvbWuuVolQ1uyLQJtdXtN1ny4",
//   authDomain: "moistureapp-8de74.firebaseapp.com",
//   databaseURL: "https://moistureapp-8de74-default-rtdb.firebaseio.com",
//   projectId: "moistureapp-8de74",
//   storageBucket: "moistureapp-8de74.firebasestorage.app",
//   messagingSenderId: "692351156176",
//   appId: "1:692351156176:android:0d6e7e4bb385d8b052c3d5"
// };

// const app = initializeApp(firebaseConfig);
// const db = getDatabase(app);

// export default function VisualWithAI({ deviceId = "device_demo_001" }) {
//   const [readings, setReadings] = useState([]); // [{ts, value}]
//   const [anomalies, setAnomalies] = useState([]); // [{ts, value, index?}]
//   const [forecast, setForecast] = useState([]); // [{ts, value}]
//   const [loading, setLoading] = useState(true);

//   // trigger button states
//   const [triggeringAnomaly, setTriggeringAnomaly] = useState(false);
//   const [triggeringForecast, setTriggeringForecast] = useState(false);

//   // helper: normalize firebase snapshot value to array
//   const toArray = (val) => {
//     if (!val) return [];
//     if (Array.isArray(val)) return val;
//     return Object.values(val);
//   };

//   useEffect(() => {
//     const rRef = ref(db, `sensors/${deviceId}/readings`);
//     const unsubR = onValue(rRef, snap => {
//       const val = snap.val();
//       console.log("READINGS SNAPSHOT:", val);
//       const rows = toArray(val)
//         .filter(Boolean)
//         .map(r => ({ ts: Number(r.ts), value: Number(r.temperature) }))
//         .sort((a,b)=> a.ts - b.ts);
//       setReadings(rows);
//       setLoading(false);
//     });

//     const normalizeTs = (ts) => {
//       const n = Number(ts);
//       return n > 1e12 ? Math.floor(n / 1000) : n;
//     };

//     const aRef = ref(db, `analysis/${deviceId}/anomalies`);
//     const unsubA = onValue(aRef, snap => {
//       const val = snap.val();
//       console.log("ANOMALIES SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(a => ({
//           ts: normalizeTs(a.ts),
//           value: Number(a.value),
//           index: a.index !== undefined ? Number(a.index) : undefined,
//         }))
//         .sort((a,b) => a.ts - b.ts);
//       console.log("PARSED ANOMALIES:", arr);
//       setAnomalies(arr);
//     });

//     const fRef = ref(db, `analysis/${deviceId}/forecast`);
//     const unsubF = onValue(fRef, snap => {
//       const val = snap.val();
//       console.log("FORECAST SNAPSHOT:", val);
//       const arr = toArray(val)
//         .filter(Boolean)
//         .map(f => ({ ts: normalizeTs(f.ts), value: Number(f.yhat ?? f.value ?? f.y) }))
//         .sort((a,b) => a.ts - b.ts);
//       console.log("PARSED FORECAST:", arr);
//       setForecast(arr);
//     });

//     return () => {
//       try { unsubR(); unsubA(); unsubF(); } catch(e){ console.warn(e); }
//     };
//   }, [deviceId]);

//   // ---------- TRIGGER FUNCTIONS ----------
//   // we'll push a command object into /commands/{deviceId}/ queue
//   const pushCommand = async (action) => {
//     const cmdRef = ref(db, `commands/${deviceId}`);
//     const payload = {
//       action,                     // "anomaly" or "forecast"
//       deviceId,
//       ts: Date.now(),
//       status: "pending"           // worker should change to "running" -> "done"
//     };
//     // push returns a new child ref; set payload there
//     try {
//       const newRef = await push(cmdRef);
//       await set(newRef, payload);
//       return { ok: true, key: newRef.key };
//     } catch (e) {
//       console.warn("pushCommand error", e);
//       return { ok: false, error: e };
//     }
//   };

//   const runAnomaly = async () => {
//     setTriggeringAnomaly(true);
//     try {
//       const res = await pushCommand("anomaly");
//       if (!res.ok) throw res.error || new Error("push failed");
//       Alert.alert("Triggered", "Anomaly job queued.");
//     } catch (e) {
//       Alert.alert("Error", String(e.message || e));
//     } finally {
//       setTriggeringAnomaly(false);
//     }
//   };

//   const runForecast = async () => {
//     setTriggeringForecast(true);
//     try {
//       const res = await pushCommand("forecast");
//       if (!res.ok) throw res.error || new Error("push failed");
//       Alert.alert("Triggered", "Forecast job queued.");
//     } catch (e) {
//       Alert.alert("Error", String(e.message || e));
//     } finally {
//       setTriggeringForecast(false);
//     }
//   };

//   // ---------- CHART & UI ----------
//   if (loading) return <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><ActivityIndicator/></View>;

//   const values = readings.map(r => r.value);
//   const chartData = [...values];
//   const forecastLine = Array(chartData.length).fill(null).concat(forecast.map(f => f.value));

//   const findNearestIndex = (ts) => {
//     if (!readings.length) return -1;
//     let bestIdx = 0;
//     let bestDiff = Math.abs(readings[0].ts - ts);
//     for (let i=1; i<readings.length; i++){
//       const diff = Math.abs(readings[i].ts - ts);
//       if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
//     }
//     return bestIdx;
//   };

//   const AnomalyDots = ({ x, y }) => (
//     <G>
//       {anomalies.map((a, idx) => {
//         const useIndex = (a.index !== undefined && a.index >= 0 && a.index < readings.length);
//         const i = useIndex ? a.index : findNearestIndex(a.ts);
//         if (i === -1) return null;
//         const yValue = (readings[i] && readings[i].value !== undefined) ? readings[i].value : a.value;
//         return (
//           <Circle key={`a-${idx}`} cx={x(i)} cy={y(yValue)} r={4} fill="red" />
//         );
//       })}
//     </G>
//   );

//   const chartWidth = Dimensions.get('window').width - 32;
//   const chartHeight = 260;

//   return (
//     <View style={{ flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, padding: 16, backgroundColor:'#fafafa' }}>
//       <Text style={{ fontSize: 20, fontWeight:'600', marginBottom: 8 }}>AI Analysis — Real time</Text>

//       <View style={{ flexDirection:'row', gap:8, marginBottom:8 }}>
//         <TouchableOpacity
//           style={[styles.btn, triggeringAnomaly && styles.btnDisabled]}
//           onPress={runAnomaly}
//           disabled={triggeringAnomaly || triggeringForecast}
//         >
//           {triggeringAnomaly ? <ActivityIndicator/> : <Text style={styles.btnText}>Run Anomalies</Text>}
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={[styles.btn, triggeringForecast && styles.btnDisabled]}
//           onPress={runForecast}
//           disabled={triggeringForecast || triggeringAnomaly}
//         >
//           {triggeringForecast ? <ActivityIndicator/> : <Text style={styles.btnText}>Run Forecast</Text>}
//         </TouchableOpacity>
//       </View>

//       <View style={{ backgroundColor:'#fff', borderRadius:8, padding:8 }}>
//         <View style={{ width: chartWidth, height: chartHeight, position:'relative' }}>
//           {/* Base readings line */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//             data={chartData}
//             svg={{ stroke: '#3b82f6', strokeWidth: 2 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <Grid/>
//           </LineChart>

//           {/* Forecast line overlay */}
//           {forecast.length > 0 && (
//             <LineChart
//               style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
//               data={forecastLine}
//               svg={{ stroke: '#f59e0b', strokeDasharray: [4,2], strokeWidth: 2 }}
//               contentInset={{ top: 20, bottom: 20 }}
//               curve={shape.curveMonotoneX}
//             />
//           )}

//           {/* Anomaly dots overlay */}
//           <LineChart
//             style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight, backgroundColor:'transparent' }}
//             data={chartData}
//             svg={{ strokeWidth:0 }}
//             contentInset={{ top: 20, bottom: 20 }}
//             curve={shape.curveMonotoneX}
//           >
//             <AnomalyDots />
//           </LineChart>
//         </View>
//       </View>

//       <View style={{ marginTop: 12 }}>
//         <Text>Latest reading: {readings.length ? readings[readings.length-1].value : "—"}</Text>
//         <Text>Anomalies: {anomalies.length}</Text>
//         <Text>Forecast points: {forecast.length}</Text>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   btn: {
//     backgroundColor: '#0ea5e9',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     marginRight: 8
//   },
//   btnDisabled: {
//     opacity: 0.6
//   },
//   btnText: {
//     color: '#fff',
//     fontWeight: '600'
//   }
// });

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Dimensions,
  ActivityIndicator,
  Platform,
  StatusBar,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import { LineChart, Grid } from 'react-native-svg-charts';
import * as shape from 'd3-shape';
import { Circle, G } from 'react-native-svg';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, push, set } from "firebase/database";

// NEW: auth imports
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// --- firebase web config (replace with yours)
const firebaseConfig = {
  apiKey: "AIzaSyBXo2loJqCvbWuuVolQ1uyLQJtdXtN1ny4",
  authDomain: "moistureapp-8de74.firebaseapp.com",
  databaseURL: "https://moistureapp-8de74-default-rtdb.firebaseio.com",
  projectId: "moistureapp-8de74",
  storageBucket: "moistureapp-8de74.firebasestorage.app",
  messagingSenderId: "692351156176",
  appId: "1:692351156176:android:0d6e7e4bb385d8b052c3d5"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// NEW: create auth instance
const auth = getAuth(app);

export default function VisualWithAI({ deviceId = "device_demo_001" }) {
  const [readings, setReadings] = useState([]); // [{ts, value}]
  const [anomalies, setAnomalies] = useState([]); // [{ts, value, index?}]
  const [forecast, setForecast] = useState([]); // [{ts, value}]
  const [loading, setLoading] = useState(true);

  // trigger button states
  const [triggeringAnomaly, setTriggeringAnomaly] = useState(false);
  const [triggeringForecast, setTriggeringForecast] = useState(false);

  // --------- NEW: Anonymous auth effect (place BEFORE DB listeners) ----------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        console.log('Signed in anonymously, uid=', user.uid);
      } else {
        // if not signed in, try anonymous sign-in
        signInAnonymously(auth)
          .then(() => console.log('Anonymous sign-in started'))
          .catch(err => console.warn('Anonymous sign-in failed', err));
      }
    });
    return () => unsub();
  }, []);
  // ------------------------------------------------------------------------

  // helper: normalize firebase snapshot value to array
  const toArray = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    return Object.values(val);
  };

  useEffect(() => {
    const rRef = ref(db, `sensors/${deviceId}/readings`);
    const unsubR = onValue(rRef, snap => {
      const val = snap.val();
      console.log("READINGS SNAPSHOT:", val);
      const rows = toArray(val)
        .filter(Boolean)
        .map(r => ({ ts: Number(r.ts), value: Number(r.temperature) }))
        .sort((a,b)=> a.ts - b.ts);
      setReadings(rows);
      setLoading(false);
    });

    const normalizeTs = (ts) => {
      const n = Number(ts);
      return n > 1e12 ? Math.floor(n / 1000) : n;
    };

    const aRef = ref(db, `analysis/${deviceId}/anomalies`);
    const unsubA = onValue(aRef, snap => {
      const val = snap.val();
      console.log("ANOMALIES SNAPSHOT:", val);
      const arr = toArray(val)
        .filter(Boolean)
        .map(a => ({
          ts: normalizeTs(a.ts),
          value: Number(a.value),
          index: a.index !== undefined ? Number(a.index) : undefined,
        }))
        .sort((a,b) => a.ts - b.ts);
      console.log("PARSED ANOMALIES:", arr);
      setAnomalies(arr);
    });

    const fRef = ref(db, `analysis/${deviceId}/forecast`);
    const unsubF = onValue(fRef, snap => {
      const val = snap.val();
      console.log("FORECAST SNAPSHOT:", val);
      const arr = toArray(val)
        .filter(Boolean)
        .map(f => ({ ts: normalizeTs(f.ts), value: Number(f.yhat ?? f.value ?? f.y) }))
        .sort((a,b) => a.ts - b.ts);
      console.log("PARSED FORECAST:", arr);
      setForecast(arr);
    });

    return () => {
      try { unsubR(); unsubA(); unsubF(); } catch(e){ console.warn(e); }
    };
  }, [deviceId]);

  // ---------- TRIGGER FUNCTIONS ----------
  const pushCommand = async (action) => {
    const cmdRef = ref(db, `commands/${deviceId}`);
    const payload = {
      action,                     // "anomaly" or "forecast"
      deviceId,
      ts: Date.now(),
      status: "pending"           // worker should change to "running" -> "done"
    };
    try {
      const newRef = await push(cmdRef);
      await set(newRef, payload);
      return { ok: true, key: newRef.key };
    } catch (e) {
      console.warn("pushCommand error", e);
      return { ok: false, error: e };
    }
  };

  const runAnomaly = async () => {
    setTriggeringAnomaly(true);
    try {
      const res = await pushCommand("anomaly");
      if (!res.ok) throw res.error || new Error("push failed");
      Alert.alert("Triggered", "Anomaly job queued.");
    } catch (e) {
      Alert.alert("Error", String(e.message || e));
    } finally {
      setTriggeringAnomaly(false);
    }
  };

  const runForecast = async () => {
    setTriggeringForecast(true);
    try {
      const res = await pushCommand("forecast");
      if (!res.ok) throw res.error || new Error("push failed");
      Alert.alert("Triggered", "Forecast job queued.");
    } catch (e) {
      Alert.alert("Error", String(e.message || e));
    } finally {
      setTriggeringForecast(false);
    }
  };

  // ---------- CHART & UI ----------
  if (loading) return <View style={{flex:1, justifyContent:'center', alignItems:'center'}}><ActivityIndicator/></View>;

  const values = readings.map(r => r.value);
  const chartData = [...values];
  const forecastLine = Array(chartData.length).fill(null).concat(forecast.map(f => f.value));

  const findNearestIndex = (ts) => {
    if (!readings.length) return -1;
    let bestIdx = 0;
    let bestDiff = Math.abs(readings[0].ts - ts);
    for (let i=1; i<readings.length; i++){
      const diff = Math.abs(readings[i].ts - ts);
      if (diff < bestDiff) { bestDiff = diff; bestIdx = i; }
    }
    return bestIdx;
  };

  const AnomalyDots = ({ x, y }) => (
    <G>
      {anomalies.map((a, idx) => {
        const useIndex = (a.index !== undefined && a.index >= 0 && a.index < readings.length);
        const i = useIndex ? a.index : findNearestIndex(a.ts);
        if (i === -1) return null;
        const yValue = (readings[i] && readings[i].value !== undefined) ? readings[i].value : a.value;
        return (
          <Circle key={`a-${idx}`} cx={x(i)} cy={y(yValue)} r={4} fill="red" />
        );
      })}
    </G>
  );

  const chartWidth = Dimensions.get('window').width - 32;
  const chartHeight = 260;

  return (
    <View style={{ flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, padding: 16, backgroundColor:'#fafafa' }}>
      <Text style={{ fontSize: 20, fontWeight:'600', marginBottom: 8 }}>AI Analysis — Real time</Text>

    

      <View style={{ backgroundColor:'#fff', borderRadius:8, padding:8 }}>
        <View style={{ width: chartWidth, height: chartHeight, position:'relative' }}>
          {/* Base readings line */}
          <LineChart
            style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
            data={chartData}
            svg={{ stroke: '#3b82f6', strokeWidth: 2 }}
            contentInset={{ top: 20, bottom: 20 }}
            curve={shape.curveMonotoneX}
          >
            <Grid/>
          </LineChart>

          {/* Forecast line overlay */}
          {forecast.length > 0 && (
            <LineChart
              style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight }}
              data={forecastLine}
              svg={{ stroke: '#f59e0b', strokeDasharray: [4,2], strokeWidth: 2 }}
              contentInset={{ top: 20, bottom: 20 }}
              curve={shape.curveMonotoneX}
            />
          )}

          {/* Anomaly dots overlay */}
          <LineChart
            style={{ position:'absolute', top:0, left:0, width: chartWidth, height: chartHeight, backgroundColor:'transparent' }}
            data={chartData}
            svg={{ strokeWidth:0 }}
            contentInset={{ top: 20, bottom: 20 }}
            curve={shape.curveMonotoneX}
          >
            <AnomalyDots />
          </LineChart>
        </View>
      </View>

      <View style={{ marginTop: 12 }}>
        <Text>Latest reading: {readings.length ? readings[readings.length-1].value : "—"}</Text>
        <Text>Anomalies: {anomalies.length}</Text>
        <Text>Forecast points: {forecast.length}</Text>
      </View>

        <View style={{ flexDirection:'row', gap:8, marginBottom:8 , marginTop:100 }}>
        <TouchableOpacity
          style={[styles.btn, triggeringAnomaly && styles.btnDisabled]}
          onPress={runAnomaly}
          disabled={triggeringAnomaly || triggeringForecast}
        >
          {triggeringAnomaly ? <ActivityIndicator/> : <Text style={styles.btnText}>Run Anomalies</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, triggeringForecast && styles.btnDisabled]}
          onPress={runForecast}
          disabled={triggeringForecast || triggeringAnomaly}
        >
          {triggeringForecast ? <ActivityIndicator/> : <Text style={styles.btnText}>Run Forecast</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: '#0ea5e9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8
  },
  btnDisabled: {
    opacity: 0.6
  },
  btnText: {
    color: '#fff',
    fontWeight: '600'
  }
});
