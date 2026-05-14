import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, 
  SafeAreaView, StatusBar, TextInput, Switch, ScrollView, Image 
} from 'react-native';

export default function App() {
  const [screen, setScreen] = useState('settings');
  const [isLocked, setIsLocked] = useState(false);
  const [fateResult, setFateResult] = useState(null);
  const [fischer960, setFischer960] = useState(null);
  const [swapped, setSwapped] = useState(false);

  // --- НАЛАШТУВАННЯ ---
  const [config, setConfig] = useState({
    whiteTime: 300,
    blackTime: 300,
    bonus: 2,
    mode: 'fischer', 
    isArmageddon: false
  });

  // --- СТАН ГРИ ---
  const [p1Time, setP1Time] = useState(300);
  const [p2Time, setP2Time] = useState(300);
  const [delayRemaining, setDelayRemaining] = useState(0);
  const [activePlayer, setActivePlayer] = useState(null);
  const [isPaused, setIsPaused] = useState(true); // ТУТ БУЛА ПОМИЛКА, ВИПРАВЛЕНО
  const [moveCount, setMoveCount] = useState(0);

  const resetClock = () => {
    setP1Time(config.whiteTime);
    setP2Time(config.blackTime);
    setDelayRemaining(0);
    setMoveCount(0);
    setActivePlayer(null);
    setIsPaused(true);
  };

  const setPreset = (w, b, bns, mode, arm) => {
    setConfig({ whiteTime: w, blackTime: b, bonus: bns, mode: mode, isArmageddon: arm });
  };

  useEffect(() => {
    let interval;
    if (activePlayer && !isPaused) {
      interval = setInterval(() => {
        if (delayRemaining > 0) {
          setDelayRemaining(d => d - 1);
        } else {
          if (activePlayer === 1) setP1Time(t => (t > 0 ? t - 1 : 0));
          else setP2Time(t => (t > 0 ? t - 1 : 0));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activePlayer, isPaused, delayRemaining]);

  const handlePress = (player) => {
    if (isPaused && activePlayer !== null) return;
    if (p1Time === 0 || p2Time === 0) return;
    
    if (activePlayer === player || activePlayer === null) {
      if (config.mode === 'fischer' && activePlayer !== null) {
        if (player === 1) setP1Time(t => t + config.bonus);
        else setP2Time(t => t + config.bonus);
      }
      setMoveCount(m => m + 1);
      setActivePlayer(player === 1 ? 2 : 1);
      if (config.mode === 'delay') setDelayRemaining(config.bonus);
      else setDelayRemaining(0);
      setIsPaused(false);
    }
  };

  if (screen === 'settings') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.logoBox}>
             <Image source={require('./assets/logo.jpg')} style={styles.logoImageSmall} resizeMode="contain" />
          </View>

          <Text style={styles.goldHeader}>КОНТРОЛЬ</Text>
          <View style={styles.presetRow}>
            <TouchableOpacity style={styles.card} onPress={() => setPreset(60, 60, 0, 'fischer', false)}><Text style={styles.cardTitle}>1+0</Text></TouchableOpacity>
            <TouchableOpacity style={styles.card} onPress={() => setPreset(180, 180, 2, 'fischer', false)}><Text style={styles.cardTitle}>3+2</Text></TouchableOpacity>
            <TouchableOpacity style={styles.card} onPress={() => setPreset(600, 600, 5, 'fischer', false)}><Text style={styles.cardTitle}>10+5</Text></TouchableOpacity>
          </View>

          <View style={styles.fateContainer}>
             <TouchableOpacity style={styles.actionBtn} onPress={() => setFateResult(Math.random() > 0.5 ? "БІЛІ ⚪" : "ЧОРНІ ⚫")}>
                <Text style={styles.actionBtnText}>{fateResult ? fateResult : "ЖЕРЕБ КОЛЬОРУ"}</Text>
             </TouchableOpacity>
             <TouchableOpacity style={[styles.actionBtn, {marginTop: 8, backgroundColor: '#112240'}]} onPress={() => setFischer960(Math.floor(Math.random() * 960) + 1)}>
                <Text style={[styles.actionBtnText, {color: '#c2a300'}]}>{fischer960 ? `ПОЗИЦІЯ №${fischer960}` : "ГЕНЕРУВАТИ 960"}</Text>
             </TouchableOpacity>
          </View>

          <Text style={styles.goldHeader}>РЕЖИМИ</Text>
          <View style={styles.rowBetween}><Text style={styles.darkText}>Армагедон</Text><Switch value={config.isArmageddon} onValueChange={(v) => setConfig({...config, isArmageddon: v})} /></View>
          <View style={styles.rowBetween}><Text style={styles.darkText}>Режим Delay</Text><Switch value={config.mode === 'delay'} onValueChange={(v) => setConfig({...config, mode: v ? 'delay' : 'fischer'})} /></View>

          <Text style={styles.label}>Час Білих / Чорних (сек):</Text>
          <View style={styles.rowBetween}>
             <TextInput style={styles.inputHalf} keyboardType="numeric" value={config.whiteTime.toString()} onChangeText={(v) => setConfig({...config, whiteTime: parseInt(v) || 0})} />
             <TextInput style={styles.inputHalf} keyboardType="numeric" value={config.blackTime.toString()} onChangeText={(v) => setConfig({...config, blackTime: parseInt(v) || 0})} />
          </View>
          
          <Text style={styles.label}>Бонус / Затримка (сек):</Text>
          <TextInput style={styles.inputFull} keyboardType="numeric" value={config.bonus.toString()} onChangeText={(v) => setConfig({...config, bonus: parseInt(v) || 0})} />

          <TouchableOpacity style={styles.finalStartBtn} onPress={() => { resetClock(); setScreen('game'); }}>
            <Text style={styles.finalStartBtnText}>ДО ГРИ</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const playerA = swapped ? { id: 1, time: p1Time, label: config.isArmageddon ? "ГЕТЬМАН" : "БІЛІ", color: '#e6e6e6' } 
                          : { id: 2, time: p2Time, label: config.isArmageddon ? "ОТАМАН" : "ЧОРНІ", color: '#c2a300' };
  
  const playerB = swapped ? { id: 2, time: p2Time, label: config.isArmageddon ? "ОТАМАН" : "ЧОРНІ", color: '#c2a300' } 
                          : { id: 1, time: p1Time, label: config.isArmageddon ? "ГЕТЬМАН" : "БІЛІ", color: '#e6e6e6' };

  return (
    <SafeAreaView style={styles.gameContainer}>
       <StatusBar hidden />
       
       <TouchableOpacity onPress={() => handlePress(playerA.id)} style={[styles.pBtn, {backgroundColor: playerA.color}, activePlayer === playerA.id && styles.activeActive]}>
          <View style={{ transform: [{ rotate: '180deg' }], alignItems: 'center' }}>
            <Text style={styles.gameTime}>{Math.floor(playerA.time/60)}:{(playerA.time%60).toString().padStart(2,'0')}</Text>
            {delayRemaining > 0 && activePlayer === playerA.id && <Text style={styles.delayMsg}>ЗАЧЕКАЙ: {delayRemaining}с</Text>}
            <Text style={styles.roleTitle}>{playerA.label}</Text>
          </View>
       </TouchableOpacity>

       <View style={styles.gameBar}>
          <TouchableOpacity disabled={isLocked} onPress={() => setIsPaused(!isPaused)} style={isLocked && styles.disabledIcon}>
             <Text style={styles.barIcon}>{isPaused ? "▶️" : "⏸"}</Text>
          </TouchableOpacity>

          <TouchableOpacity disabled={isLocked} onPress={() => setSwapped(!swapped)} style={[styles.swapBtn, isLocked && styles.disabledIcon]}>
             <Text style={styles.swapIcon}>⇄</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setIsLocked(!isLocked)} style={[styles.lockBtn, isLocked ? styles.lockRed : styles.lockGreen]}>
             <Text style={styles.barIcon}>{isLocked ? "🔒" : "🔓"}</Text>
          </TouchableOpacity>

          <TouchableOpacity disabled={isLocked} onPress={() => setScreen('settings')} style={isLocked && styles.disabledIcon}>
             <Text style={styles.barIcon}>⚙️</Text>
          </TouchableOpacity>

          <TouchableOpacity disabled={isLocked} onPress={resetClock} style={isLocked && styles.disabledIcon}>
             <Text style={styles.barIcon}>🔄</Text>
          </TouchableOpacity>
       </View>

       <TouchableOpacity onPress={() => handlePress(playerB.id)} style={[styles.pBtn, {backgroundColor: playerB.color}, activePlayer === playerB.id && styles.activeActive]}>
          <View style={{alignItems: 'center'}}>
            <Text style={styles.gameTime}>{Math.floor(playerB.time/60)}:{(playerB.time%60).toString().padStart(2,'0')}</Text>
            {delayRemaining > 0 && activePlayer === playerB.id && <Text style={styles.delayMsg}>ЗАЧЕКАЙ: {delayRemaining}с</Text>}
            <Text style={styles.roleTitle}>{playerB.label}</Text>
          </View>
       </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdfbf2' },
  scrollContainer: { padding: 20, alignItems: 'center' },
  logoImageSmall: { width: 80, height: 80 },
  logoBox: { marginVertical: 5, alignItems: 'center' },
  goldHeader: { color: '#1e3a5f', fontSize: 13, fontWeight: 'bold', marginVertical: 8, alignSelf: 'flex-start' },
  presetRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 15 },
  card: { backgroundColor: '#fff', width: '31%', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#d4af37', alignItems: 'center' },
  cardTitle: { color: '#1e3a5f', fontSize: 14, fontWeight: 'bold' },
  fateContainer: { width: '100%', backgroundColor: '#fff', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#1e3a5f', marginBottom: 15 },
  actionBtn: { backgroundColor: '#1e3a5f', padding: 10, borderRadius: 8 },
  actionBtnText: { textAlign: 'center', fontWeight: 'bold', color: '#fff', fontSize: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center', marginBottom: 10 },
  darkText: { color: '#1e3a5f', fontSize: 15, fontWeight: '600' },
  label: { color: '#1e3a5f', fontSize: 12, alignSelf: 'flex-start', marginBottom: 3 },
  inputHalf: { backgroundColor: '#fff', width: '48%', padding: 8, borderRadius: 8, fontSize: 16, textAlign: 'center', borderWidth: 1, borderColor: '#ccc' },
  inputFull: { backgroundColor: '#fff', width: '100%', padding: 8, borderRadius: 8, fontSize: 16, textAlign: 'center', marginBottom: 15, borderWidth: 1, borderColor: '#ccc' },
  finalStartBtn: { backgroundColor: '#1e3a5f', width: '100%', padding: 15, borderRadius: 15, marginBottom: 30 },
  finalStartBtnText: { color: '#fff', textAlign: 'center', fontSize: 20, fontWeight: 'bold' },
  gameContainer: { flex: 1, backgroundColor: '#000' },
  pBtn: { flex: 1, justifyContent: 'center', alignItems: 'center', margin: 4, borderRadius: 20 },
  gameTime: { fontSize: 80, fontWeight: 'bold' },
  activeActive: { borderWidth: 8, borderColor: '#1e3a5f' },
  delayMsg: { fontSize: 20, color: '#ff4d4d', fontWeight: 'bold' },
  roleTitle: { fontSize: 16, fontWeight: 'bold', marginTop: 5 },
  gameBar: { height: 85, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#112240', paddingHorizontal: 10 },
  barIcon: { fontSize: 28, color: '#fff' },
  swapBtn: { backgroundColor: '#1e3a5f', padding: 8, borderRadius: 10, borderWidth: 1, borderColor: '#fff' },
  swapIcon: { fontSize: 28, color: '#c2a300', fontWeight: 'bold' },
  lockBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12, borderWidth: 2, borderColor: '#fff' },
  lockGreen: { backgroundColor: '#2ecc71' },
  lockRed: { backgroundColor: '#e74c3c' },
  disabledIcon: { opacity: 0.15 },
});