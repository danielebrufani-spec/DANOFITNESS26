import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS } from '../theme';
import { apiService, PropositiStato, PropositoLivello, PropositoOpzione } from '../services/api';
import { requestPopup, releasePopup } from '../utils/popupQueue';
import { ConfettiBurst } from './ConfettiBurst';

const CIANO = '#00E5FF';
const VERDE = '#39FF14';
const KEY_INTRO = 'propositi2027_intro';
const KEY_FESTE = 'propositi2027_festeggiati';

const giornoMese = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const leggiFeste = (): number[] => {
  try { return JSON.parse(window.localStorage.getItem(KEY_FESTE) || '[]'); } catch { return []; }
};

const Pallini: React.FC<{ livelli: PropositoLivello[] }> = ({ livelli }) => (
  <View style={s.pallini}>
    {livelli.map((l) => (
      <View
        key={l.livello}
        style={[s.pallino, l.stato === 'completato' && s.pallinoFatto, (l.stato === 'attivo' || l.stato === 'da_scegliere') && s.pallinoAttivo]}
      >
        {l.stato === 'completato'
          ? <Ionicons name="checkmark" size={13} color="#0A0A0C" />
          : <Text style={s.pallinoNum}>{l.livello}</Text>}
      </View>
    ))}
  </View>
);

const Barra: React.FC<{ valore: number; target: number; testID?: string }> = ({ valore, target, testID }) => (
  <View style={s.barraRow}>
    <View style={s.barra}>
      <View style={[s.barraFill, { width: `${Math.min(100, Math.round((valore / target) * 100))}%` }]} />
    </View>
    <Text style={s.barraNum} testID={testID}>{valore} / {target}</Text>
  </View>
);

const Regole: React.FC<{ stato: PropositiStato }> = ({ stato }) => {
  const righe = [
    'Scegli un obiettivo dalla lista del tuo livello. La scelta è definitiva: una volta confermato non si può cambiare.',
    'Contano solo le lezioni fatte dopo la scelta: quelle precedenti non valgono.',
    'Quando lo raggiungi ricevi la spunta verde e i biglietti lotteria del livello.',
    'Si sblocca il livello successivo, più difficile, con una nuova lista tra cui scegliere.',
    `I livelli sono ${stato.livelli.length} e i premi crescono: ${stato.livelli.map((l) => l.premio).join(', ')} biglietti (${stato.premio_totale} in tutto). Hai tempo fino al ${giornoMese(stato.fine)}/${stato.anno}.`,
  ];
  return (
    <View style={s.regole} testID="propositi-regole">
      {righe.map((r, i) => (
        <View key={i} style={s.regolaRow}>
          <Text style={s.regolaNum}>{i + 1}</Text>
          <Text style={s.regolaText}>{r}</Text>
        </View>
      ))}
    </View>
  );
};

type RigaProps = {
  l: PropositoLivello;
  aperto: boolean;
  scelta: PropositoOpzione | null;
  saving: boolean;
  onSeleziona: (o: PropositoOpzione | null) => void;
  onConferma: () => void;
};

