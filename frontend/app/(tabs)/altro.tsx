import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS } from '../../src/utils/constants';
import { FONTS } from '../../src/theme';
import { SummerSilhouettes } from '../../src/components/SummerSilhouettes';
import { PushNotificationButton } from '../../src/components/PushNotificationButton';

type Section = {
  key: string;
  label: string;
  sub: string;
  icon: any;
  color: string;
  route: string;
  show: (auth: { isAdmin: boolean; isIstruttore: boolean; isArchived: boolean }) => boolean;
};

const SECTIONS: Section[] = [
  {
    key: 'propositi',
    label: 'PROPOSITI 2027',
    sub: 'Obiettivi scelti dai clienti',
    icon: 'flag-outline',
    color: '#00E5FF',
    route: '/propositi',
    show: ({ isAdmin }) => isAdmin,
  },
  {
    key: 'natale',
    label: 'PRANZO NATALE',
    sub: 'Prenotazioni 27 dicembre',
    icon: 'gift-outline',
    color: '#E53935',
    route: '/natale',
    show: ({ isAdmin }) => isAdmin,
  },
  {
    key: 'certificati',
    label: 'CERTIFICATI',
    sub: 'Archivio medico clienti',
    icon: 'medkit-outline',
    color: '#00C8FF',
    route: '/certificati',
    show: ({ isAdmin }) => isAdmin,
  },
  {
    key: 'alimentazione',
    label: 'DIETA AI',
    sub: 'Piano nutrizione',
    icon: 'restaurant-outline',
    color: '#00E676',
    route: '/alimentazione',
    show: ({ isArchived }) => !isArchived,
  },
  {
    key: 'classifica',
    label: 'CLASSIFICA',
    sub: 'Settimanale',
    icon: 'trophy-outline',
    color: '#FFD700',
    route: '/classifica',
    show: ({ isArchived }) => !isArchived,
  },
  {
    key: 'curiosita',
    label: 'CURIOSITÀ',
    sub: 'Bacheca e Consigli Musicali del Maestro',
    icon: 'bulb-outline',
    color: '#FFB300',
    route: '/curiosita',
    show: ({ isIstruttore, isArchived }) => !isIstruttore && !isArchived,
  },
  {
    key: 'eventi',
    label: 'EVENTI',
    sub: 'Piscina Camping',
    icon: 'calendar-outline',
    color: '#FF6B00',
    route: '/eventi',
    show: ({ isArchived }) => !isArchived,
  },
  {
    key: 'profilo',
    label: 'PROFILO',
    sub: 'Account & impostazioni',
    icon: 'person-outline',
    color: '#A78BFA',
    route: '/profilo',
    show: () => true,
  },
];

function GridCard({ section, onPress, delay }: { section: Section; onPress: () => void; delay: number }) {
  const fade = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(20)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(translate, { toValue: 0, duration: 360, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [fade, translate, delay]);

  const onPressIn = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, friction: 6 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 6 }).start();

  return (
    <Animated.View
      style={{
        flexBasis: '48%',
        opacity: fade,
        transform: [{ translateY: translate }, { scale }],
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        testID={`altro-card-${section.key}`}
        style={[styles.card, { borderColor: section.color + '60' }]}
      >
        <View style={[styles.cardGlow, { backgroundColor: section.color }]} />
        <View style={[styles.iconWrap, { backgroundColor: section.color + '22', borderColor: section.color }]}>
          <Ionicons
            name={section.icon}
            size={28}
            color={section.color}
            style={{ width: 28, height: 28, lineHeight: 28, textAlign: 'center' }}
          />
        </View>
        <Text style={styles.cardLabel} numberOfLines={2}>{section.label}</Text>
        <Text style={styles.cardSub} numberOfLines={2}>{section.sub}</Text>
        <View style={styles.arrow}>
          <Ionicons name="arrow-forward" size={14} color={section.color} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function AltroScreen() {
  const router = useRouter();
  const { isAdmin, isIstruttore, user } = useAuth();
  const isArchived = user?.archived === true;

  const visible = SECTIONS.filter((s) => s.show({ isAdmin, isIstruttore, isArchived }));

  return (
    <SafeAreaView style={styles.container}>
      <SummerSilhouettes variant="altro" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.kicker}>EXTRA</Text>
          <Text style={styles.title}>ALTRO</Text>
          <View style={styles.accentBar} />
          <Text style={styles.subtitle}>Tutto quello che ti serve, in un colpo d'occhio.</Text>
        </View>

        <View style={styles.grid}>
          {visible.map((s, idx) => (
            <GridCard
              key={s.key}
              section={s}
              delay={idx * 60}
              onPress={() => router.push(s.route as any)}
            />
          ))}
        </View>

        {/* Push Notifications activation (visibile a tutti gli utenti loggati) */}
        {!isArchived && (
          <View style={{ paddingHorizontal: 4, marginTop: 12 }}>
            <PushNotificationButton />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 18, paddingBottom: 120 },
  header: { marginBottom: 24 },
  kicker: { fontFamily: FONTS.bodyBlack, fontSize: 14, color: COLORS.primary, letterSpacing: 3, marginBottom: 4 },
  title: { fontFamily: FONTS.headline, fontSize: 48, color: COLORS.text, letterSpacing: 2, lineHeight: 50 },
  accentBar: { width: 60, height: 4, backgroundColor: COLORS.primary, marginTop: 8, marginBottom: 12 },
  subtitle: { fontFamily: FONTS.body, fontSize: 16, color: COLORS.textSecondary, lineHeight: 20 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  card: {
    backgroundColor: COLORS.surface || '#141416',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    height: 170,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 12,
  },
  cardGlow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.12,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 12,
  },
  cardLabel: {
    fontFamily: FONTS.headline,
    fontSize: 18,
    color: COLORS.text,
    letterSpacing: 1.4,
    marginBottom: 4,
    height: 44,
    lineHeight: 22,
  },
  cardSub: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.textSecondary,
    letterSpacing: 0.4,
    height: 28,
    lineHeight: 14,
  },
  arrow: {
    position: 'absolute',
    bottom: 14,
    right: 14,
  },
});
