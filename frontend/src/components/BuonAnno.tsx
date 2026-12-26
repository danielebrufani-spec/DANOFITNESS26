import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS } from '../theme';
import { useAuth } from '../context/AuthContext';
import { getTodayDateString } from '../utils/constants';
import { requestPopup, releasePopup } from '../utils/popupQueue';
import { ConfettiBurst } from './ConfettiBurst';

const KEY = 'buon_anno_2027_visto';
const DAL = '2027-01-01';
const AL = '2027-01-15';

export const BuonAnnoPopup: React.FC = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [coriandoli, setCoriandoli] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const oggi = getTodayDateString();
    if (oggi < DAL || oggi > AL) return;
    try {
      if (window.localStorage.getItem(KEY) === '1') return;
    } catch {}
    requestPopup('buon-anno-2027', () => { setVisible(true); setCoriandoli(Date.now()); });
  }, []);

  const chiudi = () => {
    try { window.localStorage.setItem(KEY, '1'); } catch {}
    setVisible(false);
    releasePopup('buon-anno-2027');
  };

  return (
    <>
      <ConfettiBurst trigger={coriandoli} />
      {visible && (
        <Modal visible transparent animationType="fade" onRequestClose={chiudi}>
          <View style={s.overlay}>
            <View style={s.card} testID="buon-anno-popup">
              <View style={s.iconWrap}>
                <Ionicons name="sparkles" size={28} color="#FFD700" />
              </View>
              <Text style={s.sopra}>BUON ANNO{user?.nome ? `, ${user.nome.toUpperCase()}` : ''}!</Text>
              <Text style={s.anno} testID="buon-anno-titolo">2027</Text>
              <View style={s.barra} />
              <Text style={s.testo}>
                Grazie per aver sudato con noi nel 2026. Il nuovo anno parte forte: nuove lezioni, nuove sfide e la
                solita voglia di divertirsi insieme.
              </Text>
              <Text style={s.firma}>Daniele e lo staff DanoFitness23</Text>
              <TouchableOpacity style={s.btn} onPress={chiudi} activeOpacity={0.85} testID="buon-anno-ok-btn">
                <Text style={s.btnText}>INIZIAMO IL 2027</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.88)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  card: {
    width: '100%', maxWidth: 400, backgroundColor: '#131316', borderRadius: 24, borderWidth: 2,
    borderColor: '#FFD700', paddingVertical: 26, paddingHorizontal: 22, alignItems: 'center',
  },
  iconWrap: {
    width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,215,0,0.12)', borderWidth: 1.5, borderColor: 'rgba(255,215,0,0.6)',
  },
  sopra: { color: '#FFD700', fontSize: 14, fontWeight: '900', letterSpacing: 2.5, marginTop: 14, textAlign: 'center' },
  anno: { fontFamily: FONTS.headline, color: '#FFF', fontSize: 96, lineHeight: 98, letterSpacing: 4, marginTop: 2 },
  barra: { width: 64, height: 4, borderRadius: 2, backgroundColor: '#FF3B30', marginTop: 2, marginBottom: 14 },
  testo: { color: '#E8E2D5', fontSize: 14.5, lineHeight: 22, textAlign: 'center' },
  firma: { color: '#A0A0B2', fontSize: 12.5, fontStyle: 'italic', marginTop: 10, textAlign: 'center' },
  btn: { backgroundColor: '#FFD700', borderRadius: 999, paddingVertical: 14, paddingHorizontal: 30, marginTop: 20, alignSelf: 'stretch', alignItems: 'center' },
  btnText: { color: '#0A0A0C', fontSize: 14, fontWeight: '900', letterSpacing: 1.2 },
});
