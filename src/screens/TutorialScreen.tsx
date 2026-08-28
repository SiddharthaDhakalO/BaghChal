import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Theme } from '../theme';

interface TutorialScreenProps {
  onBack: () => void;
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const Bullet = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.bulletRow}>
    <Text style={styles.bulletDot}>•</Text>
    <Text style={styles.body}>{children}</Text>
  </View>
);

const TutorialScreen: React.FC<TutorialScreenProps> = ({ onBack }) => (
  <View style={styles.container}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.headerAction}>‹ Menu</Text>
        </TouchableOpacity>
        <Text style={styles.title}>How to Play</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Section title="The Game">
          <Text style={styles.body}>
            Bagh-Chal (बाघ चाल, “Tiger Move”) is a traditional Nepali strategy
            game. Four tigers 🐯 face twenty goats 🐐 on a 5×5 board of
            intersections joined by lines. Pieces sit on the intersections and
            move along the drawn lines.
          </Text>
        </Section>

        <Section title="Goal">
          <Bullet>Tigers win by capturing 5 goats.</Bullet>
          <Bullet>Goats win by trapping all four tigers so none can move.</Bullet>
        </Section>

        <Section title="Phase 1 — Placement">
          <Bullet>Goats move first. Tap any empty point to place a goat.</Bullet>
          <Bullet>
            After each goat is placed, the tigers take a turn: a tiger may step
            to an adjacent empty point or jump a goat.
          </Bullet>
          <Bullet>Placed goats cannot move until all 20 are on the board.</Bullet>
        </Section>

        <Section title="Phase 2 — Movement">
          <Bullet>
            Once all 20 goats are placed, goats may also move one step along a
            line to an adjacent empty point.
          </Bullet>
          <Bullet>
            Tigers move one step, or capture by jumping in a straight line over
            an adjacent goat onto the empty point directly beyond it.
          </Bullet>
          <Bullet>Captured goats are removed from the board.</Bullet>
        </Section>

        <Section title="Strategy Tips">
          <Bullet>
            As goats: never leave a goat with an empty point directly behind
            it on a line — that is a capture. Build solid walls and shrink the
            tigers’ space.
          </Bullet>
          <Bullet>
            As tigers: keep your tigers spread out and mobile. Bait goats into
            jumpable positions, and avoid corners where you can be sealed in.
          </Bullet>
          <Bullet>
            Points where diagonals cross (the center especially) are the most
            powerful — they have the most connections.
          </Bullet>
        </Section>
      </ScrollView>
    </SafeAreaView>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 17,
    width: 70,
  },
  headerSpacer: {
    width: 70,
  },
  title: {
    fontSize: Theme.typography.typeScale.screenTitle.fontSize,
    fontWeight: Theme.typography.typeScale.screenTitle.fontWeight,
    color: Theme.colors.textPrimary,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    color: Theme.colors.accent,
    fontSize: Theme.typography.typeScale.sectionTitle.fontSize,
    fontWeight: '700',
    marginBottom: 8,
  },
  body: {
    color: Theme.colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  bulletDot: {
    color: Theme.colors.accent,
    marginRight: 8,
    fontSize: 15,
    lineHeight: 22,
  },
});

export default TutorialScreen;
