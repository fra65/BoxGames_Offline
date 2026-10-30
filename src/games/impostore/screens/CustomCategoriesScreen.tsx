import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { THEME } from '../theme';
import { CustomCategory, QuestionPair, WordItem } from '../types';
import { CustomCategoryParser } from '../services/customCategoryParser';

interface CustomCategoriesScreenProps {
  customCategories: CustomCategory[];
  onSaveCategories: (categories: CustomCategory[]) => void;
  onBack: () => void;
}

export const CustomCategoriesScreen: React.FC<CustomCategoriesScreenProps> = ({
  customCategories,
  onSaveCategories,
  onBack,
}) => {
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // Form stato categoria
  const [catName, setCatName] = useState('');
  const [catEmoji, setCatEmoji] = useState('⭐');

  // Tab di inserimento: 'words' o 'questions'
  const [activeTab, setActiveTab] = useState<'words' | 'questions'>('words');

  // Modalità inserimento: 'single' o 'bulk'
  const [inputMode, setInputMode] = useState<'single' | 'bulk'>('bulk');

  // Campi inserimento singolo parole
  const [singleWord, setSingleWord] = useState('');
  const [singleHint, setSingleHint] = useState('');

  // Campi inserimento singolo domande
  const [singleNormalQ, setSingleNormalQ] = useState('');
  const [singleImpostorQ, setSingleImpostorQ] = useState('');
  const [singleUnit, setSingleUnit] = useState('');

  // Testo inserimento massivo
  const [bulkText, setBulkText] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);

  const startCreate = () => {
    setIsCreatingNew(true);
    setEditingCategory(null);
    setCatName('');
    setCatEmoji('⭐');
    setBulkText('');
    setBulkFeedback(null);
  };

  const startEdit = (cat: CustomCategory) => {
    setEditingCategory(cat);
    setIsCreatingNew(false);
    setCatName(cat.name);
    setCatEmoji(cat.emoji);
    setBulkText('');
    setBulkFeedback(null);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Elimina Categoria',
      'Sei sicuro di voler eliminare questa categoria personalizzata e tutti i suoi contenuti?',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Elimina',
          style: 'destructive',
          onPress: () => {
            const next = customCategories.filter((c) => c.id !== id);
            onSaveCategories(next);
            if (editingCategory?.id === id) {
              setEditingCategory(null);
            }
          },
        },
      ]
    );
  };

  const handleSaveCategoryHeader = () => {
    const trimmed = catName.trim();
    if (!trimmed) {
      Alert.alert('Errore', 'Inserisci un nome per la categoria.');
      return;
    }

    if (isCreatingNew) {
      const newCat: CustomCategory = {
        id: `custom_${Date.now()}`,
        name: trimmed,
        emoji: catEmoji.trim() || '⭐',
        description: 'Categoria creata da te.',
        isCustom: true,
        words: [],
        questions: [],
      };
      const updated = [...customCategories, newCat];
      onSaveCategories(updated);
      setEditingCategory(newCat);
      setIsCreatingNew(false);
      Alert.alert('Creata!', 'Ora puoi aggiungere parole e coppie di domande.');
    } else if (editingCategory) {
      const updatedCat: CustomCategory = {
        ...editingCategory,
        name: trimmed,
        emoji: catEmoji.trim() || '⭐',
      };
      const updated = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
      onSaveCategories(updated);
      setEditingCategory(updatedCat);
      Alert.alert('Salvato', 'Nome ed emoji aggiornati.');
    }
  };

  // Aggiungi parola singola
  const handleAddSingleWord = () => {
    if (!editingCategory) return;
    const w = singleWord.trim();
    const h = singleHint.trim();
    if (!w || !h) {
      Alert.alert('Campi obbligatori', 'Inserisci sia la parola che l’indizio.');
      return;
    }

    const newWord: WordItem = {
      id: `custom_w_${editingCategory.id}_${Date.now()}`,
      categoryId: editingCategory.id,
      word: w,
      hint: h,
    };

    const updatedCat: CustomCategory = {
      ...editingCategory,
      words: [...editingCategory.words, newWord],
    };

    const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    onSaveCategories(nextCategories);
    setEditingCategory(updatedCat);
    setSingleWord('');
    setSingleHint('');
  };

  // Aggiungi domanda singola
  const handleAddSingleQuestion = () => {
    if (!editingCategory) return;
    const nq = singleNormalQ.trim();
    const iq = singleImpostorQ.trim();
    const u = singleUnit.trim();
    if (!nq || !iq || !u) {
      Alert.alert('Campi obbligatori', 'Inserisci domanda originale, domanda alternativa e unità.');
      return;
    }

    const newQ: QuestionPair = {
      id: `custom_q_${editingCategory.id}_${Date.now()}`,
      categoryId: editingCategory.id,
      normalQuestion: nq,
      impostorQuestion: iq,
      unit: u,
    };

    const updatedCat: CustomCategory = {
      ...editingCategory,
      questions: [...editingCategory.questions, newQ],
    };

    const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    onSaveCategories(nextCategories);
    setEditingCategory(updatedCat);
    setSingleNormalQ('');
    setSingleImpostorQ('');
    setSingleUnit('');
  };

  // Inserimento massivo (Bulk)
  const handleProcessBulk = () => {
    if (!editingCategory) return;
    if (!bulkText.trim()) {
      Alert.alert('Testo vuoto', 'Incolla almeno una riga di testo nel box.');
      return;
    }

    if (activeTab === 'words') {
      const { validWords, invalidLines } = CustomCategoryParser.parseBulkWords(
        editingCategory.id,
        bulkText
      );

      if (validWords.length === 0) {
        Alert.alert('Nessun elemento valido', 'Nessuna riga rispetta il formato: Parola | Indizio');
        return;
      }

      const updatedCat: CustomCategory = {
        ...editingCategory,
        words: [...editingCategory.words, ...validWords],
      };

      const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
      onSaveCategories(nextCategories);
      setEditingCategory(updatedCat);
      setBulkText('');

      const msg = `Aggiunte ${validWords.length} parole con successo!${
        invalidLines.length > 0 ? ` (${invalidLines.length} righe ignorate per formato errato)` : ''
      }`;
      setBulkFeedback(msg);
      Alert.alert('Importazione completata', msg);
    } else {
      const { validQuestions, invalidLines } = CustomCategoryParser.parseBulkQuestions(
        editingCategory.id,
        bulkText
      );

      if (validQuestions.length === 0) {
        Alert.alert(
          'Nessun elemento valido',
          'Nessuna riga rispetta il formato: Domanda originale | Domanda impostore | Unità'
        );
        return;
      }

      const updatedCat: CustomCategory = {
        ...editingCategory,
        questions: [...editingCategory.questions, ...validQuestions],
      };

      const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
      onSaveCategories(nextCategories);
      setEditingCategory(updatedCat);
      setBulkText('');

      const msg = `Aggiunte ${validQuestions.length} coppie di domande!${
        invalidLines.length > 0 ? ` (${invalidLines.length} righe ignorate)` : ''
      }`;
      setBulkFeedback(msg);
      Alert.alert('Importazione completata', msg);
    }
  };

  // Rimuovi singolo elemento
  const handleRemoveWord = (wordId: string) => {
    if (!editingCategory) return;
    const updatedCat: CustomCategory = {
      ...editingCategory,
      words: editingCategory.words.filter((w) => w.id !== wordId),
    };
    const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    onSaveCategories(nextCategories);
    setEditingCategory(updatedCat);
  };

  const handleRemoveQuestion = (qId: string) => {
    if (!editingCategory) return;
    const updatedCat: CustomCategory = {
      ...editingCategory,
      questions: editingCategory.questions.filter((q) => q.id !== qId),
    };
    const nextCategories = customCategories.map((c) => (c.id === updatedCat.id ? updatedCat : c));
    onSaveCategories(nextCategories);
    setEditingCategory(updatedCat);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CATEGORIE PERSONALIZZATE</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Se NON stiamo modificando una categoria: lista categorie + tasto Nuova */}
        {!editingCategory && !isCreatingNew ? (
          <View>
            <TouchableOpacity style={styles.createButton} activeOpacity={0.85} onPress={startCreate}>
              <Ionicons name="add-circle-outline" size={24} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.createButtonText}>CREA NUOVA CATEGORIA</Text>
            </TouchableOpacity>

            {customCategories.length === 0 ? (
              <View style={styles.emptyContainer}>
                <MaterialCommunityIcons name="folder-plus-outline" size={64} color={THEME.colors.textMuted} />
                <Text style={styles.emptyTitle}>Nessuna categoria personalizzata</Text>
                <Text style={styles.emptySubtitle}>
                  Puoi creare categorie personalizzate con parole e domande inventate da te o dai tuoi amici!
                </Text>
              </View>
            ) : (
              <View style={styles.listContainer}>
                {customCategories.map((cat) => (
                  <View key={cat.id} style={styles.catCard}>
                    <View style={styles.catCardLeft}>
                      <Text style={styles.catEmoji}>{cat.emoji}</Text>
                      <View style={{ marginLeft: 12 }}>
                        <Text style={styles.catTitle}>{cat.name}</Text>
                        <Text style={styles.catCounts}>
                          {cat.words.length} parole • {cat.questions.length} domande
                        </Text>
                      </View>
                    </View>
                    <View style={styles.catCardActions}>
                      <TouchableOpacity style={styles.editBtn} onPress={() => startEdit(cat)}>
                        <Ionicons name="pencil" size={18} color={THEME.colors.primaryLight} />
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(cat.id)}>
                        <Ionicons name="trash-outline" size={18} color={THEME.colors.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ) : (
          /* Editor della categoria (Crea o Modifica) */
          <View>
            <View style={styles.editorNav}>
              <TouchableOpacity
                style={styles.closeEditorBtn}
                onPress={() => {
                  setEditingCategory(null);
                  setIsCreatingNew(false);
                }}
              >
                <Ionicons name="chevron-back" size={20} color={THEME.colors.textSecondary} />
                <Text style={styles.closeEditorText}>Torna alla lista</Text>
              </TouchableOpacity>
            </View>

            {/* Dati testata categoria */}
            <View style={styles.cardBox}>
              <Text style={styles.cardBoxTitle}>
                {isCreatingNew ? 'NUOVA CATEGORIA' : 'MODIFICA CATEGORIA'}
              </Text>
              <View style={styles.headerInputsRow}>
                <TextInput
                  style={styles.emojiInput}
                  value={catEmoji}
                  onChangeText={setCatEmoji}
                  placeholder="⭐"
                  maxLength={4}
                />
                <TextInput
                  style={styles.nameInput}
                  value={catName}
                  onChangeText={setCatName}
                  placeholder="Nome della categoria (es. Calcetto del giovedì)"
                  placeholderTextColor={THEME.colors.textMuted}
                />
              </View>
              <TouchableOpacity
                style={styles.saveHeaderBtn}
                activeOpacity={0.8}
                onPress={handleSaveCategoryHeader}
              >
                <Ionicons name="save-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                <Text style={styles.saveHeaderBtnText}>
                  {isCreatingNew ? 'CREA CATEGORIA' : 'SALVA NOME & ICONA'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Se la categoria esiste già, permette di gestire contenuti */}
            {editingCategory && (
              <View style={{ marginTop: THEME.spacing.md }}>
                {/* Switch Tab Parole vs Domande */}
                <View style={styles.tabBar}>
                  <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'words' && styles.tabButtonActive]}
                    onPress={() => {
                      setActiveTab('words');
                      setBulkFeedback(null);
                    }}
                  >
                    <Text
                      style={[styles.tabButtonText, activeTab === 'words' && styles.tabButtonTextActive]}
                    >
                      Parole ({editingCategory.words.length})
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.tabButton, activeTab === 'questions' && styles.tabButtonActive]}
                    onPress={() => {
                      setActiveTab('questions');
                      setBulkFeedback(null);
                    }}
                  >
                    <Text
                      style={[styles.tabButtonText, activeTab === 'questions' && styles.tabButtonTextActive]}
                    >
                      Domande ({editingCategory.questions.length})
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Switch Modalità Singolo vs Massivo */}
                <View style={styles.modeToggleRow}>
                  <TouchableOpacity
                    style={[styles.modeToggleBtn, inputMode === 'bulk' && styles.modeToggleBtnActive]}
                    onPress={() => setInputMode('bulk')}
                  >
                    <Text
                      style={[
                        styles.modeToggleBtnText,
                        inputMode === 'bulk' && styles.modeToggleBtnTextActive,
                      ]}
                    >
                      Inserimento Massivo (Testo)
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modeToggleBtn, inputMode === 'single' && styles.modeToggleBtnActive]}
                    onPress={() => setInputMode('single')}
                  >
                    <Text
                      style={[
                        styles.modeToggleBtnText,
                        inputMode === 'single' && styles.modeToggleBtnTextActive,
                      ]}
                    >
                      Singolo
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Form Inserimento */}
                {inputMode === 'bulk' ? (
                  <View style={styles.cardBox}>
                    <Text style={styles.bulkHelperTitle}>
                      {activeTab === 'words' ? 'FORMATO: Parola | Indizio' : 'FORMATO: Domanda originale | Domanda impostore | Unità'}
                    </Text>
                    <Text style={styles.bulkHelperSubtitle}>
                      {activeTab === 'words'
                        ? 'Incolla più righe. Es:\nLasagne | Forno\nCarbonara | Guanciale'
                        : 'Incolla più righe. Es:\nQuanti minuti cuoci la pasta? | Quanti minuti duri a letto? | minuti'}
                    </Text>

                    <TextInput
                      style={styles.bulkTextArea}
                      multiline
                      numberOfLines={6}
                      textAlignVertical="top"
                      placeholder={
                        activeTab === 'words'
                          ? 'Parola 1 | Indizio 1\nParola 2 | Indizio 2'
                          : 'Domanda 1 | Domanda alt 1 | minuti\nDomanda 2 | Domanda alt 2 | euro'
                      }
                      placeholderTextColor={THEME.colors.textMuted}
                      value={bulkText}
                      onChangeText={setBulkText}
                    />

                    <TouchableOpacity
                      style={styles.addBulkBtn}
                      activeOpacity={0.8}
                      onPress={handleProcessBulk}
                    >
                      <Ionicons name="cloud-upload-outline" size={18} color="#FFF" style={{ marginRight: 6 }} />
                      <Text style={styles.addBulkBtnText}>AGGIUNGI CONTENUTI</Text>
                    </TouchableOpacity>
                    {bulkFeedback ? (
                      <Text style={{ color: THEME.colors.primaryLight, marginTop: 8, fontSize: 13, textAlign: 'center' }}>
                        {bulkFeedback}
                      </Text>
                    ) : null}
                  </View>
                ) : (
                  /* Inserimento Singolo */
                  <View style={styles.cardBox}>
                    {activeTab === 'words' ? (
                      <>
                        <TextInput
                          style={styles.singleInput}
                          placeholder="Parola o espressione (es. Spazzolino)"
                          placeholderTextColor={THEME.colors.textMuted}
                          value={singleWord}
                          onChangeText={setSingleWord}
                        />
                        <TextInput
                          style={styles.singleInput}
                          placeholder="Indizio coerente (es. Bagno)"
                          placeholderTextColor={THEME.colors.textMuted}
                          value={singleHint}
                          onChangeText={setSingleHint}
                        />
                        <TouchableOpacity
                          style={styles.addBulkBtn}
                          activeOpacity={0.8}
                          onPress={handleAddSingleWord}
                        >
                          <Ionicons name="add" size={20} color="#FFF" style={{ marginRight: 6 }} />
                          <Text style={styles.addBulkBtnText}>AGGIUNGI PAROLA</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <>
                        <TextInput
                          style={styles.singleInput}
                          placeholder="Domanda originale (per i normali)"
                          placeholderTextColor={THEME.colors.textMuted}
                          value={singleNormalQ}
                          onChangeText={setSingleNormalQ}
                        />
                        <TextInput
                          style={styles.singleInput}
                          placeholder="Domanda alternativa (per gli impostori)"
                          placeholderTextColor={THEME.colors.textMuted}
                          value={singleImpostorQ}
                          onChangeText={setSingleImpostorQ}
                        />
                        <TextInput
                          style={styles.singleInput}
                          placeholder="Unità numerica condivisa (es. minuti, euro, persone)"
                          placeholderTextColor={THEME.colors.textMuted}
                          value={singleUnit}
                          onChangeText={setSingleUnit}
                        />
                        <TouchableOpacity
                          style={styles.addBulkBtn}
                          activeOpacity={0.8}
                          onPress={handleAddSingleQuestion}
                        >
                          <Ionicons name="add" size={20} color="#FFF" style={{ marginRight: 6 }} />
                          <Text style={styles.addBulkBtnText}>AGGIUNGI COPPIA</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                )}

                {/* Lista Contenuti Esistenti nella Categoria */}
                <View style={[styles.cardBox, { marginTop: THEME.spacing.md }]}>
                  <Text style={styles.cardBoxTitle}>
                    {activeTab === 'words'
                      ? `PAROLE SALVATE (${editingCategory.words.length})`
                      : `DOMANDE SALVATE (${editingCategory.questions.length})`}
                  </Text>

                  {activeTab === 'words' ? (
                    editingCategory.words.length === 0 ? (
                      <Text style={styles.emptySubtext}>Nessuna parola inserita ancora.</Text>
                    ) : (
                      <View style={{ gap: 6, marginTop: 8 }}>
                        {editingCategory.words.map((item) => (
                          <View key={item.id} style={styles.contentRow}>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.contentWord}>{item.word}</Text>
                              <Text style={styles.contentHint}>Indizio: {item.hint}</Text>
                            </View>
                            <TouchableOpacity onPress={() => handleRemoveWord(item.id)}>
                              <Ionicons name="trash-outline" size={18} color={THEME.colors.danger} />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )
                  ) : editingCategory.questions.length === 0 ? (
                    <Text style={styles.emptySubtext}>Nessuna domanda inserita ancora.</Text>
                  ) : (
                    <View style={{ gap: 10, marginTop: 8 }}>
                      {editingCategory.questions.map((q) => (
                        <View key={q.id} style={styles.contentRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.contentWord}>Normale: {q.normalQuestion}</Text>
                            <Text style={styles.contentAlt}>Impostore: {q.impostorQuestion}</Text>
                            <Text style={styles.contentHint}>Unità: {q.unit}</Text>
                          </View>
                          <TouchableOpacity onPress={() => handleRemoveQuestion(q.id)}>
                            <Ionicons name="trash-outline" size={18} color={THEME.colors.danger} />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: THEME.spacing.md,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.surfaceBorder,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: THEME.radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  createButton: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: THEME.radii.md,
    marginBottom: THEME.spacing.md,
  },
  createButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: THEME.spacing.xxl,
    paddingHorizontal: THEME.spacing.lg,
  },
  emptyTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: THEME.spacing.md,
  },
  emptySubtitle: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: THEME.spacing.xs,
    lineHeight: 20,
  },
  listContainer: {
    gap: 10,
  },
  catCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.md,
    borderRadius: THEME.radii.lg,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  catCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  catEmoji: {
    fontSize: 28,
  },
  catTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  catCounts: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  catCardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editBtn: {
    padding: 8,
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.full,
  },
  deleteBtn: {
    padding: 8,
    backgroundColor: '#35121E',
    borderRadius: THEME.radii.full,
  },
  editorNav: {
    marginBottom: THEME.spacing.md,
  },
  closeEditorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeEditorText: {
    color: THEME.colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  cardBox: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radii.lg,
    padding: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  cardBoxTitle: {
    color: THEME.colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: THEME.spacing.sm,
  },
  headerInputsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: THEME.spacing.sm,
  },
  emojiInput: {
    width: 50,
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    fontSize: 22,
    textAlign: 'center',
    color: '#FFF',
  },
  nameInput: {
    flex: 1,
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    paddingHorizontal: THEME.spacing.md,
    fontSize: 15,
    color: '#FFF',
  },
  saveHeaderBtn: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderColor: THEME.colors.primary,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: THEME.radii.md,
    marginTop: 4,
  },
  saveHeaderBtnText: {
    color: THEME.colors.primaryLight,
    fontSize: 13,
    fontWeight: '800',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    padding: 4,
    marginBottom: THEME.spacing.sm,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: THEME.radii.sm,
  },
  tabButtonActive: {
    backgroundColor: THEME.colors.primary,
  },
  tabButtonText: {
    color: THEME.colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  tabButtonTextActive: {
    color: '#FFF',
  },
  modeToggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: THEME.spacing.sm,
  },
  modeToggleBtn: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  modeToggleBtnActive: {
    borderColor: THEME.colors.accentCyan,
    backgroundColor: '#0F2634',
  },
  modeToggleBtnText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  modeToggleBtnTextActive: {
    color: THEME.colors.accentCyan,
  },
  bulkHelperTitle: {
    color: THEME.colors.accentCyan,
    fontSize: 13,
    fontWeight: '800',
  },
  bulkHelperSubtitle: {
    color: THEME.colors.textMuted,
    fontSize: 11,
    marginVertical: 4,
    lineHeight: 16,
  },
  bulkTextArea: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    color: '#FFF',
    padding: THEME.spacing.sm,
    fontSize: 13,
    minHeight: 110,
    marginVertical: THEME.spacing.sm,
  },
  singleInput: {
    backgroundColor: THEME.colors.surfaceElevated,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
    color: '#FFF',
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 8,
  },
  addBulkBtn: {
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: THEME.radii.md,
  },
  addBulkBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },
  emptySubtext: {
    color: THEME.colors.textMuted,
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 6,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surfaceElevated,
    padding: 10,
    borderRadius: THEME.radii.md,
    borderWidth: 1,
    borderColor: THEME.colors.surfaceBorder,
  },
  contentWord: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  contentAlt: {
    color: '#F472B6',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  contentHint: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
});

