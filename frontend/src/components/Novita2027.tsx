import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView, Platform } from 'react-native';
import { FONTS } from '../theme';
import { requestPopup, releasePopup } from '../utils/popupQueue';

const LUCA_FOTO_URL = 'https://customer-assets-7cd3h4nn.emergentagent.net/job_120068e1-741e-430e-86ee-0f10594d3f2d/artifacts/dc6cd852d27bcd69_luca%20ubaldi.webp';
const KEY = 'novita2027_visto';

const Novita2027Dettaglio: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => {
  const chiediAlMaestro = () => {
    if (Platform.OS === 'web') {
      const msg = 'Ciao Daniele! Vorrei qualche info sul nutrizionista dott. Cipiciani 🍎';
      window.open(`https://wa.me/393395020625?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  if (!visible) return null;
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.card} testID="novita2027-modal">
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
            <Text style={s.header}>⭐ NOVITÀ 2027 ⭐</Text>
            <Text style={s.headerSub}>Il nuovo anno parte col botto: due grandi novità per te!</Text>

            {/* SCHEDA LUCA / POWER FUNK */}
            <View style={s.schedaLuca} testID="novita2027-scheda-luca">
              <Image source={{ uri: LUCA_FOTO_URL }} style={s.fotoLuca} resizeMode="cover" />
              <Text style={s.schedaTitolo}>🔥 POWER FUNK con LUCA</Text>
              <Text style={s.presentazione}>
                "Ciao, sono Luca, Personal Trainer certificato Invictus. Da sempre appassionato di allenamento,
                nel mio corso di funzionale unisco esercizi dinamici e progressivi per sviluppare forza,
                resistenza e coordinazione in sicurezza. Un percorso adatto a tutti, pensato per far crescere
                le tue capacità divertendoci."
              </Text>
              <View style={s.quandoBox}>
                <Text style={s.quandoText}>📅 Da sabato 9 gennaio · ogni SABATO ore 11:00</Text>
                <Text style={s.quandoSub}>La trovi nel calendario prenotazioni dal 9/1! 💪</Text>
              </View>
            </View>

            {/* SCHEDA NUTRIZIONISTA */}
            <View style={s.schedaNutri} testID="novita2027-scheda-nutri">
              <Text style={s.nutriEmoji}>🍎</Text>
              <Text style={s.schedaTitoloNutri}>CONSULENZA NUTRIZIONALE</Text>
              <Text style={s.nutriNome}>Dott. Michele Cipiciani</Text>
              <Text style={s.nutriRuolo}>Biologo Nutrizionista</Text>
              <Text style={s.nutriTesto}>
                Ogni <Text style={s.bold}>VENERDÌ POMERIGGIO</Text> presso la scuola, <Text style={s.bold}>su prenotazione</Text>,
                sarà a tua disposizione per seguirti con consulenze e piani alimentari personalizzati.
              </Text>
              <TouchableOpacity style={s.waBtn} onPress={chiediAlMaestro} testID="novita2027-wa-btn">
                <Text style={s.waBtnText}>💬 CHIEDI AL MAESTRO</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
          <TouchableOpacity style={s.chiudiBtn} onPress={onClose} testID="novita2027-chiudi-btn">
            <Text style={s.chiudiBtnText}>CHIUDI</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export const Novita2027Popup: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') {
      try {
        if (window.localStorage.getItem(KEY) === '1') return;
      } catch {}
    }
    requestPopup('novita-2027', () => setVisible(true));
  }, []);

  const chiudi = () => {
    if (Platform.OS === 'web') {
      try { window.localStorage.setItem(KEY, '1'); } catch {}
    }
    setVisible(false);
    releasePopup('novita-2027');
  };

  return <Novita2027Dettaglio visible={visible} onClose={chiudi} />;
};

export const Novita2027Banner: React.FC = () => {
  const [dettaglio, setDettaglio] = useState(false);
  return (
    <>
      <TouchableOpacity style={s.banner} onPress={() => setDettaglio(true)} testID="novita2027-banner">
        <Text style={s.bannerEmoji}>⭐</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.bannerTitolo}>NOVITÀ 2027!</Text>
          <Text style={s.bannerSub}>Power Funk con Luca + Nutrizionista · Tocca per scoprire 🔥</Text>
        </View>
        <Text style={s.bannerEmoji}>🍎</Text>
      </TouchableOpacity>
      <Novita2027Dettaglio visible={dettaglio} onClose={() => setDettaglio(false)} />
    </>
  );
};

const PRIMA_POWER_FUNK = new Date(2027, 0, 9, 11, 0).getTime();

export const PowerFunkCountdown: React.FC = () => {
  const [ora, setOra] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setOra(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const minuti = Math.floor((PRIMA_POWER_FUNK - ora) / 60000);
  if (minuti < 0) return null;
  const blocchi = [
    { valore: Math.floor(minuti / 1440), label: 'GIORNI' },
    { valore: Math.floor((minuti % 1440) / 60), label: 'ORE' },
    { valore: minuti % 60, label: 'MIN' },
  ];
  return (
    <View style={s.cdCard} testID="power-funk-countdown">
      <Text style={s.cdTitolo}>PRIMA LEZIONE POWER FUNK CON LUCA</Text>
      <View style={s.cdRow}>
        {blocchi.map((b) => (
          <View key={b.label} style={s.cdBox}>
            <Text style={s.cdValore} testID={`power-funk-countdown-${b.label.toLowerCase()}`}>{String(b.valore).padStart(2, '0')}</Text>
            <Text style={s.cdLabel}>{b.label}</Text>
          </View>
        ))}
      </View>
      <Text style={s.cdSub}>Sabato 9 gennaio · ore 11:00 · si prenota dal calendario come tutte le altre</Text>
    </View>
  );
};

const s = StyleSheet.create({
  cdCard: {
    backgroundColor: '#131316', borderWidth: 1.5, borderColor: 'rgba(255,145,0,0.6)', borderRadius: 16,
    paddingVertical: 14, paddingHorizontal: 14, marginBottom: 14, alignItems: 'center',
  },
  cdTitolo: { fontFamily: FONTS.headline, color: '#FF9100', fontSize: 20, letterSpacing: 1.2, textAlign: 'center' },
  cdRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cdBox: {
    minWidth: 74, alignItems: 'center', backgroundColor: 'rgba(255,145,0,0.1)', borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(255,145,0,0.35)', paddingVertical: 8, paddingHorizontal: 10,
  },
  cdValore: { fontFamily: FONTS.headline, color: '#FFF', fontSize: 34, lineHeight: 36 },
  cdLabel: { color: '#FFB866', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: 2 },
  cdSub: { color: '#C9C9D4', fontSize: 12, textAlign: 'center', marginTop: 10 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 14 },
  card: {
    width: '100%', maxWidth: 440, maxHeight: '95%', backgroundColor: '#131316', borderRadius: 22,
    borderWidth: 2, borderColor: '#FF9100', padding: 16,
  },
  header: { fontFamily: FONTS.headline, fontSize: 26, color: '#FFD700', textAlign: 'center', letterSpacing: 1.5 },
  headerSub: { color: '#E8E2D5', fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  schedaLuca: {
    backgroundColor: 'rgba(255,145,0,0.1)', borderRadius: 16, borderWidth: 1.5,
    borderColor: 'rgba(255,145,0,0.55)', padding: 14, alignItems: 'center',
  },
  fotoLuca: { width: 130, height: 130, borderRadius: 65, borderWidth: 3, borderColor: '#FF9100' },
  schedaTitolo: { color: '#FF9100', fontSize: 18, fontWeight: '900', letterSpacing: 0.8, marginTop: 10, textAlign: 'center' },
  presentazione: { color: '#E8E2D5', fontSize: 13, lineHeight: 20, fontStyle: 'italic', textAlign: 'center', marginTop: 8 },
  quandoBox: { backgroundColor: 'rgba(255,215,0,0.12)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,215,0,0.5)', padding: 10, marginTop: 10, width: '100%', alignItems: 'center' },
  quandoText: { color: '#FFD700', fontSize: 13.5, fontWeight: '900', textAlign: 'center' },
  quandoSub: { color: '#E8E2D5', fontSize: 12, marginTop: 3, textAlign: 'center' },
  schedaNutri: {
    backgroundColor: 'rgba(46,125,50,0.14)', borderRadius: 16, borderWidth: 1.5,
    borderColor: 'rgba(76,175,80,0.55)', padding: 14, alignItems: 'center', marginTop: 12,
  },
  nutriEmoji: { fontSize: 40 },
  schedaTitoloNutri: { color: '#A5D6A7', fontSize: 13, fontWeight: '900', letterSpacing: 1.2, marginTop: 4 },
  nutriNome: { color: '#FFF', fontSize: 19, fontWeight: '900', marginTop: 6 },
  nutriRuolo: { color: '#A5D6A7', fontSize: 13, fontWeight: '700', marginTop: 2 },
  nutriTesto: { color: '#E8E2D5', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 10 },
  bold: { fontWeight: '900', color: '#FFF' },
  waBtn: { backgroundColor: '#25D366', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 26, marginTop: 12 },
  waBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  chiudiBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 10 },
  chiudiBtnText: { color: '#9B9BA3', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,145,0,0.14)',
    borderWidth: 1.5, borderColor: '#FF9100', borderRadius: 16, padding: 14, marginBottom: 14,
  },
  bannerEmoji: { fontSize: 26 },
  bannerTitolo: { color: '#FF9100', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
  bannerSub: { color: '#E8E2D5', fontSize: 12, marginTop: 2 },
});