const LivelloRiga: React.FC<RigaProps> = ({ l, aperto, scelta, saving, onSeleziona, onConferma }) => {
  const fatto = l.stato === 'completato';
  const bloccato = l.stato === 'bloccato';
  return (
    <View style={[s.liv, fatto && s.livFatto, bloccato && s.livBloccato]} testID={`propositi-livello-${l.livello}`}>
      <View style={s.livTesta}>
        <View style={[s.livCerchio, fatto && s.livCerchioFatto]}>
          {fatto
            ? <Ionicons name="checkmark" size={18} color="#0A0A0C" testID={`propositi-spunta-${l.livello}`} />
            : bloccato ? <Ionicons name="lock-closed" size={14} color="#68687A" /> : <Text style={s.livNum}>{l.livello}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.livNome}>LIVELLO {l.livello} · {l.nome.toUpperCase()}</Text>
          {l.obiettivo ? <Text style={s.livOb}>{l.obiettivo.titolo}</Text> : null}
        </View>
        <View style={[s.premio, fatto && s.premioFatto]}>
          <Ionicons name="ticket" size={12} color={fatto ? '#0A0A0C' : '#FFD700'} />
          <Text style={[s.premioText, fatto && { color: '#0A0A0C' }]}>+{l.premio}</Text>
        </View>
      </View>

      {l.obiettivo && l.progresso ? (
        <View style={s.livCorpo}>
          <Text style={s.livDesc}>{l.obiettivo.descrizione}</Text>
          {fatto
            ? <Text style={s.livRaggiunto}>Raggiunto il {giornoMese(l.raggiunto_il || '')} · +{l.premio} biglietti accreditati</Text>
            : <Barra valore={l.progresso.valore} target={l.progresso.target} testID={`propositi-progresso-${l.livello}`} />}
        </View>
      ) : null}

      {bloccato ? <Text style={s.livBloccatoText}>Si sblocca completando il livello {l.livello - 1}</Text> : null}

      {l.stato === 'da_scegliere' ? (
        <View style={s.livCorpo}>
          <Text style={s.scegliTitolo}>{aperto ? 'Scegli il tuo obiettivo:' : 'La sfida è conclusa'}</Text>
          {aperto && l.opzioni.map((o) => {
            const sel = scelta?.id === o.id;
            return (
              <View key={o.id}>
                <TouchableOpacity
                  style={[s.opzione, sel && s.opzioneSel]}
                  onPress={() => onSeleziona(sel ? null : o)}
                  activeOpacity={0.85}
                  testID={`propositi-opzione-${o.id}`}
                >
                  <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={18} color={sel ? CIANO : '#68687A'} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.opzioneTitolo}>{o.titolo}</Text>
                    <Text style={s.opzioneDesc}>{o.descrizione}</Text>
                  </View>
                </TouchableOpacity>
                {sel ? (
                  <View style={s.conferma} testID="propositi-conferma-box">
                    <Text style={s.confermaText}>
                      Confermi «{o.titolo}»? La scelta è definitiva: non potrai più cambiarla.
                    </Text>
                    <View style={s.confermaBtns}>
                      <TouchableOpacity style={s.btnIndietro} onPress={() => onSeleziona(null)} testID="propositi-conferma-indietro-btn">
                        <Text style={s.btnIndietroText}>INDIETRO</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={s.btnConferma} onPress={onConferma} disabled={saving} testID="propositi-conferma-ok-btn">
                        {saving ? <ActivityIndicator color="#0A0A0C" /> : <Text style={s.btnConfermaText}>CONFERMO, È IL MIO OBIETTIVO</Text>}
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
};

export const PropositiCard: React.FC = () => {
  const [stato, setStato] = useState<PropositiStato | null>(null);
  const [aperta, setAperta] = useState(false);
  const [regoleAperte, setRegoleAperte] = useState(false);
  const [festa, setFesta] = useState<PropositoLivello | null>(null);
  const [coriandoli, setCoriandoli] = useState(0);
  const [scelta, setScelta] = useState<PropositoOpzione | null>(null);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');
  const popupId = useRef<string | null>(null);

  const apriDaCoda = (id: string, mostra: () => void) => {
    popupId.current = id;
    requestPopup(id, mostra);
  };

  const applica = (d: PropositiStato, modaleAperta: boolean) => {
    setStato(d);
    if (Platform.OS !== 'web') return;
    const viste = leggiFeste();
    const fatti = d.livelli.filter((l) => l.stato === 'completato');
    const nuovo = [...fatti].reverse().find((l) => !viste.includes(l.livello));
    if (nuovo) {
      try { window.localStorage.setItem(KEY_FESTE, JSON.stringify(fatti.map((l) => l.livello))); } catch {}
      const festeggia = () => { setFesta(nuovo); setCoriandoli(Date.now()); setAperta(true); };
      if (modaleAperta) festeggia(); else apriDaCoda('propositi-traguardo', festeggia);
    } else if (!modaleAperta && d.aperto && d.livelli[0]?.stato === 'da_scegliere' && window.localStorage.getItem(KEY_INTRO) !== '1') {
      apriDaCoda('propositi-intro', () => { setRegoleAperte(true); setAperta(true); });
    }
  };

  useEffect(() => {
    apiService.getPropositi().then((r) => applica(r.data, false)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chiudi = () => {
    if (Platform.OS === 'web') {
      try { window.localStorage.setItem(KEY_INTRO, '1'); } catch {}
    }
    setAperta(false);
    setFesta(null);
    setScelta(null);
    setErrore('');
    if (popupId.current) {
      releasePopup(popupId.current);
      popupId.current = null;
    }
  };

  const conferma = async () => {
    if (!scelta) return;
    setSaving(true);
    setErrore('');
    try {
      const r = await apiService.scegliProposito(scelta.id);
      setScelta(null);
      applica(r.data, true);
    } catch (e: any) {
      setErrore(e?.response?.data?.detail || 'Non sono riuscito a salvare la scelta, riprova');
    } finally {
      setSaving(false);
    }
  };

  if (!stato) return null;
  const attivo = stato.livelli.find((l) => l.stato === 'attivo');
  const daScegliere = stato.livelli.find((l) => l.stato === 'da_scegliere');
  if (!stato.aperto && stato.livelli[0].stato === 'da_scegliere') return null;

  return (
    <>
      <ConfettiBurst trigger={coriandoli} />
      <TouchableOpacity style={s.card} onPress={() => setAperta(true)} activeOpacity={0.85} testID="propositi-card">
        <View style={s.cardTop}>
          <Ionicons name="flag" size={18} color={CIANO} />
          <Text style={s.cardTitolo}>BUONI PROPOSITI {stato.anno}</Text>
          <Pallini livelli={stato.livelli} />
        </View>
        {attivo && attivo.obiettivo && attivo.progresso ? (
          <View testID="propositi-card-attivo">
            <Text style={s.cardLiv}>LIVELLO {attivo.livello} · {attivo.obiettivo.titolo.toUpperCase()}</Text>
            <Text style={s.cardDesc}>{attivo.obiettivo.descrizione} · in palio {attivo.premio} biglietti</Text>
            <Barra valore={attivo.progresso.valore} target={attivo.progresso.target} testID="propositi-card-progresso" />
          </View>
        ) : daScegliere && stato.aperto ? (
          <View testID="propositi-card-scegli">
            <Text style={s.cardLiv}>LIVELLO {daScegliere.livello} · {daScegliere.nome.toUpperCase()}</Text>
            <Text style={s.cardDesc}>
              {daScegliere.livello === 1
                ? `5 livelli, un obiettivo alla volta, ${stato.premio_totale} biglietti lotteria in palio.`
                : `Livello sbloccato! Scegli il prossimo obiettivo: in palio ${daScegliere.premio} biglietti.`}
            </Text>
            <View style={s.cta}><Text style={s.ctaText}>SCEGLI IL TUO OBIETTIVO</Text></View>
          </View>
        ) : (
          <Text style={s.cardDesc} testID="propositi-card-fine">
            {stato.completati === stato.livelli.length
              ? `Tutti e ${stato.livelli.length} i livelli completati: ${stato.biglietti_vinti} biglietti vinti. Sei una leggenda!`
              : `Sfida conclusa: ${stato.completati} livelli completati, ${stato.biglietti_vinti} biglietti vinti.`}
          </Text>
        )}
      </TouchableOpacity>

      {aperta && (
        <Modal visible transparent animationType="slide" onRequestClose={chiudi}>
          <View style={s.overlay}>
            <View style={s.modal} testID="propositi-modal">
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
                <Text style={s.mTitolo}>BUONI PROPOSITI {stato.anno}</Text>
                <Text style={s.mSub}>{stato.livelli.length} livelli · un obiettivo alla volta · {stato.premio_totale} biglietti in palio</Text>

                {festa ? (
                  <View style={s.festa} testID="propositi-festa">
                    <Ionicons name="trophy" size={22} color="#0A0A0C" />
                    <View style={{ flex: 1 }}>
                      <Text style={s.festaTitolo}>LIVELLO {festa.livello} COMPLETATO!</Text>
                      <Text style={s.festaSub}>«{festa.obiettivo?.titolo}» raggiunto: +{festa.premio} biglietti lotteria</Text>
                    </View>
                  </View>
                ) : null}

                <TouchableOpacity style={s.regoleToggle} onPress={() => setRegoleAperte(!regoleAperte)} testID="propositi-regole-toggle">
                  <Ionicons name="help-circle" size={18} color={CIANO} />
                  <Text style={s.regoleToggleText}>COME FUNZIONA</Text>
                  <Ionicons name={regoleAperte ? 'chevron-up' : 'chevron-down'} size={16} color={CIANO} />
                </TouchableOpacity>
                {regoleAperte ? <Regole stato={stato} /> : null}

                {errore ? <Text style={s.errore} testID="propositi-errore">{errore}</Text> : null}

                {stato.livelli.map((l) => (
                  <LivelloRiga
                    key={l.livello}
                    l={l}
                    aperto={stato.aperto}
                    scelta={scelta}
                    saving={saving}
                    onSeleziona={setScelta}
                    onConferma={conferma}
                  />
                ))}
              </ScrollView>
              <TouchableOpacity style={s.chiudiBtn} onPress={chiudi} testID="propositi-chiudi-btn">
                <Text style={s.chiudiBtnText}>CHIUDI</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};

const s = StyleSheet.create({
  card: {
    backgroundColor: '#131316', borderWidth: 1.5, borderColor: 'rgba(0,229,255,0.55)', borderRadius: 16,
    padding: 14, marginBottom: 14,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  cardTitolo: { flex: 1, fontFamily: FONTS.headline, color: CIANO, fontSize: 20, letterSpacing: 1.2 },
  cardLiv: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.6 },
  cardDesc: { color: '#C9C9D4', fontSize: 12.5, lineHeight: 18, marginTop: 3 },
  cta: { backgroundColor: CIANO, borderRadius: 999, paddingVertical: 10, alignItems: 'center', marginTop: 10 },
  ctaText: { color: '#0A0A0C', fontSize: 12.5, fontWeight: '900', letterSpacing: 1 },
  pallini: { flexDirection: 'row', gap: 5 },
  pallino: {
    width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#3A3A4D', backgroundColor: '#1A1A24',
  },
  pallinoFatto: { backgroundColor: VERDE, borderColor: VERDE },
  pallinoAttivo: { borderColor: CIANO },
  pallinoNum: { color: '#A0A0B2', fontSize: 10.5, fontWeight: '900' },
  barraRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  barra: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#262633', overflow: 'hidden' },
  barraFill: { height: 10, borderRadius: 5, backgroundColor: CIANO },
  barraNum: { color: '#FFF', fontSize: 12.5, fontWeight: '900', minWidth: 52, textAlign: 'right' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 14 },
  modal: {
    width: '100%', maxWidth: 460, maxHeight: '94%', backgroundColor: '#131316', borderRadius: 22,
    borderWidth: 2, borderColor: CIANO, padding: 16,
  },
  mTitolo: { fontFamily: FONTS.headline, fontSize: 28, color: CIANO, textAlign: 'center', letterSpacing: 1.5 },
  mSub: { color: '#C9C9D4', fontSize: 12.5, textAlign: 'center', marginTop: 2, marginBottom: 12 },
  festa: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: VERDE, borderRadius: 14,
    paddingVertical: 10, paddingHorizontal: 12, marginBottom: 12,
  },
  festaTitolo: { color: '#0A0A0C', fontSize: 14, fontWeight: '900', letterSpacing: 0.8 },
  festaSub: { color: '#0A0A0C', fontSize: 12.5, fontWeight: '700', marginTop: 1 },
  regoleToggle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9,
    borderRadius: 12, borderWidth: 1, borderColor: 'rgba(0,229,255,0.4)', backgroundColor: 'rgba(0,229,255,0.08)',
  },
  regoleToggleText: { color: CIANO, fontSize: 12.5, fontWeight: '900', letterSpacing: 1 },
  regole: { backgroundColor: '#1A1A24', borderRadius: 12, padding: 12, marginTop: 8 },
  regolaRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  regolaNum: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: CIANO, color: '#0A0A0C', fontSize: 11.5,
    fontWeight: '900', textAlign: 'center', lineHeight: 20, overflow: 'hidden',
  },
  regolaText: { flex: 1, color: '#E8E2D5', fontSize: 13, lineHeight: 19 },
  errore: { color: '#FF2D55', fontSize: 12.5, fontWeight: '700', marginTop: 10, textAlign: 'center' },

  liv: { backgroundColor: '#1A1A24', borderRadius: 14, borderWidth: 1, borderColor: '#262633', padding: 12, marginTop: 10 },
  livFatto: { borderColor: 'rgba(57,255,20,0.55)', backgroundColor: 'rgba(57,255,20,0.06)' },
  livBloccato: { opacity: 0.6 },
  livTesta: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  livCerchio: {
    width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: CIANO, backgroundColor: '#131316',
  },
  livCerchioFatto: { backgroundColor: VERDE, borderColor: VERDE },
  livNum: { fontFamily: FONTS.headline, color: CIANO, fontSize: 18 },
  livNome: { color: '#A0A0B2', fontSize: 10.5, fontWeight: '900', letterSpacing: 1.2 },
  livOb: { color: '#FFF', fontSize: 15, fontWeight: '900', marginTop: 1 },
  premio: {
    flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 999, borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.6)', paddingVertical: 4, paddingHorizontal: 8,
  },
  premioFatto: { backgroundColor: VERDE, borderColor: VERDE },
  premioText: { color: '#FFD700', fontSize: 12, fontWeight: '900' },
  livCorpo: { marginTop: 8 },
  livDesc: { color: '#C9C9D4', fontSize: 12.5, lineHeight: 18 },
  livRaggiunto: { color: VERDE, fontSize: 12, fontWeight: '800', marginTop: 4 },
  livBloccatoText: { color: '#68687A', fontSize: 12, marginTop: 6 },
  scegliTitolo: { color: '#FFF', fontSize: 13, fontWeight: '900', marginBottom: 6 },
  opzione: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#131316', borderRadius: 12,
    borderWidth: 1.5, borderColor: '#262633', paddingVertical: 10, paddingHorizontal: 12, marginBottom: 6,
  },
  opzioneSel: { borderColor: CIANO, backgroundColor: 'rgba(0,229,255,0.08)' },
  opzioneTitolo: { color: '#FFF', fontSize: 13.5, fontWeight: '900' },
  opzioneDesc: { color: '#A0A0B2', fontSize: 12, marginTop: 1 },
  conferma: {
    borderRadius: 12, borderWidth: 1.5, borderColor: '#FFB300', backgroundColor: 'rgba(255,179,0,0.1)',
    padding: 10, marginBottom: 8,
  },
  confermaText: { color: '#FFE0A3', fontSize: 12.5, lineHeight: 18, fontWeight: '700' },
  confermaBtns: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  btnIndietro: { borderWidth: 1, borderColor: '#3A3A4D', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12 },
  btnIndietroText: { color: '#FFF', fontSize: 11.5, fontWeight: '900', letterSpacing: 0.5 },
  btnConferma: { flex: 1, minWidth: 170, backgroundColor: CIANO, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center' },
  btnConfermaText: { color: '#0A0A0C', fontSize: 11.5, fontWeight: '900', letterSpacing: 0.5 },
  chiudiBtn: { marginTop: 8, alignItems: 'center', paddingVertical: 10 },
  chiudiBtnText: { color: '#9B9BA3', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
});
