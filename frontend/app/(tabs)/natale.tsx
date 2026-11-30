import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { apiService } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS } from '../../src/utils/constants';
import { FONTS } from '../../src/theme';
import { openWhatsApp } from '../../src/utils/whatsapp';

type Lista = {
  prenotazioni: { nome: string; cognome: string; soprannome?: string; telefono?: string; coperti: number; nomi: string[]; updated_at: string }[];
  totale_prenotazioni: number;
  totale_coperti: number;
  non_partecipano: { nome: string; cognome: string }[];
  chiuso: boolean;
};

export default function NataleAdminScreen() {
  const { isAdmin } = useAuth();
  const [lista, setLista] = useState<Lista | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const carica = useCallback(async () => {
    try {
      const r = await apiService.getNataleAdminLista();
      setLista(r.data);
    } catch {}
  }, []);

  useEffect(() => { carica(); }, [carica]);

  const onRefresh = async () => { setRefreshing(true); await carica(); setRefreshing(false); };

  const [copiato, setCopiato] = useState(false);

  const copiaLista = () => {
    if (!lista || Platform.OS !== 'web') return;
    const righe = lista.prenotazioni.map((p) => `${p.nome} ${p.cognome} — ${p.coperti} coperti: ${p.nomi.join(', ')}`);
    const pl = lista.totale_prenotazioni === 1 ? 'prenotazione' : 'prenotazioni';
    const testo = `🎄 PRANZO NATALE 2027 — Trattoria da Elide\nTotale: ${lista.totale_coperti} coperti (${lista.totale_prenotazioni} ${pl})\n\n${righe.join('\n')}`;
    try {
      navigator.clipboard.writeText(testo);
      setCopiato(true);
      setTimeout(() => setCopiato(false), 2500);
    } catch {}
  };

  if (!isAdmin) return null;

  return (
    <SafeAreaView style={st.container}>
      <View style={st.header}>
        <TouchableOpacity onPress={() => router.back()} testID="natale-admin-back">
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={st.headerTitle}>🎄 PRANZO NATALE 2027</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFD700" />}
      >
        <View style={st.totali} testID="natale-admin-totali">
          <View style={st.totaleBox}>
            <Text style={st.totaleNum}>{lista?.totale_coperti ?? '—'}</Text>
            <Text style={st.totaleLabel}>COPERTI TOTALI</Text>
          </View>
          <View style={st.totaleBox}>
            <Text style={st.totaleNum}>{lista?.totale_prenotazioni ?? '—'}</Text>
            <Text style={st.totaleLabel}>PRENOTAZIONI</Text>
          </View>
        </View>
        <Text style={st.info}>🍽️ Trattoria da Elide · €40 a persona · scadenza 12/12{lista?.chiuso ? ' · 🔒 CHIUSE' : ''}</Text>

        {Platform.OS === 'web' && (
          <TouchableOpacity style={st.copiaBtn} onPress={copiaLista} testID="natale-admin-copia">
            <Ionicons name={copiato ? 'checkmark-circle' : 'copy-outline'} size={16} color="#0E1512" />
            <Text style={st.copiaBtnText}>{copiato ? '✅ COPIATA!' : 'COPIA LISTA PER IL RISTORANTE'}</Text>
          </TouchableOpacity>
        )}

        {lista?.prenotazioni.map((p, i) => (
          <View key={i} style={st.card} testID={`natale-admin-card-${i}`}>
            <View style={st.cardHeader}>
              <Text style={st.cardNome}>{p.nome} {p.cognome}{p.soprannome ? ` "${p.soprannome}"` : ''}</Text>
              <View style={st.copertiPill}>
                <Text style={st.copertiPillText}>{p.coperti} 🍽️</Text>
              </View>
            </View>
            <Text style={st.cardNomi}>👥 {p.nomi.join(', ')}</Text>
            <View style={st.cardFooter}>
              <Text style={st.cardData}>agg. {p.updated_at}</Text>
              {!!p.telefono && Platform.OS === 'web' && (
                <TouchableOpacity onPress={() => openWhatsApp(p.telefono!)} testID={`natale-admin-wa-${i}`}>
                  <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}

        {lista && lista.prenotazioni.length === 0 && (
          <Text style={st.vuoto}>Nessuna prenotazione ancora... 🎅 aspettiamo i primi coraggiosi!</Text>
        )}

        {lista && lista.non_partecipano.length > 0 && (
          <View style={st.noBox}>
            <Text style={st.noTitolo}>😢 Hanno detto che non vengono ({lista.non_partecipano.length})</Text>
            <Text style={st.noNomi}>{lista.non_partecipano.map((n) => `${n.nome} ${n.cognome}`).join(', ')}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  headerTitle: { fontFamily: FONTS.headline, fontSize: 20, color: '#FFD700', letterSpacing: 1 },
  totali: { flexDirection: 'row', gap: 12 },
  totaleBox: { flex: 1, backgroundColor: 'rgba(198,40,40,0.16)', borderWidth: 1.5, borderColor: '#C62828', borderRadius: 16, padding: 16, alignItems: 'center' },
  totaleNum: { color: '#FFD700', fontSize: 32, fontWeight: '900' },
  totaleLabel: { color: '#E8E2D5', fontSize: 11, fontWeight: '800', letterSpacing: 1, marginTop: 2 },
  info: { color: '#9B9BA3', fontSize: 12.5, textAlign: 'center', marginTop: 10, marginBottom: 12 },
  copiaBtn: { flexDirection: 'row', gap: 8, backgroundColor: '#FFD700', borderRadius: 999, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  copiaBtnText: { color: '#0E1512', fontSize: 12.5, fontWeight: '900', letterSpacing: 0.5 },
  card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardNome: { color: '#FFF', fontSize: 15, fontWeight: '900', flex: 1 },
  copertiPill: { backgroundColor: 'rgba(46,125,50,0.3)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12, borderWidth: 1, borderColor: '#2E7D32' },
  copertiPillText: { color: '#A5D6A7', fontSize: 13, fontWeight: '900' },
  cardNomi: { color: '#E8E2D5', fontSize: 13, marginTop: 6, lineHeight: 19 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  cardData: { color: '#6B6B73', fontSize: 11 },
  vuoto: { color: '#9B9BA3', fontSize: 14, textAlign: 'center', marginTop: 30, fontStyle: 'italic' },
  noBox: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 14, marginTop: 16 },
  noTitolo: { color: '#9B9BA3', fontSize: 13, fontWeight: '800' },
  noNomi: { color: '#6B6B73', fontSize: 12.5, marginTop: 6, lineHeight: 18 },
});
