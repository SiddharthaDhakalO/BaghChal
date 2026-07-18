import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserService from '../services/UserService';
import { PIECE_DESIGNS } from '../data/pieceDesigns';
import { PieceDesignCard } from '../components/PieceDesignCard';
import { Theme } from '../theme';

interface PieceShopScreenProps {
  onBack: () => void;
}

const PieceShopScreen: React.FC<PieceShopScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'TIGER' | 'GOAT'>('TIGER');
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [selected, setSelected] = useState<{ tiger: string, goat: string }>({ tiger: '', goat: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const un = await UserService.getUnlockedDesigns();
    const sel = await UserService.getSelectedDesigns();
    setUnlocked(un);
    setSelected(sel);
    setLoading(false);
  };

  const handleEquip = async (id: string) => {
    const newSelected = { ...selected };
    if (activeTab === 'TIGER') newSelected.tiger = id;
    else newSelected.goat = id;
    
    setSelected(newSelected);
    await UserService.setSelectedDesigns(newSelected.tiger, newSelected.goat);
  };

  const filteredDesigns = PIECE_DESIGNS.filter(d => d.category === activeTab);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.backButton}>
          <Text style={styles.headerAction}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Piece Designs</Text>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'TIGER' && styles.tabActiveTiger]}
          onPress={() => setActiveTab('TIGER')}
        >
          <Text style={[styles.tabText, activeTab === 'TIGER' && styles.tabTextActive]}>Tigers</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'GOAT' && styles.tabActiveGoat]}
          onPress={() => setActiveTab('GOAT')}
        >
          <Text style={[styles.tabText, activeTab === 'GOAT' && styles.tabTextActive]}>Goats</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Theme.colors.accentGold} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          <View style={styles.grid}>
            {filteredDesigns.map(design => (
              <PieceDesignCard 
                key={design.id}
                design={design}
                isUnlocked={unlocked.includes(design.id)}
                isEquipped={selected.tiger === design.id || selected.goat === design.id}
                onEquip={handleEquip}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 60,
  },
  headerAction: {
    color: Theme.colors.textPrimary,
    fontSize: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Theme.colors.textPrimary,
  },
  headerRight: {
    width: 60,
  },
  tabs: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tabActiveTiger: {
    backgroundColor: Theme.colors.accentTiger[0],
  },
  tabActiveGoat: {
    backgroundColor: Theme.colors.accentGoat,
  },
  tabText: {
    color: Theme.colors.textSecondary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  tabTextActive: {
    color: '#FFF',
  },
  list: {
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default PieceShopScreen;
