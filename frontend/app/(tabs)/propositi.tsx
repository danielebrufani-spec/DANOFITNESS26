import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { apiService } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS } from '../../src/utils/constants';
import { FONTS } from '../../src/theme';

type Partecipante = {
  nome: string;
  cognome: string;
  completati: number;
  biglietti_vinti: number;
  raggiunti: { livello: number; titolo: string; raggiunto_il: string }[];
  attivo: { livello: number; titolo: string; descrizione: string; valore: number; target: number; scelto_il: string } | null;
};
type Lista = { totale: number; percorsi_completati: number; biglietti_assegnati: number; partecipanti: Partecipante[] };

const CIANO = '#00E5FF';
const giornoMese = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export default function PropositiAdminScreen() {
  const { isAdmin } = useAuth();
  const [lista, setLista] = useState<Lista | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const carica = useCallback(async () => {
    try {
      const r = await apiService.getPropositiAdminLista();
      setLista(r.data);
    } catch {}
  }, []);

  useEffect(() => { if (isAdmin) carica(); }, [carica, isAdmin]);

  const onRefresh = async () => { setRefreshing(true); await carica(); setRefreshing(false); };

  if (!isAdmin) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.vuotoBox} testID="propositi-admin-no-access">
          <Ionicons name="lock-closed" size={44} color={COLORS.textSecondary} />
          <Text style={s.vuoto}>Sezione riservata all'amministratore.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.push('/altro')} style={s.back} testID="propositi-admin-back">
          <Ionicons name="chevron-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.titolo}>BUONI PROPOSITI 2027</Text>
          <Text style={s.sub}>Chi ha scelto cosa e a che punto è</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.totali}>
          {[
            { v: lista?.totale ?? 0, l: 'PARTECIPANTI', id: 'totale' },
            { v: lista?.percorsi_completati ?? 0, l: 'PERCORSI FINITI', id: 'finiti' },
            { v: lista?.biglietti_assegnati ?? 0, l: 'BIGLIETTI DATI', id: 'biglietti' },
          ].map((t) => (
            <View key={t.id} style={s.totBox}>
              <Text style={s.totVal} testID={`propositi-admin-${t.id}`}>{t.v}</Text>
              <Text style={s.totLab}>{t.l}</Text>
            </View>
          ))}
        </View>

        {lista && lista.partecipanti.length === 0 ? (
          <Text style={s.vuoto} testID="propositi-admin-vuoto">Nessun cliente ha ancora scelto un obiettivo.</Text>
        ) : null}

        {lista?.partecipanti.map((p, i) => (
          <View key={`${p.nome}-${p.cognome}-${i}`} style={s.riga} testID={`propositi-admin-riga-${i}`}>
            <View style={s.rigaTop}>
              <Text style={s.nome}>{p.nome} {p.cognome}</Text>
              <View style={s.badge}>
                <Ionicons name="checkmark-circle" size={13} color={COLORS.success} />
                <Text style={s.badgeText}>{p.completati}/5</Text>
              </View>
              <View style={s.badge}>
                <Ionicons name="ticket" size={13} color="#FFD700" />
                <Text style={s.badgeText}>{p.biglietti_vinti}</Text>
              </View>
            </View>
            {p.attivo ? (
              <View style={{ marginTop: 6 }}>
                <Text style={s.attivo}>Livello {p.attivo.livello} · {p.attivo.titolo}</Text>
                <Text style={s.desc}>{p.attivo.descrizione} · scelto il {giornoMese(p.attivo.scelto_il)}</Text>
                <View style={s.barraRow}>
                  <View style={s.barra}>
                    <View style={[s.barraFill, { width: `${Math.round((p.attivo.valore / p.attivo.target) * 100)}%` }]} />
                  </View>
                  <Text style={s.barraNum}>{p.attivo.valore} / {p.attivo.target}</Text>
                </View>
              </View>
            ) : (
              <Text style={s.desc}>{p.completati === 5 ? 'Percorso completato' : 'Deve scegliere il prossimo obiettivo'}</Text>
            )}
            {p.raggiunti.length > 0 ? (
              <Text style={s.raggiunti}>
                Raggiunti: {p.raggiunti.map((r) => `L${r.livello} ${r.titolo} (${giornoMese(r.raggiunto_il)})`).join(' · ')}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.card,
  },
  back: { padding: 6 },
  titolo: { fontFamily: FONTS.headline, fontSize: 22, color: COLORS.text, letterSpacing: 1.5 },
  sub: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  scroll: { padding: 16, paddingBottom: 40 },
  totali: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  totBox: { flex: 1, backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, paddingVertical: 12, alignItems: 'center' },
  totVal: { fontFamily: FONTS.headline, fontSize: 30, color: CIANO },
  totLab: { color: COLORS.textSecondary, fontSize: 9.5, fontWeight: '900', letterSpacing: 1, marginTop: 2, textAlign: 'center' },
  vuotoBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, padding: 24 },
  vuoto: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', paddingVertical: 20 },
  riga: { backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  rigaTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nome: { flex: 1, fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 15 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.background, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 8 },
  badgeText: { color: COLORS.text, fontSize: 12, fontWeight: '900' },
  attivo: { color: CIANO, fontSize: 13, fontWeight: '900' },
  desc: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  barraRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  barra: { flex: 1, height: 8, borderRadius: 4, backgroundColor: COLORS.border, overflow: 'hidden' },
  barraFill: { height: 8, borderRadius: 4, backgroundColor: CIANO },
  barraNum: { color: COLORS.text, fontSize: 12, fontWeight: '900', minWidth: 48, textAlign: 'right' },
  raggiunti: { color: COLORS.success, fontSize: 11.5, fontWeight: '700', marginTop: 8, lineHeight: 17 },
});
