import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, getTodayDateString } from '../utils/constants';
import { FONTS } from '../theme';
import { apiService, BlockedDate } from '../services/api';

type Tipo = BlockedDate['tipo'];
type Conferma = { prenotazioni: number; dettaglio: { nome: string; orario: string }[] };

const GIORNI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const TIPI: { key: Tipo; label: string; icon: any; color: string }[] = [
  { key: 'chiuso', label: 'Chiuso tutto il giorno', icon: 'lock-closed', color: '#FF3B30' },
  { key: 'solo_mattina', label: 'Solo mattina', icon: 'sunny', color: '#FFB300' },
];

const dataLeggibile = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${GIORNI[new Date(y, m - 1, d).getDay()]} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
};

export const ChiusureManager: React.FC = () => {
  const [lista, setLista] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState('');
  const [tipo, setTipo] = useState<Tipo>('chiuso');
  const [motivo, setMotivo] = useState('');
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');
  const [conferma, setConferma] = useState<Conferma | null>(null);

  const carica = async () => {
    try {
      const res = await apiService.getBlockedDates();
      setLista(res.data.filter((c) => c.data >= getTodayDateString()));
    } catch {
      setErrore('Non riesco a caricare le chiusure');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carica(); }, []);

  const salva = async (confermato: boolean) => {
    setErrore('');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { setErrore('Scegli una data'); return; }
    setSaving(true);
    try {
      const res = await apiService.blockDate(data, motivo.trim(), tipo, confermato);
      if (res.data.richiede_conferma) {
        setConferma(res.data);
        return;
      }
      setConferma(null);
      setData('');
      setMotivo('');
      await carica();
    } catch (e: any) {
      setErrore(e?.response?.data?.detail || 'Errore nel salvataggio');
    } finally {
      setSaving(false);
    }
  };

  const rimuovi = async (c: BlockedDate) => {
    if (Platform.OS === 'web' && !window.confirm(`Riaprire le prenotazioni di ${dataLeggibile(c.data)}?`)) return;
    try {
      await apiService.unblockDate(c.data);
      await carica();
    } catch (e: any) {
      setErrore(e?.response?.data?.detail || 'Errore nella rimozione');
    }
  };

  return (
    <View style={s.box} testID="chiusure-manager">
      <View style={s.titoloRow}>
        <Ionicons name="lock-closed" size={18} color={COLORS.warning} />
        <Text style={s.titolo}>CHIUSURE E FESTIVITÀ</Text>
      </View>
      <Text style={s.sub}>I giorni che aggiungi qui si chiudono da soli nel calendario dei clienti, che ricevono un avviso in Home.</Text>

      <Text style={s.label}>Giorno</Text>
      {Platform.OS === 'web' ? (
        React.createElement('input', {
          type: 'date',
          value: data,
          min: getTodayDateString(),
          'data-testid': 'chiusure-data-input',
          onChange: (e: any) => { setData(e.target.value); setConferma(null); },
          style: {
            backgroundColor: COLORS.background, color: COLORS.text, border: `1px solid ${COLORS.border}`,
            borderRadius: 10, padding: '11px 12px', fontSize: 15, colorScheme: 'dark', fontFamily: 'inherit',
          },
        })
      ) : (
        <TextInput style={s.input} value={data} onChangeText={setData} placeholder="AAAA-MM-GG" placeholderTextColor={COLORS.textMuted} />
      )}

      <Text style={s.label}>Tipo di chiusura</Text>
      <View style={s.tipiRow}>
        {TIPI.map((t) => {
          const attivo = tipo === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[s.tipoBtn, attivo && { borderColor: t.color, backgroundColor: `${t.color}22` }]}
              onPress={() => { setTipo(t.key); setConferma(null); }}
              testID={`chiusure-tipo-${t.key}`}
            >
              <Ionicons name={t.icon} size={15} color={attivo ? t.color : COLORS.textSecondary} />
              <Text style={[s.tipoText, attivo && { color: t.color }]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={s.label}>Messaggio per i clienti (facoltativo)</Text>
      <TextInput
        style={s.input}
        value={motivo}
        onChangeText={setMotivo}
        placeholder="Es. Buona Pasqua! Si riparte martedì"
        placeholderTextColor={COLORS.textMuted}
        maxLength={120}
        testID="chiusure-motivo-input"
      />

      {errore ? <Text style={s.errore} testID="chiusure-errore">{errore}</Text> : null}

      {conferma ? (
        <View style={s.confermaBox} testID="chiusure-conferma-box">
          <Text style={s.confermaTitolo}>
            {conferma.prenotazioni === 1 ? 'C\'è 1 prenotazione' : `Ci sono ${conferma.prenotazioni} prenotazioni`} in questo giorno
          </Text>
          <Text style={s.confermaNomi}>{conferma.dettaglio.map((p) => `${p.orario} ${p.nome}`).join(' · ')}</Text>
          <Text style={s.confermaNota}>Se confermi vengono annullate e il giorno si chiude.</Text>
          <View style={s.confermaBtns}>
            <TouchableOpacity style={s.btnIndietro} onPress={() => setConferma(null)} testID="chiusure-conferma-indietro-btn">
              <Text style={s.btnIndietroText}>INDIETRO</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.btnConferma} onPress={() => salva(true)} disabled={saving} testID="chiusure-conferma-ok-btn">
              <Text style={s.btnConfermaText}>ANNULLA PRENOTAZIONI E CHIUDI</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity style={[s.btnAggiungi, saving && { opacity: 0.6 }]} onPress={() => salva(false)} disabled={saving} testID="chiusure-aggiungi-btn">
          {saving ? <ActivityIndicator color="#000" /> : <Text style={s.btnAggiungiText}>AGGIUNGI CHIUSURA</Text>}
        </TouchableOpacity>
      )}

      <Text style={[s.label, { marginTop: 18 }]}>Chiusure in programma</Text>
      {loading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 12 }} />
      ) : lista.length === 0 ? (
        <Text style={s.vuoto} testID="chiusure-lista-vuota">Nessuna chiusura in programma</Text>
      ) : (
        lista.map((c) => {
          const t = TIPI.find((x) => x.key === c.tipo) || TIPI[0];
          return (
            <View key={c.data} style={[s.riga, { borderLeftColor: t.color }]} testID={`chiusure-item-${c.data}`}>
              <View style={{ flex: 1 }}>
                <Text style={s.rigaData}>{dataLeggibile(c.data)}</Text>
                <Text style={[s.rigaTipo, { color: t.color }]}>{t.label}{c.motivo ? ` · ${c.motivo}` : ''}</Text>
              </View>
              <TouchableOpacity style={s.rimuoviBtn} onPress={() => rimuovi(c)} testID={`chiusure-rimuovi-${c.data}`}>
                <Ionicons name="trash-outline" size={18} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </View>
  );
};

const s = StyleSheet.create({
  box: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginBottom: 20 },
  titoloRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titolo: { fontFamily: FONTS.headline, fontSize: 20, color: COLORS.text, letterSpacing: 1.2 },
  sub: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  label: { fontFamily: FONTS.bodyBold, fontSize: 11, color: COLORS.textSecondary, letterSpacing: 1, textTransform: 'uppercase', marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.background, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingVertical: 11, paddingHorizontal: 12, fontSize: 14,
  },
  tipiRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  tipoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14, backgroundColor: COLORS.background,
  },
  tipoText: { fontFamily: FONTS.bodyBold, fontSize: 12, color: COLORS.textSecondary },
  errore: { color: COLORS.error, fontSize: 12.5, marginTop: 10, fontWeight: '700' },
  btnAggiungi: { backgroundColor: COLORS.warning, borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 14 },
  btnAggiungiText: { fontFamily: FONTS.bodyBlack, color: '#000', fontSize: 13, letterSpacing: 1 },
  confermaBox: { marginTop: 14, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.error, backgroundColor: 'rgba(255,45,85,0.1)', padding: 12 },
  confermaTitolo: { color: COLORS.text, fontSize: 14, fontWeight: '900' },
  confermaNomi: { color: '#E8E2D5', fontSize: 12.5, lineHeight: 18, marginTop: 6 },
  confermaNota: { color: COLORS.textSecondary, fontSize: 12, marginTop: 6 },
  confermaBtns: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  btnIndietro: { borderWidth: 1, borderColor: COLORS.borderStrong, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 14 },
  btnIndietroText: { fontFamily: FONTS.bodyBlack, color: COLORS.text, fontSize: 12, letterSpacing: 0.5 },
  btnConferma: { flex: 1, minWidth: 180, backgroundColor: COLORS.error, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 14, alignItems: 'center' },
  btnConfermaText: { fontFamily: FONTS.bodyBlack, color: '#FFF', fontSize: 12, letterSpacing: 0.5 },
  vuoto: { color: COLORS.textMuted, fontSize: 13, paddingVertical: 8 },
  riga: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.background, borderRadius: 12,
    borderLeftWidth: 4, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8,
  },
  rigaData: { fontFamily: FONTS.bodyBold, color: COLORS.text, fontSize: 14 },
  rigaTipo: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  rimuoviBtn: { padding: 8 },
});
