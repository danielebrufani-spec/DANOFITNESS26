import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS } from '../theme';
import { apiService, BlockedDate } from '../services/api';
import { getDateString } from '../utils/constants';
import { requestPopup, releasePopup } from '../utils/popupQueue';

const KEY = 'chiusure_viste';
const GIORNI_AVVISO = 30;
const GIORNI = ['DOM', 'LUN', 'MAR', 'MER', 'GIO', 'VEN', 'SAB'];
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

const chiave = (c: BlockedDate) => `${c.data}|${c.tipo}`;
const leggiViste = (): string[] => {
  try { return JSON.parse(window.localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

const RigaChiusura: React.FC<{ c: BlockedDate }> = ({ c }) => {
  const [y, m, d] = c.data.split('-').map(Number);
  const chiuso = c.tipo === 'chiuso';
  const colore = chiuso ? '#FF3B30' : '#FFB300';
  return (
    <View style={[s.riga, { borderLeftColor: colore }]} testID={`chiusure-riga-${c.data}`}>
      <View style={s.dataBox}>
        <Text style={s.dataGiorno}>{GIORNI[new Date(y, m - 1, d).getDay()]}</Text>
        <Text style={s.dataNumero}>{d}</Text>
        <Text style={s.dataMese}>{MESI[m - 1]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={s.tipoRow}>
          <Ionicons name={chiuso ? 'lock-closed' : 'sunny'} size={14} color={colore} />
          <Text style={[s.tipoText, { color: colore }]}>{chiuso ? 'CHIUSO' : 'SOLO LEZIONE DELLA MATTINA'}</Text>
        </View>
        {c.motivo ? <Text style={s.motivo}>{c.motivo}</Text> : null}
      </View>
    </View>
  );
};

export const ChiusurePopup: React.FC = () => {
  const [chiusure, setChiusure] = useState<BlockedDate[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    apiService.getBlockedDates().then((res) => {
      const oggi = new Date();
      const limite = new Date(oggi);
      limite.setDate(oggi.getDate() + GIORNI_AVVISO);
      const prossime = res.data.filter((c) => c.data >= getDateString(oggi) && c.data <= getDateString(limite));
      const viste = leggiViste();
      if (prossime.every((c) => viste.includes(chiave(c)))) return;
      setChiusure(prossime);
      requestPopup('chiusure', () => setVisible(true));
    }).catch(() => {});
  }, []);

  const chiudi = () => {
    try { window.localStorage.setItem(KEY, JSON.stringify(chiusure.map(chiave))); } catch {}
    setVisible(false);
    releasePopup('chiusure');
  };

  if (!visible) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={chiudi}>
      <View style={s.overlay}>
        <View style={s.card} testID="chiusure-popup">
          <View style={s.iconWrap}>
            <Ionicons name="calendar" size={26} color="#FFB300" />
          </View>
          <Text style={s.titolo}>ORARI DELLE FESTE</Text>
          <Text style={s.sottotitolo}>Segnati questi giorni prima di prenotare. Tutti gli altri: orario regolare.</Text>
          <ScrollView style={s.lista} showsVerticalScrollIndicator={false}>
            {chiusure.map((c) => <RigaChiusura key={c.data} c={c} />)}
          </ScrollView>
          <TouchableOpacity style={s.btn} onPress={chiudi} activeOpacity={0.85} testID="chiusure-popup-ok-btn">
            <Text style={s.btnText}>HO CAPITO</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: {
    width: '100%', maxWidth: 420, maxHeight: '88%', backgroundColor: '#131316', borderRadius: 22,
    borderWidth: 2, borderColor: '#FFB300', padding: 18,
  },
  iconWrap: {
    width: 52, height: 52, borderRadius: 26, alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,179,0,0.14)', borderWidth: 1.5, borderColor: 'rgba(255,179,0,0.6)',
  },
  titolo: { fontFamily: FONTS.headline, fontSize: 28, color: '#FFB300', textAlign: 'center', letterSpacing: 1.5, marginTop: 10 },
  sottotitolo: { color: '#C9C9D4', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  lista: { flexGrow: 0 },
  riga: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#1A1A24', borderRadius: 14,
    borderLeftWidth: 4, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8,
  },
  dataBox: { width: 46, alignItems: 'center' },
  dataGiorno: { color: '#A0A0B2', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  dataNumero: { fontFamily: FONTS.headline, color: '#FFF', fontSize: 26, lineHeight: 28 },
  dataMese: { color: '#A0A0B2', fontSize: 10.5, fontWeight: '700', textTransform: 'uppercase' },
  tipoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tipoText: { fontSize: 12.5, fontWeight: '900', letterSpacing: 0.6 },
  motivo: { color: '#E8E2D5', fontSize: 12.5, marginTop: 3 },
  btn: { backgroundColor: '#FFB300', borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#0A0A0C', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
});
