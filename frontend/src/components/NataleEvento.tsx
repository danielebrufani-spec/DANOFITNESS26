import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView,
  TextInput, Platform, ActivityIndicator,
} from 'react-native';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FONTS } from '../theme';
import { requestPopup, releasePopup } from '../utils/popupQueue';

export const NATALE_FLYER_URL = 'https://customer-assets-7cd3h4nn.emergentagent.net/job_120068e1-741e-430e-86ee-0f10594d3f2d/artifacts/e6e47ef1fedc1c4b_image.png';
export const NATALE_MENU_URL = 'https://customer-assets-7cd3h4nn.emergentagent.net/job_120068e1-741e-430e-86ee-0f10594d3f2d/artifacts/9e59baa74710da7c_menu%20da%2040-2026.pdf';

type Stato = {
  prenotazione: { coperti: number; nomi: string[] } | null;
  non_partecipo: boolean;
  lezione?: { lesson_id: string; prenotata: boolean; booking_id: string | null } | null;
  chiuso: boolean;
  evento_passato: boolean;
};

export const NataleEventoModal: React.FC<{ visible: boolean; onClose: () => void }> = ({ visible, onClose }) => {
  const [stato, setStato] = useState<Stato | null>(null);
  const [formVisibile, setFormVisibile] = useState(false);
  const [coperti, setCoperti] = useState(1);
  const [nomi, setNomi] = useState<string[]>(['']);
  const [saving, setSaving] = useState(false);
  const [errore, setErrore] = useState('');
  const [erroreLezione, setErroreLezione] = useState('');
  const [successo, setSuccesso] = useState(false);
  const { user } = useAuth();

  const carica = useCallback(async () => {
    try {
      const r = await apiService.getNataleMia();
      setStato(r.data);
      if (r.data.prenotazione) {
        setCoperti(r.data.prenotazione.coperti);
        setNomi(r.data.prenotazione.nomi);
      } else {
        setCoperti(1);
        setNomi([`${user?.nome || ''} ${user?.cognome || ''}`.trim()]);
      }
    } catch {}
  }, [user]);

  useEffect(() => { if (visible) { setFormVisibile(false); setSuccesso(false); setErrore(''); carica(); } }, [visible, carica]);

  const cambiaCoperti = (delta: number) => {
    const n = Math.min(10, Math.max(1, coperti + delta));
    setCoperti(n);
    setNomi((prev) => {
      const next = [...prev];
      while (next.length < n) next.push('');
      return next.slice(0, n);
    });
  };

  const prenota = async () => {
    setErrore('');
    if (nomi.some((x) => !x.trim())) { setErrore('Scrivi il nome di ogni partecipante! ✍️'); return; }
    setSaving(true);
    try {
      await apiService.prenotaNatale(coperti, nomi);
      setSuccesso(true);
      setFormVisibile(false);
      await carica();
    } catch (e: any) {
      setErrore(e?.response?.data?.detail || 'Errore, riprova!');
    } finally { setSaving(false); }
  };

  const annulla = async () => {
    setSaving(true);
    try { await apiService.annullaNatale(); setSuccesso(false); await carica(); } catch {} finally { setSaving(false); }
  };

  const apriMenu = () => { if (Platform.OS === 'web') window.open(NATALE_MENU_URL, '_blank'); };

  const prenotaLezione = async () => {
    if (!stato?.lezione) return;
    setErroreLezione('');
    setSaving(true);
    try {
      await apiService.createBooking({ lesson_id: stato.lezione.lesson_id, data_lezione: '2026-12-27' });
      await carica();
    } catch (e: any) {
      setErroreLezione(e?.response?.data?.detail || 'Errore, riprova!');
    } finally { setSaving(false); }
  };

  const annullaLezione = async () => {
    if (!stato?.lezione?.booking_id) return;
    setSaving(true);
    try { await apiService.cancelBooking(stato.lezione.booking_id); await carica(); } catch {} finally { setSaving(false); }
  };

  if (!visible) return null;
  const pren = stato?.prenotazione;
  const chiuso = !!stato?.chiuso;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.card} testID="natale-evento-modal">
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
            <Image source={{ uri: NATALE_FLYER_URL }} style={s.flyerSmall} resizeMode="cover" />

            <View style={s.avvisoBox} testID="natale-avviso-aggiornamento">
              <Text style={s.avvisoTitolo}>🔁 EVENTO AGGIORNATO!</Text>
              <Text style={s.avvisoTesto}>
                Ora puoi scegliere: 🍝 solo pranzo, 🏋️ solo lezione o entrambi!{'\n'}
                Se avevi già prenotato, scusaci: ti chiediamo di <Text style={s.bold}>RIFARE la prenotazione</Text> 🙏{'\n'}
                ⏰ Nuova scadenza: <Text style={s.bold}>SABATO 19 DICEMBRE!</Text>
              </Text>
            </View>

            <Text style={s.titolo}>🎄 NATALE 2027: BATTUTI TUTTI SUL TEMPO! 🎅🚀</Text>
            <Text style={s.testo}>
              Troppi impegni e mille cene a dicembre? Quest'anno Danofitness23 <Text style={s.bold}>salta il 2026</Text> e
              festeggia direttamente il <Text style={s.bold}>Natale 2027</Text> con ben 363 giorni di anticipo! 😎🥂{'\n'}
              <Text style={s.testoSmall}>(E già che ci siamo, ci portiamo avanti pure col brindisi di Capodanno!)</Text>
            </Text>

            <View style={s.programma}>
              <Text style={s.programmaTitolo}>📅 DOMENICA 27 DICEMBRE</Text>
              <Text style={s.programmaRiga}>🕥 10:30 — Ritrovo al Soleluna</Text>
              <Text style={s.programmaRiga}>🏋️‍♂️ 11:00 — Circuito Detox (per fare spazio!)</Text>
              <Text style={s.programmaRiga}>🍝 13:00 — Pranzo di Natale 2027 + Riffa 🎁</Text>
            </View>

            <View style={s.doveBox}>
              <Text style={s.doveTitolo}>🍽️ DOVE SI PRANZA?</Text>
              <Text style={s.doveNome}>Trattoria da Elide</Text>
              <Text style={s.dovePrezzo}>€40 tutto compreso 🍷</Text>
              <TouchableOpacity style={s.menuBtn} onPress={apriMenu} testID="natale-menu-btn">
                <Text style={s.menuBtnText}>📖 SFOGLIA IL MENU</Text>
              </TouchableOpacity>
            </View>

            {!chiuso && (
              <Text style={s.deadline}>⚠️ Prenotazioni (pranzo e lezione) entro e non oltre SABATO 19 DICEMBRE!</Text>
            )}
            {chiuso && (
              <Text style={s.deadline}>🔒 Le prenotazioni sono chiuse! Per info contatta Daniele.</Text>
            )}

            <Text style={s.sceltaTitolo} testID="natale-scelta-titolo">🎯 COSA VUOI PRENOTARE?</Text>
            <Text style={s.sceltaSub}>Scegli solo la lezione, solo il pranzo... o entrambi! 🎄</Text>

            {/* OPZIONE 1: LEZIONE */}
            {stato?.lezione && (
              <View style={s.lezioneBox} testID="natale-lezione-box">
                <View style={s.opzioneBadge}><Text style={s.opzioneBadgeText}>OPZIONE 1</Text></View>
                <Text style={s.lezioneTitolo}>🏋️ LA LEZIONE SPECIALE</Text>
                <Text style={s.lezioneSub}>Circuito Detox · Domenica 27/12 ore 11:00{'\n'}Si prenota come una lezione normale</Text>
                {stato.lezione.prenotata ? (
                  <>
                    <Text style={s.lezioneOk} testID="natale-lezione-ok">✅ LEZIONE PRENOTATA!</Text>
                    {!chiuso && (
                      <TouchableOpacity onPress={annullaLezione} disabled={saving} testID="natale-lezione-annulla-btn">
                        <Text style={s.lezioneAnnulla}>Annulla lezione</Text>
                      </TouchableOpacity>
                    )}
                  </>
                ) : (!chiuso && (
                  <TouchableOpacity style={s.lezioneBtn} onPress={prenotaLezione} disabled={saving} testID="natale-lezione-btn">
                    {saving ? <ActivityIndicator color="#FFF" /> : <Text style={s.lezioneBtnText}>🏋️ PRENOTA LA LEZIONE</Text>}
                  </TouchableOpacity>
                ))}
                {!!erroreLezione && <Text style={s.errore} testID="natale-lezione-errore">{erroreLezione}</Text>}
              </View>
            )}

            {/* OPZIONE 2: PRANZO */}
            <View style={s.pranzoBox} testID="natale-pranzo-box">
              <View style={[s.opzioneBadge, s.opzioneBadgePranzo]}><Text style={s.opzioneBadgeText}>OPZIONE 2</Text></View>
              <Text style={s.pranzoTitolo}>🍝 IL PRANZO AL RISTORANTE</Text>
              <Text style={s.lezioneSub}>Trattoria da Elide · €40 tutto compreso{'\n'}Puoi prenotare anche per amici e parenti esterni!</Text>

              {successo && (
                <View style={s.successBox} testID="natale-success">
                  <Text style={s.successText}>🎉 PRENOTAZIONE CONFERMATA! 🎉{'\n'}Ci vediamo il 27 dicembre... anzi, a Natale 2027! 🎅</Text>
                </View>
              )}

              {pren && !formVisibile && (
                <View style={s.riepilogoBox} testID="natale-riepilogo">
                  <Text style={s.riepilogoTitolo}>✅ PRANZO PRENOTATO</Text>
                  <Text style={s.riepilogoRiga}>Coperti: <Text style={s.bold}>{pren.coperti}</Text></Text>
                  <Text style={s.riepilogoRiga}>Partecipanti: {pren.nomi.join(', ')}</Text>
                  {!chiuso && (
                    <View style={s.riepilogoBtns}>
                      <TouchableOpacity style={s.modificaBtn} onPress={() => { setSuccesso(false); setFormVisibile(true); }} testID="natale-modifica-btn">
                        <Text style={s.modificaBtnText}>✏️ Modifica</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={s.annullaBtn} onPress={annulla} disabled={saving} testID="natale-annulla-btn">
                        <Text style={s.annullaBtnText}>Annulla prenotazione</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}

              {!pren && !formVisibile && !chiuso && (
                <TouchableOpacity style={s.prenotaBtn} onPress={() => setFormVisibile(true)} testID="natale-apri-form-btn">
                  <Text style={s.prenotaBtnText}>🍝 PRENOTA IL PRANZO</Text>
                </TouchableOpacity>
              )}

              {formVisibile && !chiuso && (
                <View style={s.form} testID="natale-form">
                  <Text style={s.formLabel}>Quanti coperti?</Text>
                  <View style={s.stepper}>
                    <TouchableOpacity style={s.stepBtn} onPress={() => cambiaCoperti(-1)} testID="natale-coperti-meno">
                      <Text style={s.stepBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={s.stepValore} testID="natale-coperti-valore">{coperti}</Text>
                    <TouchableOpacity style={s.stepBtn} onPress={() => cambiaCoperti(1)} testID="natale-coperti-piu">
                      <Text style={s.stepBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={s.formLabel}>Nomi dei partecipanti</Text>
                  {nomi.map((n, i) => (
                    <TextInput
                      key={i}
                      style={s.input}
                      placeholder={`Partecipante ${i + 1}`}
                      placeholderTextColor="#777"
                      value={n}
                      onChangeText={(t) => setNomi((prev) => prev.map((x, j) => (j === i ? t : x)))}
                      testID={`natale-nome-${i}`}
                    />
                  ))}
                  {!!errore && <Text style={s.errore} testID="natale-errore">{errore}</Text>}
                  <TouchableOpacity style={s.confermaBtn} onPress={prenota} disabled={saving} testID="natale-conferma-btn">
                    {saving ? <ActivityIndicator color="#FFF" /> : <Text style={s.confermaBtnText}>🎅 CONFERMA PRENOTAZIONE</Text>}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </ScrollView>
          <TouchableOpacity style={s.chiudiBtn} onPress={onClose} testID="natale-chiudi-btn">
            <Text style={s.chiudiBtnText}>CHIUDI</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export const NataleEventoPopup: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [dettaglio, setDettaglio] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const r = await apiService.getNataleMia();
        const d = r.data;
        if (!d.prenotazione && !d.non_partecipo && !d.lezione?.prenotata && !d.chiuso && !d.evento_passato) {
          requestPopup('natale-evento', () => setVisible(true));
        }
      } catch {}
    };
    check();
  }, []);

  const chiudi = () => { setVisible(false); releasePopup('natale-evento'); };

  const nonPartecipo = async () => {
    try { await apiService.nataleNonPartecipo(); } catch {}
    chiudi();
  };

  const apriDettaglio = () => { setVisible(false); releasePopup('natale-evento'); setDettaglio(true); };

  return (
    <>
      {visible && (
        <Modal visible transparent animationType="fade" onRequestClose={chiudi}>
          <View style={s.overlay}>
            <View style={s.flyerCard} testID="natale-popup">
              <Image source={{ uri: NATALE_FLYER_URL }} style={s.flyer} resizeMode="contain" />
              <View style={s.prorogaBadge} testID="natale-popup-proroga">
                <Text style={s.prorogaText}>🔁 EVENTO AGGIORNATO: ora scegli 🍝 pranzo, 🏋️ lezione o entrambi!{'\n'}⏰ PROROGA fino a SABATO 19/12 — se avevi già prenotato, rifai la prenotazione 🙏</Text>
              </View>
              <TouchableOpacity style={s.prenotaBtn} onPress={apriDettaglio} testID="natale-popup-scopri-btn">
                <Text style={s.prenotaBtnText}>🎄 LEGGI TUTTO E PRENOTA! 🎄</Text>
              </TouchableOpacity>
              <View style={s.popupRow}>
                <TouchableOpacity style={s.piuTardiBtn} onPress={chiudi} testID="natale-popup-dopo-btn">
                  <Text style={s.piuTardiText}>Più tardi</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.noBtn} onPress={nonPartecipo} testID="natale-popup-no-btn">
                  <Text style={s.noText}>😢 Non posso venire</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      <NataleEventoModal visible={dettaglio} onClose={() => setDettaglio(false)} />
    </>
  );
};

export const NataleBanner: React.FC = () => {
  const [dettaglio, setDettaglio] = useState(false);
  const [mostra, setMostra] = useState(false);
  const [statoBanner, setStatoBanner] = useState<Stato | null>(null);

  const aggiorna = useCallback(() => {
    apiService.getNataleMia()
      .then((r) => { setStatoBanner(r.data); setMostra(!r.data.evento_passato); })
      .catch(() => {});
  }, []);

  useEffect(() => { aggiorna(); }, [aggiorna]);

  if (!mostra) return null;
  const lezOk = !!statoBanner?.lezione?.prenotata;
  const pranzoOk = !!statoBanner?.prenotazione;
  const sub = pranzoOk && lezOk
    ? `✅ Pranzo (${statoBanner!.prenotazione!.coperti} coperti) + Lezione prenotati! 🎉`
    : pranzoOk
      ? `✅ Pranzo prenotato (${statoBanner!.prenotazione!.coperti} ${statoBanner!.prenotazione!.coperti === 1 ? 'coperto' : 'coperti'}) · Ti unisci anche alla lezione? 🏋️`
      : lezOk
        ? '✅ Lezione prenotata · Ti unisci anche al pranzo? 🍝'
        : statoBanner?.non_partecipo
          ? 'Hai detto che non vieni... 😢 Tocca se ci ripensi!'
          : 'Domenica 27/12 · Pranzo e/o lezione · Prenota entro sabato 19! 🎅';
  return (
    <>
      <TouchableOpacity style={s.banner} onPress={() => setDettaglio(true)} testID="natale-banner">
        <Text style={s.bannerEmoji}>🎄</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.bannerTitolo}>PRANZO DI NATALE 2027!</Text>
          <Text style={s.bannerSub}>{sub}</Text>
        </View>
        <Text style={s.bannerEmoji}>🎁</Text>
      </TouchableOpacity>
      <NataleEventoModal visible={dettaglio} onClose={() => { setDettaglio(false); aggiorna(); }} />
    </>
  );
};

export const NataleLezioneCard: React.FC = () => {
  const [stato, setStato] = useState<Stato | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const carica = useCallback(() => {
    apiService.getNataleMia().then((r) => setStato(r.data)).catch(() => {});
  }, []);
  useEffect(() => { carica(); }, [carica]);

  if (!stato?.lezione || stato.evento_passato) return null;
  const lez = stato.lezione;

  const prenotaL = async () => {
    setErr('');
    setBusy(true);
    try {
      await apiService.createBooking({ lesson_id: lez.lesson_id, data_lezione: '2026-12-27' });
      carica();
    } catch (e: any) {
      setErr(e?.response?.data?.detail || 'Errore, riprova!');
    } finally { setBusy(false); }
  };

  const annullaL = async () => {
    if (!lez.booking_id) return;
    setBusy(true);
    try { await apiService.cancelBooking(lez.booking_id); carica(); } catch {} finally { setBusy(false); }
  };

  return (
    <View style={s.cardLezCal} testID="natale-lezione-card">
      <View style={{ flex: 1 }}>
        <Text style={s.cardLezCalTitolo}>🎄 LEZIONE SPECIALE DI NATALE</Text>
        <Text style={s.cardLezCalSub}>Circuito Detox · Domenica 27/12 ore 11:00 · aperta a tutti!</Text>
        {!!err && <Text style={s.cardLezCalErr} testID="natale-lezione-card-errore">{err}</Text>}
        {lez.prenotata && <Text style={s.cardLezCalOk} testID="natale-lezione-card-ok">✅ Sei prenotato!</Text>}
      </View>
      {lez.prenotata ? (
        <TouchableOpacity style={s.cardLezCalAnnulla} onPress={annullaL} disabled={busy} testID="natale-lezione-card-annulla">
          <Text style={s.cardLezCalAnnullaText}>Annulla</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={s.cardLezCalBtn} onPress={prenotaL} disabled={busy} testID="natale-lezione-card-btn">
          {busy ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={s.cardLezCalBtnText}>PRENOTA</Text>}
        </TouchableOpacity>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center', padding: 14 },
  flyerCard: {
    width: '100%', maxWidth: 420, backgroundColor: '#0E1512', borderRadius: 22, borderWidth: 2,
    borderColor: '#C62828', padding: 12, alignItems: 'center', maxHeight: '95%',
  },
  flyer: { width: '100%', aspectRatio: 3 / 4, borderRadius: 14, maxHeight: 520 },
  popupRow: { flexDirection: 'row', gap: 10, marginTop: 10, width: '100%' },
  piuTardiBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  piuTardiText: { color: '#D7D7DC', fontSize: 13, fontWeight: '800' },
  noBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 999, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  noText: { color: '#9B9BA3', fontSize: 13, fontWeight: '700' },
  card: {
    width: '100%', maxWidth: 440, maxHeight: '95%', backgroundColor: '#0E1512', borderRadius: 22,
    borderWidth: 2, borderColor: '#2E7D32', padding: 16,
  },
  flyerSmall: { width: '100%', height: 160, borderRadius: 14, marginBottom: 12 },
  titolo: { fontFamily: FONTS.headline, fontSize: 21, color: '#FFD700', textAlign: 'center', letterSpacing: 0.5, marginBottom: 10 },
  testo: { color: '#E8E2D5', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  testoSmall: { color: '#9B9BA3', fontSize: 12.5, fontStyle: 'italic' },
  bold: { fontWeight: '900', color: '#FFF' },
  programma: { backgroundColor: 'rgba(198,40,40,0.14)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(198,40,40,0.5)', padding: 14, marginTop: 14 },
  programmaTitolo: { color: '#FFD700', fontSize: 15, fontWeight: '900', marginBottom: 8, textAlign: 'center', letterSpacing: 1 },
  programmaRiga: { color: '#FFF', fontSize: 13.5, fontWeight: '700', marginTop: 4 },
  doveBox: { backgroundColor: 'rgba(46,125,50,0.16)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(76,175,80,0.55)', padding: 14, marginTop: 12, alignItems: 'center' },
  doveTitolo: { color: '#A5D6A7', fontSize: 12, fontWeight: '900', letterSpacing: 1.2 },
  doveNome: { color: '#FFF', fontSize: 19, fontWeight: '900', marginTop: 4 },
  dovePrezzo: { color: '#FFD700', fontSize: 15, fontWeight: '900', marginTop: 2 },
  menuBtn: { backgroundColor: '#2E7D32', borderRadius: 999, paddingVertical: 11, paddingHorizontal: 22, marginTop: 10 },
  menuBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  deadline: { color: '#FFB300', fontSize: 13, fontWeight: '900', textAlign: 'center', marginTop: 12 },
  successBox: { backgroundColor: 'rgba(255,215,0,0.12)', borderRadius: 14, borderWidth: 1.5, borderColor: '#FFD700', padding: 14, marginTop: 12, width: '100%' },
  successText: { color: '#FFD700', fontSize: 14.5, fontWeight: '900', textAlign: 'center', lineHeight: 21 },
  riepilogoBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, marginTop: 12, width: '100%' },
  riepilogoTitolo: { color: '#A5D6A7', fontSize: 12.5, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  riepilogoRiga: { color: '#E8E2D5', fontSize: 14, marginTop: 2 },
  riepilogoBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  modificaBtn: { flex: 1, backgroundColor: '#2E7D32', borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  modificaBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900' },
  annullaBtn: { flex: 1, backgroundColor: 'rgba(198,40,40,0.2)', borderWidth: 1, borderColor: '#C62828', borderRadius: 999, paddingVertical: 11, alignItems: 'center' },
  annullaBtnText: { color: '#EF9A9A', fontSize: 12.5, fontWeight: '800' },
  prenotaBtn: { backgroundColor: '#C62828', borderRadius: 999, paddingVertical: 15, alignItems: 'center', marginTop: 14, width: '100%' },
  prenotaBtnText: { color: '#FFF', fontSize: 15, fontWeight: '900', letterSpacing: 0.8 },
  form: { marginTop: 14, width: '100%' },
  formLabel: { color: '#FFF', fontSize: 14, fontWeight: '900', marginBottom: 8, marginTop: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  stepBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#2E7D32', alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: '#FFF', fontSize: 24, fontWeight: '900' },
  stepValore: { color: '#FFD700', fontSize: 28, fontWeight: '900', minWidth: 44, textAlign: 'center' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
    color: '#FFF', paddingVertical: 11, paddingHorizontal: 14, fontSize: 14, marginTop: 8,
  },
  errore: { color: '#EF5350', fontSize: 13, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  confermaBtn: { backgroundColor: '#C62828', borderRadius: 999, paddingVertical: 14, alignItems: 'center', marginTop: 14 },
  confermaBtnText: { color: '#FFF', fontSize: 14.5, fontWeight: '900', letterSpacing: 0.5 },
  chiudiBtn: { marginTop: 10, alignItems: 'center', paddingVertical: 10 },
  chiudiBtnText: { color: '#9B9BA3', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  avvisoBox: { backgroundColor: 'rgba(255,179,0,0.14)', borderRadius: 14, borderWidth: 1.5, borderColor: '#FFB300', padding: 12, marginBottom: 12 },
  avvisoTitolo: { color: '#FFB300', fontSize: 14, fontWeight: '900', letterSpacing: 0.8, textAlign: 'center' },
  avvisoTesto: { color: '#E8E2D5', fontSize: 12.5, lineHeight: 19, textAlign: 'center', marginTop: 6 },
  sceltaTitolo: { color: '#FFD700', fontSize: 17, fontWeight: '900', letterSpacing: 0.8, textAlign: 'center', marginTop: 16 },
  sceltaSub: { color: '#E8E2D5', fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 4 },
  opzioneBadge: { backgroundColor: '#1565C0', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 12, marginBottom: 6 },
  opzioneBadgePranzo: { backgroundColor: '#2E7D32' },
  opzioneBadgeText: { color: '#FFF', fontSize: 10.5, fontWeight: '900', letterSpacing: 1.2 },
  pranzoBox: { backgroundColor: 'rgba(46,125,50,0.12)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(76,175,80,0.5)', padding: 14, marginTop: 12, alignItems: 'center' },
  pranzoTitolo: { color: '#A5D6A7', fontSize: 14, fontWeight: '900', letterSpacing: 0.8, textAlign: 'center' },
  lezioneBox: { backgroundColor: 'rgba(21,101,192,0.16)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(66,165,245,0.55)', padding: 14, marginTop: 12, alignItems: 'center' },
  lezioneTitolo: { color: '#90CAF9', fontSize: 14, fontWeight: '900', letterSpacing: 0.8, textAlign: 'center' },
  lezioneSub: { color: '#E8E2D5', fontSize: 12, marginTop: 4, textAlign: 'center' },
  lezioneBtn: { backgroundColor: '#1565C0', borderRadius: 999, paddingVertical: 12, paddingHorizontal: 24, marginTop: 10, minWidth: 220, alignItems: 'center' },
  lezioneBtnText: { color: '#FFF', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  lezioneOk: { color: '#81C784', fontSize: 14.5, fontWeight: '900', marginTop: 10 },
  lezioneAnnulla: { color: '#EF9A9A', fontSize: 12, fontWeight: '800', marginTop: 8, textDecorationLine: 'underline' },
  prorogaBadge: { backgroundColor: 'rgba(255,179,0,0.15)', borderWidth: 1.5, borderColor: '#FFB300', borderRadius: 12, padding: 10, marginTop: 10, width: '100%' },
  prorogaText: { color: '#FFD54F', fontSize: 12, fontWeight: '800', textAlign: 'center', lineHeight: 18 },
  formNota: { color: '#A5D6A7', fontSize: 12.5, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  cardLezCal: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(21,101,192,0.18)', borderWidth: 1.5, borderColor: '#42A5F5',
    borderRadius: 14, padding: 12, marginHorizontal: 16, marginBottom: 10,
  },
  cardLezCalTitolo: { color: '#FFD700', fontSize: 13.5, fontWeight: '900', letterSpacing: 0.5 },
  cardLezCalSub: { color: '#E8E2D5', fontSize: 11.5, marginTop: 2 },
  cardLezCalOk: { color: '#81C784', fontSize: 12, fontWeight: '900', marginTop: 4 },
  cardLezCalErr: { color: '#EF9A9A', fontSize: 11, fontWeight: '700', marginTop: 4 },
  cardLezCalBtn: { backgroundColor: '#1565C0', borderRadius: 999, paddingVertical: 10, paddingHorizontal: 18 },
  cardLezCalBtnText: { color: '#FFF', fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  cardLezCalAnnulla: { backgroundColor: 'rgba(198,40,40,0.2)', borderWidth: 1, borderColor: '#C62828', borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14 },
  cardLezCalAnnullaText: { color: '#EF9A9A', fontSize: 11.5, fontWeight: '800' },
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(198,40,40,0.16)',
    borderWidth: 1.5, borderColor: '#C62828', borderRadius: 16, padding: 14, marginBottom: 14,
  },
  bannerEmoji: { fontSize: 26 },
  bannerTitolo: { color: '#FFD700', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
  bannerSub: { color: '#E8E2D5', fontSize: 12, marginTop: 2 },
});
